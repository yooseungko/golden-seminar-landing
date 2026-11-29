import { deals, seminar, stats } from "@/content/site";
import type { VariantConfig } from "@/content/variants";
import { RegisterForm } from "./RegisterForm";
import { Photo } from "./Photo";
import { Icon } from "./Icon";

/** 첫 화면: 전면 사진 위에 영문 한 줄 + 한글 한 줄. 바로 아래 숫자 띠. */
export function Hero({ config }: { config: VariantConfig }) {
  const { hero } = config;
  const firstChapter = config.chapters[0];

  return (
    <>
      <section id="top" className="relative isolate flex min-h-[88svh] flex-col overflow-hidden bg-navy px-4 text-ivory sm:px-6 md:min-h-[94svh]">
        <div aria-hidden className="absolute inset-0 -z-10">
          <Photo name={hero.image} alt="" ratio="auto" priority tone="dark" sizes="100vw" className="hero-zoom h-full w-full" />
        </div>
        <div
          aria-hidden
          className={`absolute inset-0 -z-10 ${
            hero.inlineForm
              ? "bg-gradient-to-r from-navy via-navy/85 to-navy/45"
              : "bg-gradient-to-t from-navy/95 via-navy/45 to-navy/25"
          }`}
        />

        <div
          className={`mx-auto grid w-full max-w-6xl flex-1 gap-12 pt-28 pb-16 md:pt-32 md:pb-20 ${
            hero.inlineForm ? "items-center lg:grid-cols-[1.2fr_1fr]" : "items-end"
          }`}
        >
          <div className="max-w-3xl">
            <p className="eyebrow text-[0.75rem] text-ivory/75 md:text-[0.8125rem]">{hero.eyebrow}</p>
            <p aria-hidden className={`mt-6 font-display leading-[0.98] font-light tracking-[0.01em] text-[clamp(2.75rem,12.5vw,4.75rem)] ${
                hero.inlineForm ? "md:text-[5.25rem] lg:text-[clamp(4rem,5.6vw,6rem)]" : "md:text-[6rem]"
              }`}>
              {hero.display.map((l, i) => (
                <span key={l} className={`block whitespace-nowrap ${i === 1 ? "italic" : ""}`}>
                  {l}
                </span>
              ))}
            </p>
            <h1 className="mt-8 font-serif text-[1.5rem] leading-[1.5] font-normal tracking-[-0.02em] text-balance md:text-[2rem]">
              {hero.headline.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </h1>
            <p className="mt-6 max-w-[36rem] text-base leading-[1.85] text-ivory/78 md:text-[1.0625rem]">{hero.sub}</p>

            {!hero.inlineForm && (
              <div className="mt-10 flex flex-wrap gap-3">
                <a
                  href="#register"
                  data-cta="hero"
                  className="inline-flex items-center gap-2 rounded-sm bg-ivory px-7 py-4 font-semibold text-navy transition-colors hover:bg-white"
                >
                  {hero.primaryCta}
                  <Icon name="arrow-right" />
                </a>
                <a href={`#${firstChapter}`} className="rounded-sm border border-ivory/40 px-7 py-4 font-medium transition-colors hover:border-ivory">
                  {hero.secondaryCta}
                </a>
              </div>
            )}
            {hero.inlineForm && (
              <a href={`#${firstChapter}`} className="mt-8 inline-flex items-center gap-2 text-sm text-ivory/75 underline decoration-ivory/30 underline-offset-4 hover:text-ivory">
                {hero.secondaryCta}
                <Icon name="arrow-down" />
              </a>
            )}
          </div>

          {hero.inlineForm && (
            <div id="hero-form">
              <p className="mb-3 text-sm font-medium text-ivory/80">
                {hero.primaryCta} · {seminar.capacityLabel}
              </p>
              <RegisterForm variant={config.id} placement="hero" dark compact />
            </div>
          )}
        </div>

        {!hero.inlineForm && (
          <div aria-hidden className="pointer-events-none absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 md:flex">
            <span className="eyebrow text-[0.625rem] text-ivory/60">Scroll</span>
            <span className="scroll-cue block h-10 w-px bg-ivory/60" />
          </div>
        )}
      </section>
      <FactsBar />
    </>
  );
}

/** 숫자 띠: 이야기 전에 핵심 사실을 한 줄로 */
function FactsBar() {
  const items: { v: string; u: string; l: string }[] = [
    { v: stats[0].value, u: stats[0].unit, l: "서울 부동산 현장" },
    { v: stats[1].value, u: stats[1].unit, l: "2025 주거 중개 거래액(약)" },
    { v: stats[2].value, u: stats[2].unit, l: "2025 시행·투자 거래액(약)" },
    { v: deals[0].price.replace(/억 원$/, ""), u: "억 원", l: "2025 최고 중개가" },
    { v: stats[3].value, u: stats[3].unit, l: "핵심 거점" },
    { v: "30", u: "만 원", l: "참가비 · 계약 시 제외" },
  ];
  return (
    <section aria-label="핵심 사실" className="border-b border-line bg-paper px-4 sm:px-6">
      <dl className="mx-auto grid max-w-6xl grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
        {items.map((it, i) => (
          <div
            key={it.l}
            className={`border-line py-7 text-center md:py-9 ${i % 2 === 1 ? "border-l" : ""} sm:border-l sm:[&:nth-child(3n+1)]:border-l-0 lg:[&:nth-child(3n+1)]:border-l lg:first:border-l-0 ${
              i >= 2 ? "border-t sm:border-t-0" : ""
            } ${i >= 3 ? "sm:border-t lg:border-t-0" : ""}`}
          >
            <dd className="font-display text-[2.25rem] leading-none font-normal whitespace-nowrap tabular-nums md:text-[2.5rem]">
              {it.v}
              <span className="ml-1 font-sans text-sm font-medium">{it.u}</span>
            </dd>
            <dt className="mt-3 text-xs text-muted md:text-[0.8125rem]">{it.l}</dt>
          </div>
        ))}
      </dl>
      <p className="mx-auto max-w-6xl pb-4 text-center text-[11px] text-muted">회사 제공 자료 및 언론 보도 기준 · 외부 검증을 거친 수치가 아닙니다</p>
    </section>
  );
}
