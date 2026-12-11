"use client";

import { useSyncExternalStore } from "react";
import type { Availability } from "@/lib/rsvp-types";

/** 초대장 화면 전체(첫 화면 요약·좌석 카드·모바일 하단 띠)가 같은 좌석 현황을 본다. 보고 있는 동안 주기적으로 다시 읽는다. */
export type AvailabilityState = Availability & { error: boolean; updatedAt: number };

const POLL_MS = 15_000;

let state: AvailabilityState | null = null;
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | null = null;
let inflight: Promise<void> | null = null;

function emit() {
  listeners.forEach((l) => l());
}

export function refreshAvailability(): Promise<void> {
  if (inflight) return inflight;
  inflight = (async () => {
    try {
      const res = await fetch("/api/rsvp", { cache: "no-store" });
      const data = (await res.json()) as { ok?: boolean } & Partial<Availability>;
      if (!res.ok || !data.ok || !data.sessions || !data.mode) throw new Error("availability");
      state = { mode: data.mode, sessions: data.sessions, error: false, updatedAt: Date.now() };
    } catch {
      if (state) state = { ...state, error: true };
    } finally {
      inflight = null;
      emit();
    }
  })();
  return inflight;
}

function onVisible() {
  if (document.visibilityState === "visible") void refreshAvailability();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!timer) {
    timer = setInterval(() => {
      if (document.visibilityState === "visible") void refreshAvailability();
    }, POLL_MS);
    document.addEventListener("visibilitychange", onVisible);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && timer) {
      clearInterval(timer);
      timer = null;
      document.removeEventListener("visibilitychange", onVisible);
    }
  };
}

export function useAvailability(initial: AvailabilityState): AvailabilityState {
  if (!state) state = initial;
  return useSyncExternalStore(
    subscribe,
    () => state ?? initial,
    () => initial,
  );
}
