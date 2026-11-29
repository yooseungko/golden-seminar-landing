import { NextResponse } from "next/server";

export const runtime = "nodejs";

const PHONE_RE = /^01[016789]-?\d{3,4}-?\d{4}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Body = {
  name?: unknown;
  phone?: unknown;
  email?: unknown;
  attendees?: unknown;
  interests?: unknown;
  budget?: unknown;
  message?: unknown;
  privacyConsent?: unknown;
  marketingConsent?: unknown;
  website?: unknown;
  variant?: unknown;
  placement?: unknown;
  utm?: unknown;
  referrer?: unknown;
};

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/**
 * 세미나 신청 접수.
 * REGISTRATION_WEBHOOK_URL 이 있으면 JSON 으로 전달한다(Google Apps Script → 시트, Slack, Make/Zapier 등).
 * 없으면 서버 로그에만 남긴다(개발용).
 */
export async function POST(req: Request) {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ ok: false, error: "잘못된 요청입니다." }, { status: 400 });
  }

  // 봇 차단: 숨김 필드가 채워져 있으면 성공처럼 응답하고 버린다.
  if (str(body.website, 200)) return NextResponse.json({ ok: true });

  const name = str(body.name, 30);
  const phone = str(body.phone, 20).replace(/\s/g, "");
  const email = str(body.email, 100);

  if (!name) return NextResponse.json({ ok: false, error: "성함을 입력해 주세요." }, { status: 422 });
  if (!PHONE_RE.test(phone))
    return NextResponse.json({ ok: false, error: "휴대전화 번호를 확인해 주세요." }, { status: 422 });
  if (email && !EMAIL_RE.test(email))
    return NextResponse.json({ ok: false, error: "이메일 형식을 확인해 주세요." }, { status: 422 });
  if (body.privacyConsent !== true)
    return NextResponse.json({ ok: false, error: "개인정보 수집·이용 동의가 필요합니다." }, { status: 422 });

  const record = {
    submittedAt: new Date().toISOString(),
    name,
    phone,
    email,
    attendees: body.attendees === 2 ? 2 : 1,
    interests: Array.isArray(body.interests) ? body.interests.map((i) => str(i, 40)).slice(0, 8) : [],
    budget: str(body.budget, 40),
    message: str(body.message, 500),
    marketingConsent: body.marketingConsent === true,
    variant: body.variant === "b" ? "b" : "a",
    placement: str(body.placement, 20),
    utm: typeof body.utm === "object" && body.utm ? body.utm : {},
    referrer: str(body.referrer, 300),
  };

  const webhook = process.env.REGISTRATION_WEBHOOK_URL;
  if (webhook) {
    try {
      const res = await fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(record),
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) throw new Error(`webhook ${res.status}`);
    } catch (err) {
      console.error("[register] webhook failed", err);
      return NextResponse.json(
        { ok: false, error: "일시적인 문제로 접수하지 못했습니다. 전화(010-8883-8098)로 신청해 주세요." },
        { status: 502 },
      );
    }
  } else {
    console.info("[register] (no webhook configured)", { ...record, phone: record.phone.replace(/\d{4}$/, "****") });
  }

  return NextResponse.json({ ok: true });
}
