"use client";

import { useEffect } from "react";
import { trackEvent } from "@/lib/track";

/** 노출(view)과 [data-cta] 클릭을 위임 방식으로 기록 */
export function CtaTracker({ variant }: { variant: string }) {
  useEffect(() => {
    trackEvent("landing_view", { variant });
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>("[data-cta]");
      if (el) trackEvent("cta_click", { variant, cta: el.dataset.cta ?? "unknown" });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [variant]);
  return null;
}
