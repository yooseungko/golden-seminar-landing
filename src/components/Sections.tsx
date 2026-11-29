import {
  SHOW_CLIENT_NAMES,
  clientNameNotes,
  company,
  deals,
  development,
  districts,
  faqs,
  program,
  seminar,
  stats,
  statsFootnote,
} from "@/content/site";
import { insightQuestions, type VariantConfig } from "@/content/variants";
import { Section } from "./Section";
import { RegisterForm } from "./RegisterForm";

const TBD = () => (
  <span className="ml-2 inline-block rounded-sm border border-danger/40 bg-danger/5 px-1.5 py-0.5 align-middle text-[10px] font-bold tracking-wider text-danger">
    TBD
  </span>
);

export function Stats({ tone = "paper" }: { tone?: "paper" | "navy" }) {
  const dark = tone === "navy";
  return (
    <Section tone={tone} eyebrow="Track record" title="숫자로 확인하는 현장 경험">
      <dl className={`grid grid-cols-2 border-t md:grid-cols-4 ${dark ? "border-line-dark" : "border-line"}`}>
        {stats.map((s) => (
          <div key={s.label} className={`border-b py-8 pr-4 md:border-b-0 md:py-10 ${dark ? "border-line-dark" : "border-line"}`}>
            <dt className={`text-sm ${dark ? "text-ivory/70" : "text-ink-2"}`}>{s.label}</dt>
            <dd className="mt-3">
              <span className={`mr-1 text-xs ${dark ? "text-ivory/50" : "text-muted"}`}>{s.sub}</span>
              <br />
              <span className="font-serif text-4xl font-bold tracking-tight md:text-5xl">{s.value}</span>
              <span className="ml-1 text-lg font-medium">{s.unit}</span>
            </dd>
          </div>
        ))}
      </dl>
      <p className={`mt-6 text-xs ${dark ? "text-ivory/50" : "text-muted"}`}>※ {statsFootnote}</p>
    </Section>
  );
}

export function Deals() {
  return (
    <Section
      id="deals"
      tone="ivory"
      eyebrow="2025 Selected transactions"
      title="2025년 주요 중개 실적"
      lead="서울 하이엔드 주거 시장에서 직접 중개한 거래입니다. 언론 보도로 확인할 수 있는 사례만 소개합니다."
    >
      <ul className="grid gap-px overflow-hidden rounded-sm border border-line bg-line md:grid-cols-3">
        {deals.map((d, i) => (
          <li key={i} className="flex flex-col bg-paper p-7">
            <p className="text-xs tracking-[0.15em] text-bronze uppercase">{d.region}</p>
            <h3 className="mt-2 text-lg font-bold">{d.property}</h3>
            <p className="mt-6 font-serif text-4xl font-bold tracking-tight">{d.price}</p>
            <p className="mt-2 text-sm text-ink-2">
              {d.area} · {d.date}
            </p>
            {d.note && <p className="mt-4 text-sm text-ink-2">{d.note}</p>}
            {SHOW_CLIENT_NAMES && clientNameNotes[i] && <p className="mt-2 text-sm text-ink-2">{clientNameNotes[i]}</p>}
            <p className="mt-auto pt-6 text-xs text-muted">출처: {d.source}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function Speaker() {
  const years = 2026 - company.ceo.careerStartYear;
  return (
    <Section id="speaker" tone="paper" eyebrow="Speaker">
      <div className="grid gap-12 md:grid-cols-[1fr_1.4fr] md:gap-16">
        <div>
          {/* 대표 프로필 사진: public/speaker.jpg 를 추가하고 아래 div 를 next/image 로 교체 */}
          <div className="flex aspect-[4/5] items-end rounded-sm bg-gradient-to-b from-line to-[#d6cfc1] p-6">
            <p className="text-xs text-ink-2">대표 프로필 사진 영역 (추후 교체)</p>
          </div>
        </div>
        <div>
          <p className="text-sm text-bronze">
            {company.legalName} {company.ceo.title}
          </p>
          <h2 className="mt-2 font-serif text-4xl font-bold">{company.ceo.name}</h2>
          <p className="mt-6 text-lg leading-relaxed text-ink-2">
            1995년 자산관리·투자 컨설팅으로 시작해 {years}년간 용산·삼각지·잠실·성수·청담에서 중개사무소를
            이끌어 왔습니다. 성수 트리마제, 아크로서울포레스트 등 서울 최상위 주거 거래를 직접 중개했고,
            최근에는 시행사를 설립해 부지 매입과 개발 사업까지 참여하고 있습니다.
          </p>
          <ol className="mt-10 space-y-4 border-l border-line pl-6 text-sm">
            {[
              ["1995", "고객 자산관리 및 투자 컨설팅 시작"],
              ["2005–2010", "용산·삼각지·잠실 공인중개사사무소 대표"],
              ["2017–2019", "용산 어반센트럴 총괄대표 · ㈜어반C&C(컨설팅·분양대행) 총괄대표"],
              ["2023–2025", "성수 트리마제·로얄헤리티지, 용산 센트럴, 청담르엘 중개사무소 총괄대표"],
              ["2026", "㈜골든에셋디벨롭먼트(건설·시행) 총괄대표"],
            ].map(([y, t]) => (
              <li key={y} className="relative">
                <span className="absolute top-1.5 -left-[27px] h-1.5 w-1.5 rounded-full bg-bronze" />
                <span className="mr-3 inline-block w-24 font-medium text-ink">{y}</span>
                <span className="text-ink-2">{t}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Section>
  );
}

export function Program({ dark = false }: { dark?: boolean }) {
  return (
    <Section
      id="program"
      tone={dark ? "navy" : "ivory"}
      eyebrow="Program"
      title="세미나에서 다루는 내용"
      lead="시장 해석에서 끝나지 않고, 지금 검토할 수 있는 물건지와 그 위험 요소까지 설명합니다."
    >
      <ol className={`divide-y border-y ${dark ? "divide-line-dark border-line-dark" : "divide-line border-line"}`}>
        {program.map((p, i) => (
          <li key={p.title} className="grid gap-2 py-7 md:grid-cols-[120px_1fr] md:gap-8">
            <p className={`font-serif text-sm ${dark ? "text-bronze-soft" : "text-bronze"}`}>
              {String(i + 1).padStart(2, "0")} · {p.time}
              {!seminar.confirmed && i === 0 && <TBD />}
            </p>
            <div>
              <h3 className="text-xl font-bold">{p.title}</h3>
              <p className={`mt-2 leading-relaxed ${dark ? "text-ivory/70" : "text-ink-2"}`}>{p.desc}</p>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}

export function Insight() {
  return (
    <Section
      id="insight"
      tone="paper"
      eyebrow="Why attend"
      title={<>투자 전에 꼭 답해야 할<br className="hidden sm:block" /> 세 가지 질문</>}
    >
      <div className="grid gap-px overflow-hidden rounded-sm border border-line bg-line md:grid-cols-3">
        {insightQuestions.map((x, i) => (
          <div key={x.q} className="bg-paper p-8">
            <p className="font-serif text-sm text-bronze">Q{i + 1}</p>
            <h3 className="mt-3 text-xl leading-snug font-bold">{x.q}</h3>
            <p className="mt-4 leading-relaxed text-ink-2">{x.a}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}

export function Districts() {
  return (
    <Section tone="paper" eyebrow="Three districts" title="세 지역, 서로 다른 가치">
      <div className="grid gap-10 md:grid-cols-3">
        {districts.map((d) => (
          <article key={d.name} className="border-t-2 border-ink pt-6">
            <p className="text-xs tracking-[0.2em] text-muted">{d.en}</p>
            <h3 className="mt-2 font-serif text-3xl font-bold">{d.name}</h3>
            <p className="mt-4 font-medium">{d.lead}</p>
            <p className="mt-3 leading-relaxed text-ink-2">{d.body}</p>
          </article>
        ))}
      </div>
    </Section>
  );
}

export function Development() {
  return (
    <Section tone="navy" eyebrow="Development" title={development.title} lead={development.body}>
      <ul className="grid gap-px overflow-hidden rounded-sm border border-line-dark bg-line-dark sm:grid-cols-2 lg:grid-cols-5">
        {development.sites.map((s, i) => (
          <li key={s} className="bg-navy p-6">
            <p className="font-serif text-sm text-bronze-soft">{String(i + 1).padStart(2, "0")}</p>
            <p className="mt-2 text-sm text-ivory/90">{s}</p>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-xs text-ivory/50">
        ※ 회사 제공 자료 기준. 과거 사업 실적은 향후 사업의 분양 결과나 수익을 보장하지 않습니다.
      </p>
    </Section>
  );
}

export function Info() {
  const rows: [string, string][] = [
    ["일시", seminar.dateLabel],
    ["장소", `${seminar.venueName}`],
    ["정원", seminar.capacityLabel],
    ["참가비", seminar.fee],
    ["신청 마감", seminar.deadlineLabel],
    ["문의", company.phone],
  ];
  const tbd = ["일시", "장소", "정원", "신청 마감"];
  return (
    <Section id="info" tone="ivory" eyebrow="Information" title="세미나 안내">
      <dl className="divide-y divide-line border-y border-line">
        {rows.map(([k, v]) => (
          <div key={k} className="grid grid-cols-[96px_1fr] gap-4 py-5 md:grid-cols-[160px_1fr]">
            <dt className="text-sm font-medium text-ink-2">{k}</dt>
            <dd className="text-base">
              {k === "문의" ? <a href={company.phoneHref} className="underline underline-offset-4">{v}</a> : v}
              {!seminar.confirmed && tbd.includes(k) && <TBD />}
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}

export function Faq() {
  return (
    <Section id="faq" tone="paper" eyebrow="FAQ" title="자주 묻는 질문">
      <div className="divide-y divide-line border-y border-line">
        {faqs.map((f) => (
          <details key={f.q} className="group py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-medium">
              {f.q}
              <span className="text-bronze transition-transform group-open:rotate-45" aria-hidden>
                +
              </span>
            </summary>
            <p className="mt-3 leading-relaxed text-ink-2">{f.a}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}

export function Register({ config }: { config: VariantConfig }) {
  return (
    <Section id="register" tone="ivory" eyebrow="Registration" title={config.registerTitle} lead={config.registerSub}>
      <div className="mx-auto max-w-2xl">
        <RegisterForm variant={config.id} placement="section" />
      </div>
    </Section>
  );
}
