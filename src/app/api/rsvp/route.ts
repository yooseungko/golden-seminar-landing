import { NextResponse } from "next/server";
import { getAvailability, reserveSeat, rsvpPreviewMode } from "@/lib/server/rsvp";
import { RSVP_CONSENT_VERSION, rsvpSessions } from "@/content/rsvp";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };
const PHONE_RE = /^01[016789]-?\d{3,4}-?\d{4}$/;
const FAIL_MSG = "일시적인 문제로 예약하지 못했습니다. 잠시 후 다시 시도해 주세요.";
const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const labelOf = (id?: string) => rsvpSessions.find((s) => s.id === id)?.label ?? id ?? "";

function cleanUtm(v: unknown): Record<string, string> {
  if (typeof v !== "object" || !v) return {};
  const out: Record<string, string> = {};
  for (const k of UTM_KEYS) {
    const val = str((v as Record<string, unknown>)[k], 100);
    if (val) out[k] = val;
  }
  return out;
}

/** 회차별 남은 자리(초대장 화면이 주기적으로 다시 읽는다). */
export async function GET() {
  try {
    const availability = await getAvailability();
    return NextResponse.json({ ok: true, ...availability }, { headers: NO_STORE });
  } catch (err) {
    console.error("[rsvp] availability failed", err);
    return NextResponse.json({ ok: false, error: "좌석 현황을 불러오지 못했습니다." }, { status: 502, headers: NO_STORE });
  }
}

/** 좌석 예약(무인증 — 초대장 링크). 정원 계산·동시성은 DB 함수 reserve_seminar_seat 가 맡는다. */
export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "잘못된 요청입니다." }, { status: 400 });
  }

  // 봇 차단: 숨김 필드가 채워져 있으면 성공처럼 응답하고 버린다.
  if (str(body.website, 200)) return NextResponse.json({ ok: true, status: "reserved" });

  const sessionId = str(body.sessionId, 20);
  const name = str(body.name, 30);
  const phoneRaw = str(body.phone, 20).replace(/\s/g, "");
  const attendees = body.attendees === 2 ? 2 : 1;

  if (!rsvpSessions.some((s) => s.id === sessionId))
    return NextResponse.json({ ok: false, error: "참석하실 날짜를 골라 주세요." }, { status: 422 });
  if (!name) return NextResponse.json({ ok: false, error: "성함을 입력해 주세요." }, { status: 422 });
  if (!PHONE_RE.test(phoneRaw))
    return NextResponse.json({ ok: false, error: "휴대전화 번호를 확인해 주세요." }, { status: 422 });
  if (body.privacyConsent !== true)
    return NextResponse.json({ ok: false, error: "개인정보 수집·이용 동의가 필요합니다." }, { status: 422 });

  const digits = phoneRaw.replace(/\D/g, "");
  const phone = `${digits.slice(0, 3)}-${digits.slice(3, -4)}-${digits.slice(-4)}`;

  // 미리보기 배포(DB 없음): 화면 흐름만 확인할 수 있게 저장 없이 성공으로 답한다.
  if (rsvpPreviewMode()) {
    return NextResponse.json({ ok: true, status: "reserved", sessionId, attendees, preview: true, remaining: null });
  }

  try {
    const r = await reserveSeat({
      sessionId,
      name,
      phone,
      attendees,
      consentVersion: RSVP_CONSENT_VERSION,
      utm: cleanUtm(body.utm),
      referrer: str(body.referrer, 300) || null,
    });
    const remaining = typeof r.remaining === "number" ? r.remaining : null;
    switch (r.status) {
      case "reserved":
      case "moved":
      case "updated":
      case "already":
        return NextResponse.json({
          ok: true,
          status: r.status,
          sessionId: r.session_id,
          fromSessionId: r.from_session_id ?? null,
          attendees: r.attendees ?? attendees,
          remaining,
        });
      case "full":
        return NextResponse.json(
          {
            ok: false,
            status: "full",
            sessionId,
            remaining,
            error:
              remaining && remaining > 0
                ? `${labelOf(sessionId)} 회차는 ${remaining}석만 남아 ${attendees}명은 예약할 수 없습니다. 인원을 줄이거나 다른 날짜를 골라 주세요.`
                : `${labelOf(sessionId)} 회차는 마감되었습니다. 다른 날짜를 골라 주세요.`,
          },
          { status: 409 },
        );
      case "closed":
        return NextResponse.json(
          { ok: false, status: "closed", sessionId, remaining: 0, error: `${labelOf(sessionId)} 회차는 예약이 마감되었습니다.` },
          { status: 409 },
        );
      case "duplicate":
        return NextResponse.json(
          { ok: false, status: "duplicate", error: "같은 번호로 예약이 동시에 들어왔습니다. 잠시 후 다시 시도해 주세요." },
          { status: 409 },
        );
      default:
        return NextResponse.json({ ok: false, error: "참석하실 날짜를 다시 골라 주세요." }, { status: 422 });
    }
  } catch (err) {
    console.error("[rsvp] reserve failed", err);
    return NextResponse.json({ ok: false, error: FAIL_MSG }, { status: 502 });
  }
}
