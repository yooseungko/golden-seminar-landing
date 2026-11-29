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
import { Photo } from "./Photo";
import { Icon } from "./Icon";
import { RegisterForm } from "./RegisterForm";

const TBD = () => (
  <span className="ml-2 inline-block rounded-sm border border-danger/40 bg-danger/5 px-1.5 py-0.5 align-middle text-[10px] font-bold tracking-wider text-danger">
    TBD
  </span>
);

export function Stats() {
  return (
    <Section
      tone="paper"
      title="숫자로 확인하는 현장 경험"
      lead="1995년 자산관리 상담에서 시작해 중개, 분양대행, 시행까지 부동산의 전 과정을 직접 다뤄 왔습니다."
    >
      <dl className="border-t border-ink">
        {stats.map((s) => (
          <div key={s.label} className="grid grid-cols-[1fr_auto] items-baseline gap-4 border-b border-line py-5 md:grid-cols-[1fr_12rem_auto] md:py-6">
            <dt className="text-base font-medium md:text-lg">{s.label}</dt>
            <dd className="hidden text-sm text-muted md:block">{s.sub}</dd>
            <dd className="text-right font-serif tabular-nums">
              <span className="text-3xl font-bold tracking-[-0.02em] md:text-[2.75rem]">{s.value}</span>
              <span className="ml-1 text-base font-medium md:text-lg">{s.unit}</span>
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-5 text-xs text-muted">{statsFootnote}</p>
    </Section>
  );
}

export function Deals() {
  return (
    <Section
      id="deals"
      tone="ivory"
      title="2025년 주요 중개 실적"
      lead="서울 하이엔드 주거 시장에서 직접 중개한 거래 가운데, 언론 보도로 확인할 수 있는 사례입니다."
    >
      <ul className="border-t border-ink">
        {deals.map((d, i) => (
          <li key={i} className="grid gap-3 border-b border-line py-7 md:grid-cols-[1fr_auto] md:items-end md:gap-10">
            <div>
              <p className="text-sm text-bronze">{d.region}</p>
              <h3 className="mt-1 font-serif text-2xl font-bold tracking-[-0.01em]">{d.property}</h3>
              <p className="mt-2 text-sm text-ink-2">
                {d.area} · {d.date}
                {d.note && <> · {d.note}</>}
              </p>
              {SHOW_CLIENT_NAMES && clientNameNotes[i] && <p className="mt-1 text-sm text-ink-2">{clientNameNotes[i]}</p>}
              <p className="mt-2 text-xs text-muted">출처 {d.source}</p>
            </div>
            <p className="font-serif text-4xl font-bold tracking-[-0.02em] tabular-nums md:text-right md:text-5xl">{d.price}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function Speaker() {
  const years = 2026 - company.ceo.careerStartYear;
  return (
    <Section id="speaker" tone="paper">
      <div className="grid gap-12 md:grid-cols-[1fr_1.4fr] md:gap-16">
        <div>
          {/* 대표 프로필 사진: 실제 사진을 public/images/speaker.webp 로 넣는다 (생성 이미지 금지) */}
          <Photo name="speaker" alt={`${company.ceo.name} ${company.ceo.title}`} ratio="4/5" sizes="(min-width: 768px) 40vw, 100vw" />
        </div>
        <div>
          <h2 className="font-serif text-4xl font-bold tracking-[-0.02em] md:text-5xl">{company.ceo.name}</h2>
          <p className="mt-3 text-ink-2">
            {company.legalName} {company.ceo.title}
          </p>
          <p className="mt-8 max-w-[40rem] text-lg leading-[1.8] text-ink-2">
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
                <span className="absolute top-2 -left-[27px] h-1.5 w-1.5 rounded-full bg-bronze" />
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
      title="세미나에서 다루는 내용"
      lead="시장 해석에서 끝나지 않고, 지금 검토할 수 있는 물건지와 그 위험 요소까지 설명합니다."
    >
      <ol className={`border-t ${dark ? "border-ivory/40" : "border-ink"}`}>
        {program.map((p, i) => (
          <li key={p.title} className={`grid gap-2 border-b py-7 md:grid-cols-[9rem_1fr] md:gap-10 ${dark ? "border-line-dark" : "border-line"}`}>
            <p className={`font-serif text-lg tabular-nums ${dark ? "text-bronze-soft" : "text-bronze"}`}>
              {p.time}
              {!seminar.confirmed && i === 0 && <TBD />}
            </p>
            <div className="max-w-[44rem]">
              <h3 className="text-xl leading-snug font-bold">{p.title}</h3>
              <p className={`mt-2 leading-[1.75] ${dark ? "text-ivory/72" : "text-ink-2"}`}>{p.desc}</p>
            </div>
          </li>
        ))}
      </ol>
      {!seminar.confirmed && (
        <p className={`mt-5 text-xs ${dark ? "text-ivory/55" : "text-muted"}`}>시간표는 가안이며 일정 확정 후 바뀔 수 있습니다.</p>
      )}
    </Section>
  );
}

export function Insight() {
  return (
    <Section id="insight" tone="paper" title="투자 전에 답해야 할 세 가지 질문">
      <ol className="border-t border-ink">
        {insightQuestions.map((x) => (
          <li key={x.q} className="grid gap-3 border-b border-line py-8 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:gap-16">
            <h3 className="font-serif text-2xl leading-snug font-bold tracking-[-0.01em] text-balance">{x.q}</h3>
            <p className="leading-[1.75] text-ink-2 md:pt-1">{x.a}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}

export function Districts() {
  return (
    <Section tone="paper" title="세 지역, 서로 다른 가치">
      <div className="grid gap-12 md:grid-cols-3 md:gap-8">
        {districts.map((d) => (
          <article key={d.name}>
            <Photo
              name={`district-${d.en.toLowerCase()}`}
              alt={`${d.name} 권역을 표현한 이미지`}
              ratio="4/5"
              sizes="(min-width: 768px) 33vw, 100vw"
            />
            <h3 className="mt-6 font-serif text-3xl font-bold">{d.name}</h3>
            <p className="mt-2 font-medium">{d.lead}</p>
            <p className="mt-3 leading-[1.75] text-ink-2">{d.body}</p>
          </article>
        ))}
      </div>
      <p className="mt-8 text-xs text-muted">이미지는 지역 분위기를 표현한 연출 이미지이며 특정 단지가 아닙니다.</p>
    </Section>
  );
}

export function Development() {
  return (
    <Section tone="navy" title={development.title} lead={development.body}>
      <ul className="grid border-t border-ivory/40 sm:grid-cols-2">
        {development.sites.map((s) => (
          <li key={s} className="border-b border-line-dark py-4 text-ivory/90 sm:odd:pr-8">
            {s}
          </li>
        ))}
      </ul>
      <p className="mt-6 text-xs text-ivory/55">
        회사 제공 자료 기준. 과거 사업 실적은 향후 사업의 분양 결과나 수익을 보장하지 않습니다.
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
    <Section id="info" tone="ivory" title="세미나 안내">
      <div className="grid gap-10 md:grid-cols-[1.2fr_1fr] md:gap-16">
        <dl className="border-t border-ink">
          {rows.map(([k, v]) => (
            <div key={k} className="grid grid-cols-[6rem_1fr] gap-4 border-b border-line py-5 md:grid-cols-[8rem_1fr]">
              <dt className="text-sm font-medium text-ink-2">{k}</dt>
              <dd className="text-base">
                {k === "문의" ? (
                  <a href={company.phoneHref} className="underline decoration-line underline-offset-4 hover:decoration-ink">
                    {v}
                  </a>
                ) : (
                  v
                )}
                {!seminar.confirmed && tbd.includes(k) && <TBD />}
              </dd>
            </div>
          ))}
        </dl>
        <Photo name="venue" alt="세미나가 열리는 강연장 분위기를 표현한 이미지" ratio="4/3" sizes="(min-width: 768px) 40vw, 100vw" />
      </div>
    </Section>
  );
}

export function Faq() {
  return (
    <Section id="faq" tone="paper" title="자주 묻는 질문">
      <div className="border-t border-ink">
        {faqs.map((f) => (
          <details key={f.q} className="group border-b border-line py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-medium [&::-webkit-details-marker]:hidden">
              {f.q}
              <span className="text-bronze transition-transform duration-300 ease-out group-open:rotate-45">
                <Icon name="plus" className="h-5 w-5" />
              </span>
            </summary>
            <p className="mt-3 max-w-[44rem] leading-[1.75] text-ink-2">{f.a}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}

export function Register({ config }: { config: VariantConfig }) {
  return (
    <Section id="register" tone="ivory" title={config.registerTitle} lead={config.registerSub}>
      <div className="mx-auto max-w-2xl">
        <RegisterForm variant={config.id} placement="section" />
      </div>
    </Section>
  );
}
