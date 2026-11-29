import { deals, seminar, stats } from "@/content/site";
import type { VariantConfig } from "@/content/variants";
import { RegisterForm } from "./RegisterForm";
import { Photo } from "./Photo";
import { Icon } from "./Icon";

export function Hero({ config }: { config: VariantConfig }) {
  const { hero } = config;
  const dark = hero.theme === "dark";
  const facts = [
    ["일시", seminar.dateLabel],
    ["장소", seminar.venueName],
    ["정원", seminar.capacityLabel],
  ];

  const headline = (
    <h1 className="font-serif text-[2.375rem] leading-[1.18] font-bold tracking-[-0.03em] text-balance sm:text-[3.25rem] md:text-[4rem]">
      {hero.headline.map((line) => (
        <span key={line} className="block">
          {line}
        </span>
      ))}
    </h1>
  );

  const factList = (
    <dl className={`grid max-w-2xl grid-cols-1 gap-y-3 border-t pt-6 text-sm sm:grid-cols-3 ${dark ? "border-ivory/30" : "border-ink"}`}>
      {facts.map(([k, v]) => (
        <div key={k}>
          <dt className={dark ? "text-ivory/60" : "text-muted"}>{k}</dt>
          <dd className="mt-1 font-medium">{v}</dd>
        </div>
      ))}
    </dl>
  );

  if (!dark) {
    // A안: 밝은 화면, 오른쪽 실적 원장, 아래 넓은 이미지 띠
    return (
      <section id="top" className="bg-ivory px-4 text-ink sm:px-6">
        <div className="mx-auto grid max-w-6xl gap-14 pt-20 pb-14 md:pt-28 lg:grid-cols-[1.5fr_1fr] lg:items-end">
          <div>
            {headline}
            <p className="mt-8 max-w-[38rem] text-lg leading-[1.75] text-ink-2">{hero.sub}</p>
            <div className="mt-10">{factList}</div>
            <div className="mt-10 flex flex-wrap gap-3">
              <a href="#register" data-cta="hero" className="inline-flex items-center gap-2 rounded-sm bg-navy px-7 py-4 font-bold text-ivory transition-colors hover:bg-navy-2">
                {hero.primaryCta}
                <Icon name="arrow-right" />
              </a>
              <a href="#program" className="rounded-sm border border-ink/25 px-7 py-4 font-medium transition-colors hover:border-ink">
                {hero.secondaryCta}
              </a>
            </div>
          </div>

          <aside className="hidden border-t border-ink lg:block" aria-label="2025년 주요 실적">
            {[
              ...stats.slice(1, 3).map((s) => ({ label: s.label, value: s.value, unit: s.unit, pre: "약" })),
              { label: `최고 중개가 · ${deals[0].property}`, value: deals[0].price.replace(" 원", ""), unit: "원", pre: "" },
            ].map((r) => (
              <div key={r.label} className="border-b border-line py-5">
                <p className="text-sm text-ink-2">{r.label}</p>
                <p className="mt-1 text-right font-serif tabular-nums">
                  {r.pre && <span className="mr-1.5 text-base text-muted">{r.pre}</span>}
                  <span className="text-4xl font-bold tracking-[-0.02em]">{r.value}</span>
                  <span className="ml-1 text-lg font-medium">{r.unit}</span>
                </p>
              </div>
            ))}
            <p className="mt-4 text-xs text-muted">2025년 · 회사 제공 자료 및 언론 보도 기준</p>
          </aside>
        </div>
        <div className="mx-auto max-w-6xl pb-4">
          <Photo name="hero-a" alt="해 질 녘 한강과 서울 도심을 표현한 이미지" ratio="21/8" priority sizes="(min-width: 1152px) 1152px, 100vw" className="hero-reveal" />
        </div>
      </section>
    );
  }

  // B안: 어두운 화면, 오른쪽 간단 신청 폼, 배경에 옅은 이미지
  return (
    <section id="top" className="relative overflow-hidden bg-navy px-4 text-ivory sm:px-6">
      <div aria-hidden className="absolute inset-0 opacity-30">
        <Photo name="hero-b" alt="" ratio="auto" priority tone="dark" className="h-full w-full" />
      </div>
      <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-navy via-navy/92 to-navy/60" />
      <div className="relative mx-auto grid max-w-6xl gap-12 py-20 md:py-28 lg:grid-cols-[1.15fr_1fr] lg:items-center">
        <div>
          {headline}
          <p className="mt-8 max-w-[36rem] text-lg leading-[1.75] text-ivory/78">{hero.sub}</p>
          <div className="mt-10">{factList}</div>
          <a href="#insight" className="mt-8 inline-flex items-center gap-2 text-sm text-ivory/75 underline decoration-ivory/30 underline-offset-4 hover:text-ivory">
            {hero.secondaryCta}
            <Icon name="arrow-down" />
          </a>
        </div>
        <div id="hero-form">
          <p className="mb-3 text-sm font-medium text-ivory/80">{hero.primaryCta} · 1분 신청</p>
          <RegisterForm variant={config.id} placement="hero" dark compact />
        </div>
      </div>
    </section>
  );
}
