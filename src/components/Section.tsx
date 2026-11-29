import type { ReactNode } from "react";

type Tone = "paper" | "ivory" | "navy";

/**
 * 이야기의 한 장. 머리는 "번호 · 영문 키워드" → 큰 영문 → 한글 제목 → 리드 순서로 읽힌다.
 */
export function Chapter({
  id,
  no,
  en,
  title,
  lead,
  children,
  tone = "paper",
  align = "left",
}: {
  id?: string;
  no?: number;
  en?: string;
  title?: ReactNode;
  lead?: ReactNode;
  children: ReactNode;
  tone?: Tone;
  align?: "left" | "center";
}) {
  const dark = tone === "navy";
  const bg = dark ? "bg-navy text-ivory" : tone === "ivory" ? "bg-ivory" : "bg-paper";
  const center = align === "center";
  return (
    <section id={id} className={`${bg} scroll-mt-16 px-4 pt-24 pb-24 sm:px-6 md:pt-36 md:pb-36`}>
      <div className="mx-auto max-w-6xl">
        {(en || title) && (
          <header className={`mb-14 md:mb-20 ${center ? "mx-auto max-w-3xl text-center" : "max-w-4xl"}`} data-reveal>
            {en && (
              <p className={`eyebrow flex items-center gap-4 ${center ? "justify-center" : ""} ${dark ? "text-bronze-soft" : "text-bronze"}`}>
                <span aria-hidden className={`h-px w-8 ${dark ? "bg-bronze-soft/60" : "bg-bronze/60"}`} />
                <span>{no !== undefined ? `Chapter ${String(no).padStart(2, "0")}` : en}</span>
              </p>
            )}
            {en && (
              <p
                aria-hidden
                className="mt-5 font-display text-[clamp(2.5rem,11.5vw,4.5rem)] leading-[0.95] font-light tracking-[0.02em] text-balance md:text-[clamp(4.5rem,8vw,6.5rem)]"
              >
                {en}
              </p>
            )}
            {title && (
              <h2 className="mt-6 font-serif text-[1.625rem] leading-[1.45] font-normal tracking-[-0.02em] text-balance md:text-[2.125rem]">
                {title}
              </h2>
            )}
            {lead && (
              <p className={`mt-5 max-w-[40rem] text-base leading-[1.85] md:text-[1.0625rem] ${center ? "mx-auto" : ""} ${dark ? "text-ivory/72" : "text-ink-2"}`}>
                {lead}
              </p>
            )}
          </header>
        )}
        {children}
      </div>
    </section>
  );
}
