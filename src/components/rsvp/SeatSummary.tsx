"use client";

import { RSVP_LOW_SEATS, RSVP_PICK_EVENT, RSVP_SHOW_REMAINING, rsvpSessions } from "@/content/rsvp";
import { trackEvent } from "@/lib/track";
import { useAvailability, type AvailabilityState } from "./useAvailability";

function remainingText(open: boolean, remaining: number, error: boolean) {
  if (error) return RSVP_SHOW_REMAINING ? "확인 중" : "";
  if (!open || remaining <= 0) return "마감";
  return RSVP_SHOW_REMAINING ? `${remaining}석 남음` : "";
}

/** 첫 화면: 두 회차(남은 자리 수는 RSVP_SHOW_REMAINING 일 때만, 마감은 늘). 날짜를 누르면 그 날짜를 고른 채로 예약 칸으로 내려간다. */
export function HeroSeats({ initial }: { initial: AvailabilityState }) {
  const { sessions, error } = useAvailability(initial);
  return (
    <ul className="grid gap-3 sm:grid-cols-2" aria-live="polite">
      {rsvpSessions.map((cfg) => {
        const s = sessions.find((x) => x.id === cfg.id);
        const remaining = s?.remaining ?? cfg.capacity;
        const open = s?.open ?? false;
        const soldOut = Boolean(s) && (!open || remaining <= 0);
        const low = open && remaining > 0 && remaining <= RSVP_LOW_SEATS;
        return (
          <li key={cfg.id}>
            <a
              href="#reserve"
              data-cta={`rsvp-hero-${cfg.id}`}
              onClick={() => {
                if (soldOut) return;
                window.dispatchEvent(new CustomEvent(RSVP_PICK_EVENT, { detail: cfg.id }));
                trackEvent("rsvp_pick", { session: cfg.id, from: "hero" });
              }}
              className={`group flex items-center justify-between gap-4 rounded-sm border px-5 py-4 backdrop-blur-sm transition-colors ${
                soldOut ? "border-ivory/15 bg-navy/60 text-ivory/55" : "border-ivory/30 bg-navy/75 hover:border-ivory hover:bg-navy/90"
              }`}
            >
              <span>
                <span className="block text-[0.75rem] font-semibold text-bronze-soft">{cfg.round}</span>
                <span className="mt-0.5 block text-xl font-bold tracking-[-0.02em] sm:text-[1.375rem]">
                  {cfg.date} <span className="font-medium text-ivory/85">{cfg.weekday} {cfg.time}</span>
                </span>
              </span>
              <span className="flex shrink-0 flex-col items-end gap-1">
                {(low || remainingText(open, remaining, error && !s)) && (
                  <span className={`text-sm font-semibold whitespace-nowrap ${low ? "text-bronze-soft" : ""}`}>
                    {low && <span className={`${RSVP_SHOW_REMAINING ? "mr-1.5 text-xs font-medium" : ""}`}>마감 임박</span>}
                    {remainingText(open, remaining, error && !s)}
                  </span>
                )}
                {!soldOut && (
                  <span className="text-xs text-ivory/65 transition-colors group-hover:text-ivory">이 날짜로 예약 →</span>
                )}
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}

/** 모바일 하단 고정 띠: 예약 버튼(+ 남은 자리 수는 RSVP_SHOW_REMAINING 일 때만). 예약 칸이 화면에 보이면 숨긴다. */
export function MobileReserveBar({ initial, hidden }: { initial: AvailabilityState; hidden: boolean }) {
  const { sessions } = useAvailability(initial);
  const total = sessions.reduce((n, s) => n + (s.open ? s.remaining : 0), 0);
  // 좌석 현황을 아직 못 읽었으면(sessions 가 비었으면) 마감으로 보이지 않게 한다
  const allClosed = sessions.length > 0 && total <= 0;
  const side = allClosed ? "마감" : RSVP_SHOW_REMAINING && sessions.length > 0 ? `남은 자리 ${total}석` : "";
  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ivory/95 p-3 backdrop-blur transition-transform duration-300 md:hidden ${
        hidden ? "translate-y-full" : ""
      }`}
      aria-hidden={hidden}
    >
      <a
        href="#reserve"
        tabIndex={hidden ? -1 : 0}
        data-cta="rsvp-mobile-sticky"
        className="flex items-center justify-between rounded-sm bg-navy px-5 py-3.5 font-bold text-ivory"
      >
        <span>날짜 고르고 좌석 예약</span>
        {side && <span className="text-sm font-medium text-bronze-soft">{side}</span>}
      </a>
    </div>
  );
}
