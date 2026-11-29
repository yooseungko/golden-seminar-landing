import type { ReactNode } from "react";

/** 섹션 틀. 제목 위 라벨(eyebrow)은 두지 않는다 — 제목이 스스로 말하게 한다. */
export function Section({
  id,
  title,
  lead,
  children,
  tone = "ivory",
  aside,
}: {
  id?: string;
  title?: ReactNode;
  lead?: ReactNode;
  children: ReactNode;
  tone?: "ivory" | "paper" | "navy";
  /** 제목 오른쪽(데스크톱)에 둘 보조 요소 */
  aside?: ReactNode;
}) {
  const bg = tone === "navy" ? "bg-navy text-ivory" : tone === "paper" ? "bg-paper" : "bg-ivory";
  const leadColor = tone === "navy" ? "text-ivory/72" : "text-ink-2";
  return (
    <section id={id} className={`${bg} scroll-mt-16 px-4 pt-24 pb-20 sm:px-6 md:pt-32 md:pb-28`}>
      <div className="mx-auto max-w-6xl">
        {title && (
          <header className="mb-12 grid gap-6 md:mb-16 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
            <div className="max-w-3xl">
              <h2 className="font-serif text-[1.875rem] leading-[1.25] font-bold tracking-[-0.02em] text-balance md:text-[2.625rem]">
                {title}
              </h2>
              {lead && <p className={`mt-5 max-w-[42rem] text-base leading-[1.75] md:text-lg ${leadColor}`}>{lead}</p>}
            </div>
            {aside}
          </header>
        )}
        {children}
      </div>
    </section>
  );
}
