"use client";

import { track as vercelTrack } from "@vercel/analytics";

type Props = Record<string, string | number | boolean | null>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

/** Vercel Analytics + (설치된 경우) GA4·Meta Pixel·GTM 으로 동일 이벤트를 보낸다. */
export function trackEvent(name: string, props: Props = {}) {
  try {
    vercelTrack(name, props);
    window.gtag?.("event", name, props);
    window.dataLayer?.push({ event: name, ...props });
    if (name === "seminar_register") window.fbq?.("track", "CompleteRegistration", props);
  } catch {
    /* 분석 실패가 UX 를 막지 않도록 무시 */
  }
}

export function getVariantFromCookie(): string | null {
  if (typeof document === "undefined") return null;
  const m = document.cookie.match(/(?:^|; )ab_variant=([ab])/);
  return m ? m[1] : null;
}
