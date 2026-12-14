"use client";

import { useEffect, useId, useState } from "react";
import { trackEvent } from "@/lib/track";
import type { Variant } from "@/content/variants";
import { PRIVACY_CONSENT_SUMMARY, PUBLIC_SEMINAR_INTEREST } from "@/content/consent";

const INTERESTS = ["서울 핵심지 주거 매입", "시행·개발 초기 투자", "재개발 투자", "자산·자금 컨설팅", PUBLIC_SEMINAR_INTEREST];
const BUDGETS = ["선택 안 함", "10억 원 미만", "10억~30억 원", "30억~50억 원", "50억 원 이상"];

type Status = "idle" | "submitting" | "done" | "error";

export function RegisterForm({
  variant,
  placement,
  dark = false,
  compact = false,
}: {
  variant: Variant;
  placement: "hero" | "section";
  dark?: boolean;
  compact?: boolean;
}) {
  const uid = useId();
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [started, setStarted] = useState(false);
  const [utm, setUtm] = useState<Record<string, string>>({});

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const u: Record<string, string> = {};
    ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"].forEach((k) => {
      const v = p.get(k);
      if (v) u[k] = v.slice(0, 100);
    });
    setUtm(u);
  }, []);

  const field = dark
    ? "w-full rounded-sm border border-line-dark bg-navy-2 px-3.5 py-3 text-ivory placeholder:text-ivory/40 focus:border-bronze-soft focus:outline-none"
    : "w-full rounded-sm border border-line bg-paper px-3.5 py-3 text-ink placeholder:text-muted/70 focus:border-ink focus:outline-none";
  const label = `mb-1.5 block text-sm font-medium ${dark ? "text-ivory/90" : "text-ink"}`;
  const hint = dark ? "text-ivory/60" : "text-muted";

  function onFocus() {
    if (!started) {
      setStarted(true);
      trackEvent("register_form_start", { variant, placement });
    }
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    const payload = {
      name: String(fd.get("name") ?? "").trim(),
      phone: String(fd.get("phone") ?? "").trim(),
      email: String(fd.get("email") ?? "").trim(),
      attendees: Number(fd.get("attendees") ?? 1),
      interests: fd.getAll("interests").map(String),
      budget: String(fd.get("budget") ?? ""),
      message: String(fd.get("message") ?? "").trim(),
      privacyConsent: fd.get("privacyConsent") === "on",
      marketingConsent: fd.get("marketingConsent") === "on",
      website: String(fd.get("website") ?? ""), // honeypot
      variant,
      placement,
      utm,
      referrer: document.referrer.slice(0, 300),
    };

    if (!payload.privacyConsent) {
      setError("개인정보 수집·이용에 동의해 주셔야 신청할 수 있습니다.");
      return;
    }

    setStatus("submitting");
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) throw new Error(data.error ?? "신청 처리 중 문제가 생겼습니다.");
      setStatus("done");
      trackEvent("seminar_register", { variant, placement, attendees: payload.attendees });
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "신청 처리 중 문제가 생겼습니다.");
    }
  }

  if (status === "done") {
    return (
      <div
        role="status"
        className={`rounded-sm border p-8 text-center ${dark ? "border-line-dark bg-navy-2 text-ivory" : "border-line bg-paper"}`}
      >
        <p className="font-serif text-2xl font-bold">신청이 접수되었습니다</p>
        <p className={`mt-3 leading-relaxed ${hint}`}>
          세미나 일자와 시간, 상세 위치는 입력하신 연락처로 문자로 개별 안내드리겠습니다.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      onFocus={onFocus}
      className={`space-y-5 rounded-sm border p-6 sm:p-8 ${dark ? "border-line-dark bg-navy-2/60" : "border-line bg-paper"}`}
      aria-describedby={error ? `${uid}-err` : undefined}
    >
      <div className={compact ? "grid gap-4" : "grid gap-4 sm:grid-cols-2"}>
        <div>
          <label htmlFor={`${uid}-name`} className={label}>
            성함 <span className="text-bronze">*</span>
          </label>
          <input id={`${uid}-name`} name="name" required maxLength={30} autoComplete="name" className={field} placeholder="홍길동" />
        </div>
        <div>
          <label htmlFor={`${uid}-phone`} className={label}>
            휴대전화 <span className="text-bronze">*</span>
          </label>
          <input
            id={`${uid}-phone`}
            name="phone"
            type="tel"
            required
            inputMode="tel"
            autoComplete="tel"
            pattern="^01[016789]-?\d{3,4}-?\d{4}$"
            title="휴대전화 번호를 입력해 주세요 (예: 010-1234-5678)"
            className={field}
            placeholder="010-0000-0000"
          />
        </div>
      </div>

      {!compact && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={`${uid}-email`} className={label}>
              이메일 <span className={`text-xs font-normal ${hint}`}>(선택)</span>
            </label>
            <input id={`${uid}-email`} name="email" type="email" autoComplete="email" maxLength={100} className={field} placeholder="name@example.com" />
          </div>
          <div>
            <label htmlFor={`${uid}-budget`} className={label}>
              검토 중인 투자 규모 <span className={`text-xs font-normal ${hint}`}>(선택)</span>
            </label>
            <select id={`${uid}-budget`} name="budget" className={field} defaultValue={BUDGETS[0]}>
              {BUDGETS.map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      <fieldset>
        <legend className={label}>참석 인원</legend>
        <div className="flex gap-3">
          {[1, 2].map((n) => (
            <label key={n} className={`flex flex-1 cursor-pointer items-center gap-2 rounded-sm border px-3.5 py-2.5 text-sm ${dark ? "border-line-dark" : "border-line"} has-[:checked]:border-bronze`}>
              <input type="radio" name="attendees" value={n} defaultChecked={n === 1} className="accent-bronze" />
              {n}명
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className={label}>
          관심 분야 <span className={`text-xs font-normal ${hint}`}>(복수 선택)</span>
        </legend>
        <div className="grid grid-cols-1 gap-2 min-[400px]:grid-cols-2">
          {INTERESTS.map((i) => (
            <label key={i} className={`flex cursor-pointer items-center gap-2 rounded-sm border px-3 py-2.5 text-sm min-[400px]:last:col-span-2 ${dark ? "border-line-dark" : "border-line"} has-[:checked]:border-bronze`}>
              <input type="checkbox" name="interests" value={i} className="accent-bronze" />
              {i}
            </label>
          ))}
        </div>
      </fieldset>

      {!compact && (
        <div>
          <label htmlFor={`${uid}-msg`} className={label}>
            궁금한 점 <span className={`text-xs font-normal ${hint}`}>(선택)</span>
          </label>
          <textarea id={`${uid}-msg`} name="message" rows={3} maxLength={500} className={field} placeholder="세미나에서 다뤄 주었으면 하는 내용을 적어 주세요." />
        </div>
      )}

      {/* honeypot: 사람에게는 보이지 않음 */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          웹사이트
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className={`space-y-2.5 border-t pt-5 text-sm ${dark ? "border-line-dark" : "border-line"}`}>
        <label className="flex items-start gap-2.5">
          <input type="checkbox" name="privacyConsent" required className="accent-bronze mt-1" />
          <span>
            <strong className="font-medium">[필수]</strong> 개인정보 수집·이용에 동의합니다.{" "}
            <a href="/privacy" target="_blank" className="underline underline-offset-2">
              자세히
            </a>
            <span className={`mt-1 block text-xs leading-relaxed ${hint}`}>
              {PRIVACY_CONSENT_SUMMARY}
            </span>
          </span>
        </label>
        <label className="flex items-start gap-2.5">
          <input type="checkbox" name="marketingConsent" className="accent-bronze mt-1" />
          <span>
            <strong className="font-medium">[선택]</strong> 향후 세미나·투자 정보 안내 수신에 동의합니다.
          </span>
        </label>
      </div>

      {error && (
        <p id={`${uid}-err`} role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "submitting"}
        className={`w-full rounded-sm px-6 py-4 text-base font-bold transition-colors disabled:opacity-60 ${
          dark ? "bg-ivory text-navy hover:bg-white" : "bg-navy text-ivory hover:bg-navy-2"
        }`}
      >
        {status === "submitting" ? "접수 중…" : "참가 신청하기"}
      </button>
      <p className={`text-center text-xs ${hint}`}>12월 7일까지 등록 시 무료 · 이후 1인 30만 원(계약 시 제외) · 투자 권유나 계약 강요는 없습니다.</p>
    </form>
  );
}
