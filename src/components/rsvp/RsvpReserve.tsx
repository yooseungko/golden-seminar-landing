"use client";

import { useEffect, useId, useRef, useState } from "react";
import { trackEvent } from "@/lib/track";
import { RSVP_CONSENT_SUMMARY, RSVP_LOW_SEATS, RSVP_PICK_EVENT, RSVP_SHOW_REMAINING, rsvpCopy, rsvpSessions, rsvpVenue } from "@/content/rsvp";
import type { SessionAvailability } from "@/lib/rsvp-types";
import { refreshAvailability, useAvailability, type AvailabilityState } from "./useAvailability";
import { MobileReserveBar } from "./SeatSummary";

type Done = {
  status: "reserved" | "moved" | "updated" | "already";
  sessionId: string;
  fromSessionId: string | null;
  attendees: number;
  preview: boolean;
};

const cfgOf = (id: string | null | undefined) => rsvpSessions.find((s) => s.id === id);

export function RsvpReserve({ initial }: { initial: AvailabilityState }) {
  const uid = useId();
  const avail = useAvailability(initial);
  const [selected, setSelected] = useState<string | null>(null);
  const [attendees, setAttendees] = useState<1 | 2>(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<Done | null>(null);
  const [utm, setUtm] = useState<Record<string, string>>({});
  const [reserveInView, setReserveInView] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const u: Record<string, string> = {};
    ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"].forEach((k) => {
      const v = p.get(k);
      if (v) u[k] = v.slice(0, 100);
    });
    setUtm(u);
    trackEvent("rsvp_view", { mode: initial.mode });
  }, [initial.mode]);

  // 예약 칸이 화면에 보이면 모바일 하단 띠를 숨긴다
  useEffect(() => {
    const el = document.getElementById("reserve");
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => setReserveInView(e.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // 첫 화면의 날짜를 누르면 그 날짜를 고른 채로 예약 칸으로 온다
  useEffect(() => {
    const onPick = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      if (!cfgOf(id)) return;
      setDone(null);
      setSelected(id);
      setError(null);
    };
    window.addEventListener(RSVP_PICK_EVENT, onPick);
    return () => window.removeEventListener(RSVP_PICK_EVENT, onPick);
  }, []);

  const sessionOf = (id: string) => avail.sessions.find((s) => s.id === id);
  const selectedSession = selected ? sessionOf(selected) : undefined;

  // 고른 회차가 마감되면(다른 사람 예약으로) 선택을 풀고 알린다
  useEffect(() => {
    if (!done && selected && selectedSession && (!selectedSession.open || selectedSession.remaining <= 0)) {
      setSelected(null);
      setError(`${cfgOf(selected)?.label ?? ""} 회차가 방금 마감되었습니다. 다른 날짜를 골라 주세요.`);
    }
    if (!done && selectedSession && attendees === 2 && selectedSession.remaining === 1) setAttendees(1);
  }, [done, selected, selectedSession, attendees]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    if (!selected) {
      setError("참석하실 날짜를 먼저 골라 주세요.");
      rootRef.current?.querySelector<HTMLInputElement>("input[name=session]:not(:disabled)")?.focus();
      return;
    }
    const fd = new FormData(e.currentTarget);
    const payload = {
      sessionId: selected,
      name: String(fd.get("name") ?? "").trim(),
      phone: String(fd.get("phone") ?? "").trim(),
      attendees,
      privacyConsent: fd.get("privacyConsent") === "on",
      website: String(fd.get("website") ?? ""),
      utm,
      referrer: document.referrer.slice(0, 300),
    };
    if (!payload.privacyConsent) {
      setError("개인정보 수집·이용에 동의해 주셔야 예약할 수 있습니다.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        status?: Done["status"] | "full" | "closed" | "duplicate";
        sessionId?: string;
        fromSessionId?: string | null;
        attendees?: number;
        preview?: boolean;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        if (data.status === "full" || data.status === "closed") void refreshAvailability();
        throw new Error(data.error ?? "예약 중 문제가 생겼습니다.");
      }
      setDone({
        status: (data.status as Done["status"]) ?? "reserved",
        sessionId: data.sessionId ?? selected,
        fromSessionId: data.fromSessionId ?? null,
        attendees: data.attendees ?? attendees,
        preview: Boolean(data.preview),
      });
      trackEvent("rsvp_reserve", { session: data.sessionId ?? selected, status: data.status ?? "reserved", attendees });
      void refreshAvailability();
      rootRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (err) {
      setError(err instanceof Error ? err.message : "예약 중 문제가 생겼습니다.");
    } finally {
      setSubmitting(false);
    }
  }

  const field =
    "w-full rounded-sm border border-line bg-paper px-3.5 py-3 text-ink placeholder:text-muted/70 focus:border-ink focus:outline-none";
  const label = "mb-1.5 block text-sm font-medium text-ink";

  return (
    <div ref={rootRef} className="scroll-mt-24">
      {avail.mode === "preview" && (
        <p className="mb-6 rounded-sm border border-bronze/40 bg-paper px-4 py-3 text-sm text-ink-2">
          미리보기 화면입니다. 예약은 저장되지 않습니다. 운영 사이트(goldenestate.kr/rsvp)에서만 실제로 예약됩니다.
        </p>
      )}

      {done ? (
        <Confirmation done={done} remaining={sessionOf(done.sessionId)?.remaining} onAgain={() => setDone(null)} />
      ) : (
        <form onSubmit={onSubmit} aria-describedby={error ? `${uid}-err` : undefined} noValidate={false}>
          <fieldset>
            <legend className="sr-only">참석 날짜</legend>
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium text-ink">
                날짜 선택 <span className="text-bronze">*</span>
              </p>
              {RSVP_SHOW_REMAINING && <LiveBadge error={avail.error} />}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 md:gap-5">
              {rsvpSessions.map((cfg) => (
                <SessionCard
                  key={cfg.id}
                  cfg={cfg}
                  s={sessionOf(cfg.id)}
                  error={avail.error}
                  checked={selected === cfg.id}
                  onSelect={() => {
                    setSelected(cfg.id);
                    setError(null);
                  }}
                />
              ))}
            </div>
          </fieldset>

          <div className="mt-8 space-y-5 rounded-sm border border-line bg-paper p-6 sm:p-8">
            <div className="grid gap-4 sm:grid-cols-2">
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
                  placeholder="세미나 신청 때 남기신 번호"
                />
              </div>
            </div>

            <fieldset>
              <legend className={label}>참석 인원</legend>
              <div className="flex gap-3">
                {([1, 2] as const).map((n) => {
                  const disabled = n === 2 && selectedSession !== undefined && selectedSession.remaining < 2;
                  return (
                    <label
                      key={n}
                      className={`flex flex-1 cursor-pointer items-center gap-2 rounded-sm border border-line px-3.5 py-2.5 text-sm has-[:checked]:border-bronze has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50`}
                    >
                      <input
                        type="radio"
                        name="attendees"
                        value={n}
                        checked={attendees === n}
                        disabled={disabled}
                        onChange={() => setAttendees(n)}
                        className="accent-bronze"
                      />
                      {n === 1 ? "본인 1명" : "동반 1명 포함 2명"}
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {/* honeypot: 사람에게는 보이지 않음 */}
            <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <label>
                웹사이트
                <input name="website" tabIndex={-1} autoComplete="off" />
              </label>
            </div>

            <label className="flex items-start gap-2.5 border-t border-line pt-5 text-sm">
              <input type="checkbox" name="privacyConsent" required className="accent-bronze mt-1" />
              <span>
                <strong className="font-medium">[필수]</strong> 개인정보 수집·이용에 동의합니다.{" "}
                <a href="/privacy" target="_blank" className="underline underline-offset-2">
                  자세히
                </a>
                <span className="mt-1 block text-xs leading-relaxed text-muted">{RSVP_CONSENT_SUMMARY}</span>
              </span>
            </label>

            {error && (
              <p id={`${uid}-err`} role="alert" className="text-sm text-danger">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-sm bg-navy px-6 py-4 text-base font-bold text-ivory transition-colors hover:bg-navy-2 disabled:opacity-60"
            >
              {submitting
                ? "예약 중…"
                : selected
                  ? `${cfgOf(selected)?.short} 좌석 ${attendees}석 예약하기`
                  : "날짜를 고르고 좌석 예약하기"}
            </button>
            <p className="text-center text-xs text-muted">{rsvpCopy.changeNote}</p>
          </div>
        </form>
      )}

      <MobileReserveBar initial={initial} hidden={reserveInView || done !== null} />
    </div>
  );
}

function LiveBadge({ error }: { error: boolean }) {
  return (
    <p className="flex items-center gap-2 text-xs text-muted" aria-live="polite">
      <span aria-hidden className={`relative inline-flex h-2 w-2 ${error ? "" : "rsvp-live"}`}>
        <span className={`inline-block h-2 w-2 rounded-full ${error ? "bg-muted" : "bg-success"}`} />
      </span>
      {error ? "좌석 현황 다시 확인 중" : "실시간 좌석 현황"}
    </p>
  );
}

function SessionCard({
  cfg,
  s,
  error,
  checked,
  onSelect,
}: {
  cfg: (typeof rsvpSessions)[number];
  s: SessionAvailability | undefined;
  error: boolean;
  checked: boolean;
  onSelect: () => void;
}) {
  const capacity = s?.capacity ?? cfg.capacity;
  const remaining = s?.remaining ?? capacity;
  const known = Boolean(s);
  const soldOut = known && (!s!.open || remaining <= 0);
  const low = known && !soldOut && remaining <= RSVP_LOW_SEATS;
  const unknown = !known && error;

  // 고른 카드는 남색으로 채워 '눌린 버튼'처럼 보이게 한다
  const sub = checked ? "text-ivory/70" : "text-muted";
  return (
    <label
      className={`group relative flex flex-col rounded-md border-2 p-4 text-left transition-all duration-200 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-bronze sm:p-6 ${
        soldOut
          ? "cursor-not-allowed border-line bg-paper opacity-55"
          : checked
            ? "cursor-pointer border-navy bg-navy text-ivory shadow-[0_10px_30px_-12px_rgba(16,27,45,0.55)]"
            : "cursor-pointer border-line bg-paper hover:-translate-y-0.5 hover:border-navy/60 hover:shadow-[0_10px_24px_-14px_rgba(16,27,45,0.45)]"
      }`}
    >
      <input
        type="radio"
        name="session"
        value={cfg.id}
        checked={checked}
        disabled={soldOut}
        onChange={onSelect}
        className="sr-only"
        aria-describedby={RSVP_SHOW_REMAINING ? `seats-${cfg.id}` : undefined}
      />
      <span className="flex items-center justify-between gap-2">
        <span className={`text-xs font-semibold sm:text-[13px] ${checked ? "text-bronze-soft" : "text-bronze"}`}>{cfg.round}</span>
        {soldOut ? (
          <span className="rounded-full bg-ink px-2 py-0.5 text-[11px] font-semibold text-ivory">마감</span>
        ) : low ? (
          <span className="rounded-full bg-bronze px-2 py-0.5 text-[11px] font-semibold text-ivory">마감 임박</span>
        ) : null}
      </span>

      <span className="mt-3 block text-[1.625rem] leading-tight font-bold tracking-[-0.03em] sm:text-[2.125rem]">{cfg.date}</span>
      <span className={`mt-1 block text-[0.9375rem] font-medium sm:text-lg ${checked ? "text-ivory/90" : "text-ink-2"}`}>
        {cfg.weekday} {cfg.time}
      </span>

      {RSVP_SHOW_REMAINING && (
        <span id={`seats-${cfg.id}`} className={`mt-4 block border-t pt-3.5 ${checked ? "border-ivory/20" : "border-line"}`}>
          <span className="flex items-baseline justify-between gap-2">
            <span className={`text-xs ${sub}`}>남은 자리</span>
            <span className="tabular-nums">
              {unknown ? (
                <span className={`text-sm ${sub}`}>확인 중</span>
              ) : (
                <>
                  <span className={`text-xl font-bold sm:text-2xl ${low ? (checked ? "text-bronze-soft" : "text-bronze") : ""}`}>
                    {soldOut ? 0 : remaining}석
                  </span>
                  <span className={`ml-1 text-xs ${sub}`}>/ {capacity}석</span>
                </>
              )}
            </span>
          </span>
          <SeatBar capacity={capacity} remaining={soldOut ? 0 : remaining} muted={unknown} onDark={checked} />
        </span>
      )}

      {/* 버튼처럼 보이는 선택 표시 */}
      <span
        aria-hidden
        className={`mt-4 flex items-center justify-center gap-2 rounded-sm py-2.5 text-sm font-semibold transition-colors sm:text-[0.9375rem] ${
          soldOut
            ? "border border-line text-muted"
            : checked
              ? "bg-ivory text-navy"
              : "border border-navy/70 text-navy group-hover:bg-navy group-hover:text-ivory"
        }`}
      >
        {soldOut ? (
          "마감되었습니다"
        ) : checked ? (
          <>
            <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3.5 8.5l3 3 6-7" />
            </svg>
            선택했습니다
          </>
        ) : (
          "이 날짜 선택"
        )}
      </span>
    </label>
  );
}

/** 좌석 막대: 남은 자리는 진하게, 찬 자리는 옅게 */
function SeatBar({ capacity, remaining, muted, onDark = false }: { capacity: number; remaining: number; muted: boolean; onDark?: boolean }) {
  const taken = capacity - remaining;
  return (
    <span aria-hidden className="mt-3 grid gap-[3px]" style={{ gridTemplateColumns: `repeat(${capacity}, minmax(0, 1fr))` }}>
      {Array.from({ length: capacity }, (_, i) => (
        <span
          key={i}
          className={`h-2 rounded-[1px] transition-colors duration-500 ${
            muted || i < taken ? (onDark ? "bg-ivory/20" : "bg-line") : onDark ? "bg-bronze-soft" : "bg-bronze"
          }`}
        />
      ))}
    </span>
  );
}

function Confirmation({ done, remaining, onAgain }: { done: Done; remaining: number | undefined; onAgain: () => void }) {
  const cfg = cfgOf(done.sessionId);
  const from = cfgOf(done.fromSessionId);
  const title =
    done.status === "already"
      ? "이미 예약되어 있습니다"
      : done.status === "moved"
        ? "예약 날짜를 바꿨습니다"
        : done.status === "updated"
          ? "예약 인원을 바꿨습니다"
          : "좌석이 예약되었습니다";
  return (
    <div role="status" className="rounded-sm border border-ink bg-paper p-8 text-center sm:p-12">
      <p className="eyebrow text-xs text-bronze">Reserved</p>
      <p className="mt-4 font-serif text-2xl md:text-[1.75rem]">{title}</p>
      {done.status === "moved" && from && (
        <p className="mt-2 text-sm text-muted">
          {from.label} → {cfg?.label}
        </p>
      )}
      <dl className="mx-auto mt-8 grid max-w-md gap-px overflow-hidden rounded-sm border border-line bg-line text-left text-sm">
        {[
          ["일시", cfg?.label ?? done.sessionId],
          ["장소", rsvpVenue.name],
          ["인원", `${done.attendees}명`],
        ].map(([k, v]) => (
          <div key={k} className="grid grid-cols-[4.5rem_1fr] bg-paper px-4 py-3">
            <dt className="text-muted">{k}</dt>
            <dd className="font-medium">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-6 text-sm leading-relaxed text-ink-2">
        {rsvpVenue.note}
        {RSVP_SHOW_REMAINING && typeof remaining === "number" && !done.preview && (
          <span className="mt-1 block text-xs text-muted">
            이 회차 남은 자리 {remaining}석
          </span>
        )}
      </p>
      {done.preview && <p className="mt-4 text-xs text-bronze">미리보기라 실제로 저장되지 않았습니다.</p>}
      <button type="button" onClick={onAgain} className="mt-8 text-sm text-muted underline underline-offset-4 hover:text-ink">
        날짜·인원 바꾸기
      </button>
    </div>
  );
}
