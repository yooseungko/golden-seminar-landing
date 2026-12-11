"use client";

import { RSVP_LOW_SEATS, rsvpSessions } from "@/content/rsvp";
import { useAvailability, type AvailabilityState } from "./useAvailability";

function remainingText(open: boolean, remaining: number, error: boolean) {
  if (error) return "확인 중";
  if (!open || remaining <= 0) return "마감";
  return `${remaining}석 남음`;
}

/** 첫 화면: 두 회차의 남은 자리를 한 줄씩(실시간). */
export function HeroSeats({ initial }: { initial: AvailabilityState }) {
  const { sessions, error } = useAvailability(initial);
  return (
    <ul className="grid gap-px overflow-hidden rounded-sm border border-ivory/20 bg-ivory/20 sm:grid-cols-2" aria-live="polite">
      {rsvpSessions.map((cfg) => {
        const s = sessions.find((x) => x.id === cfg.id);
        const remaining = s?.remaining ?? cfg.capacity;
        const open = s?.open ?? false;
        const low = open && remaining > 0 && remaining <= RSVP_LOW_SEATS;
        return (
          <li key={cfg.id} className="flex items-center justify-between gap-4 bg-navy/80 px-5 py-4 backdrop-blur-sm">
            <div>
              <p className="font-display text-[1.75rem] leading-none font-light tabular-nums">
                {cfg.day}
                <span className="ml-2 align-middle font-sans text-xs font-medium tracking-[0.18em] text-ivory/70">
                  {cfg.weekday} · {cfg.time}
                </span>
              </p>
            </div>
            <p className={`text-right text-sm font-semibold whitespace-nowrap ${low ? "text-bronze-soft" : "text-ivory"}`}>
              {low && <span className="mr-1.5 text-xs font-medium">마감 임박</span>}
              {remainingText(open, remaining, error && !s)}
            </p>
          </li>
        );
      })}
    </ul>
  );
}

/** 모바일 하단 고정 띠: 남은 자리와 예약 버튼. 예약 칸이 화면에 보이면 숨긴다. */
export function MobileReserveBar({ initial, hidden }: { initial: AvailabilityState; hidden: boolean }) {
  const { sessions } = useAvailability(initial);
  const total = sessions.reduce((n, s) => n + (s.open ? s.remaining : 0), 0);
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
        <span className="text-sm font-medium text-bronze-soft">{total > 0 ? `남은 자리 ${total}석` : "마감"}</span>
      </a>
    </div>
  );
}
