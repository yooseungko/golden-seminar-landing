import { deals, seminar, stats } from "@/content/site";
import type { VariantConfig } from "@/content/variants";
import { RegisterForm } from "./RegisterForm";

export function Hero({ config }: { config: VariantConfig }) {
  const { hero } = config;
  const dark = hero.theme === "dark";
  const facts = [
    ["일시", seminar.dateLabel],
    ["장소", seminar.venueName],
    ["정원", seminar.capacityLabel],
  ];

  return (
    <section
      id="top"
      className={`relative overflow-hidden px-4 sm:px-6 ${dark ? "bg-navy text-ivory" : "bg-ivory text-ink"}`}
    >
      {/* 절제된 배경: 얇은 그리드 라인만 사용 (이미지 없음 → LCP 는 텍스트) */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage: `linear-gradient(to right, ${dark ? "#fff" : "#0e1b2c"} 1px, transparent 1px)`,
          backgroundSize: "calc(100%/6) 100%",
        }}
      />
      <div
        className={`relative mx-auto grid max-w-6xl gap-12 py-20 md:py-28 ${
          hero.inlineForm ? "lg:grid-cols-[1.15fr_1fr] lg:items-center" : "lg:grid-cols-[1.5fr_1fr] lg:items-end"
        }`}
      >
        <div>
          <p className={`text-sm font-medium tracking-wide ${dark ? "text-bronze-soft" : "text-bronze"}`}>{hero.eyebrow}</p>
          <h1 className="mt-6 font-serif text-[2.25rem] leading-[1.2] font-bold tracking-tight sm:text-5xl md:text-6xl">
            {hero.headline.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </h1>
          <p className={`mt-8 max-w-2xl text-lg leading-relaxed ${dark ? "text-ivory/75" : "text-ink-2"}`}>{hero.sub}</p>

          <dl className={`mt-10 grid max-w-2xl grid-cols-1 gap-y-3 border-t pt-6 text-sm sm:grid-cols-3 ${dark ? "border-line-dark" : "border-line"}`}>
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt className={dark ? "text-ivory/50" : "text-muted"}>{k}</dt>
                <dd className="mt-1 font-medium">{v}</dd>
              </div>
            ))}
          </dl>

          {!hero.inlineForm && (
            <div className="mt-10 flex flex-wrap gap-3">
              <a href="#register" data-cta="hero" className="rounded-sm bg-navy px-7 py-4 font-bold text-ivory transition-colors hover:bg-navy-2">
                {hero.primaryCta}
              </a>
              <a href="#program" className="rounded-sm border border-ink/20 px-7 py-4 font-medium transition-colors hover:border-ink">
                {hero.secondaryCta}
              </a>
            </div>
          )}
          {hero.inlineForm && (
            <a href="#insight" className="mt-8 inline-block text-sm text-ivory/70 underline underline-offset-4 hover:text-ivory">
              {hero.secondaryCta} ↓
            </a>
          )}
        </div>

        {!hero.inlineForm && (
          <aside className="hidden border-l border-line pl-10 lg:block" aria-label="주요 실적">
            <p className="text-xs tracking-[0.2em] text-muted uppercase">2025 Track record</p>
            <ul className="mt-6 space-y-6">
              {stats.slice(1, 3).map((s) => (
                <li key={s.label}>
                  <p className="text-sm text-ink-2">{s.label}</p>
                  <p className="mt-1 font-serif text-4xl font-bold">
                    <span className="mr-1 text-base font-normal text-muted">약</span>
                    {s.value}
                    <span className="ml-1 text-lg font-medium">{s.unit}</span>
                  </p>
                </li>
              ))}
              <li>
                <p className="text-sm text-ink-2">최고 중개가 · {deals[0].property}</p>
                <p className="mt-1 font-serif text-4xl font-bold">{deals[0].price}</p>
              </li>
            </ul>
            <p className="mt-6 text-xs text-muted">회사 제공 자료 및 언론 보도 기준</p>
          </aside>
        )}

        {hero.inlineForm && (
          <div id="hero-form">
            <p className="mb-3 text-sm font-medium text-ivory/80">{hero.primaryCta} · 1분 신청</p>
            <RegisterForm variant={config.id} placement="hero" dark compact />
          </div>
        )}
      </div>
    </section>
  );
}
