/** 모바일 하단 고정 CTA (JS 없음) */
export function MobileCta({ label }: { label: string }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ivory/95 p-3 backdrop-blur md:hidden">
      <a href="#register" data-cta="mobile-sticky" className="block rounded-sm bg-navy py-3.5 text-center font-bold text-ivory">
        {label}
      </a>
    </div>
  );
}
