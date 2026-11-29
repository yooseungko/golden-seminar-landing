import { company } from "@/content/site";
import { chapterMeta, type ChapterKey } from "@/content/variants";

/** 고정 머리: 워드마크 · 장 목차(데스크톱) · 신청 */
export function Header({ cta, chapters }: { cta: string; chapters: ChapterKey[] }) {
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-line/70 bg-paper/95 px-4 text-ink backdrop-blur sm:px-6">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6">
        <a href="#top" className="flex flex-col leading-none" aria-label={`${company.name} 홈`}>
          <span className="font-display text-[1.375rem] font-medium tracking-[0.14em] uppercase">Golden</span>
          <span className="mt-1 text-[10px] tracking-[0.28em] text-muted">황금부동산 · SEMINAR</span>
        </a>
        <nav aria-label="목차" className="hidden lg:block">
          <ol className="flex items-center gap-6">
            {chapters.map((k, i) => (
              <li key={k}>
                <a href={`#${k}`} className="group flex items-baseline gap-1.5 text-[13px] text-ink-2 transition-colors hover:text-ink">
                  <span className="font-display text-[12px] text-bronze">{String(i + 1).padStart(2, "0")}</span>
                  {chapterMeta[k].nav}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="flex items-center gap-4 text-sm">
          <a href={company.phoneHref} className="hidden text-ink-2 xl:inline">
            {company.phone}
          </a>
          <a href="#register" data-cta="header" className="rounded-sm bg-navy px-4 py-2 font-medium text-ivory transition-colors hover:bg-navy-2">
            {cta}
          </a>
        </div>
      </div>
    </header>
  );
}
