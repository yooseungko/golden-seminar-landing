import { NextResponse } from "next/server";
import { getSupabaseAdmin, REGISTRATIONS_TABLE } from "@/lib/server/supabase";
import { PRIVACY_CONSENT_VERSION, PUBLIC_SEMINAR_INTEREST } from "@/content/consent";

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

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;
/** UTM 은 알려진 키의 짧은 문자열만 받는다(임의 JSON 저장 방지). */
function cleanUtm(v: unknown): Record<string, string> {
  if (typeof v !== "object" || !v) return {};
  const out: Record<string, string> = {};
  for (const k of UTM_KEYS) {
    const val = str((v as Record<string, unknown>)[k], 100);
    if (val) out[k] = val;
  }
  return out;
}

const FAIL_MSG = "일시적인 문제로 접수하지 못했습니다. 잠시 후 다시 시도해 주세요.";

/**
 * 세미나 신청 접수(무인증 — 공개 신청 폼).
 * 1) Supabase `seminar_registrations` 에 저장한다(서버 secret 키, 표는 RLS + 공개 키 권한 없음).
 * 2) REGISTRATION_WEBHOOK_URL 이 있으면 알림용으로 함께 보낸다(실패해도 접수는 성공).
 * Supabase 설정이 없으면 웹훅이 주 저장소이고, 둘 다 없으면 서버 로그에만 남긴다(개발용).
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

  const interests = Array.isArray(body.interests)
    ? body.interests.map((i) => str(i, 40)).filter(Boolean).slice(0, 8)
    : [];
  const digits = phone.replace(/\D/g, "");
  const formattedPhone = `${digits.slice(0, 3)}-${digits.slice(3, -4)}-${digits.slice(-4)}`;
  const record = {
    submittedAt: new Date().toISOString(),
    name,
    phone: formattedPhone,
    email,
    attendees: body.attendees === 2 ? 2 : 1,
    interests,
    publicSeminarOptIn: interests.includes(PUBLIC_SEMINAR_INTEREST),
    budget: str(body.budget, 40),
    message: str(body.message, 500),
    marketingConsent: body.marketingConsent === true,
    variant: body.variant === "b" ? "b" : "a",
    placement: str(body.placement, 20),
    utm: cleanUtm(body.utm),
    referrer: str(body.referrer, 300),
  };

  const db = getSupabaseAdmin();
  if (db) {
    const { error } = await db.from(REGISTRATIONS_TABLE).insert({
      created_at: record.submittedAt,
      name: record.name,
      phone: record.phone,
      email: record.email || null,
      attendees: record.attendees,
      interests: record.interests,
      public_seminar_opt_in: record.publicSeminarOptIn,
      budget: record.budget || null,
      message: record.message || null,
      privacy_consent_at: record.submittedAt,
      privacy_consent_version: PRIVACY_CONSENT_VERSION,
      marketing_consent: record.marketingConsent,
      variant: record.variant,
      placement: record.placement || null,
      utm: record.utm,
      referrer: record.referrer || null,
    });
    if (error) {
      console.error("[register] supabase insert failed", error.code, error.message);
      return NextResponse.json({ ok: false, error: FAIL_MSG }, { status: 502 });
    }
  }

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
      // DB 에 저장됐으면 알림 실패는 신청자에게 알리지 않는다.
      if (!db) return NextResponse.json({ ok: false, error: FAIL_MSG }, { status: 502 });
    }
  } else if (!db) {
    console.info("[register] (no storage configured)", { ...record, phone: record.phone.replace(/\d{4}$/, "****") });
  }

  return NextResponse.json({ ok: true });
}
