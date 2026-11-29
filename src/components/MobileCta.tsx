import { company } from "@/content/site";

/** 모바일 하단 고정 CTA (JS 없음) */
export function MobileCta({ label }: { label: string }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t border-line bg-ivory/95 p-3 backdrop-blur md:hidden">
      <a href={company.phoneHref} className="flex-none rounded-sm border border-ink/20 px-4 py-3.5 text-sm font-medium" aria-label="전화 문의">
        전화
      </a>
      <a href="#register" data-cta="mobile-sticky" className="flex-1 rounded-sm bg-navy py-3.5 text-center font-bold text-ivory">
        {label}
      </a>
    </div>
  );
}
