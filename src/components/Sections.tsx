import {
  SHOW_CLIENT_NAMES,
  clientNameNotes,
  company,
  deals,
  development,
  difference,
  districts,
  faqs,
  premium,
  problem,
  program,
  seminar,
  stats,
  statsFootnote,
} from "@/content/site";
import { chapterMeta, insightQuestions, type VariantConfig } from "@/content/variants";
import { Chapter } from "./Section";
import { Photo } from "./Photo";
import { Icon } from "./Icon";
import { RegisterForm } from "./RegisterForm";

const TBD = () => (
  <span className="ml-2 inline-block whitespace-nowrap rounded-sm border border-danger/40 bg-danger/5 px-1.5 py-0.5 align-middle font-sans text-[10px] font-bold tracking-wider text-danger">
    TBD
  </span>
);

/** 각 문단이 차례로 떠오르도록 지연을 준다 */
const delay = (i: number) => ({ "--reveal-delay": `${i * 120}ms` }) as React.CSSProperties;

/* ───────────── 문제 제기: 넘쳐나는 강의 ───────────── */
export function Problem({ no }: { no: number }) {
  const { figure, story, checks, checksTitle } = problem;
  return (
    <Chapter id="problem" no={no} en={chapterMeta.problem.en} title={chapterMeta.problem.title} tone="ivory">
      <div className="grid gap-12 md:grid-cols-[1fr_1.1fr] md:gap-20">
        <div data-reveal className="border-t border-ink pt-6">
          <p className="text-sm text-bronze">{figure.caption}</p>
          <p className="mt-4 font-display leading-none font-light whitespace-nowrap tabular-nums">
            <span className="text-[4.75rem] md:text-[7.5rem]">{figure.value}</span>
            <span className="ml-2 font-sans text-2xl font-normal md:text-3xl">{figure.unit}</span>
          </p>
        </div>
        <div className="space-y-6 text-[1.0625rem] leading-[1.95] text-ink-2 md:pt-6 md:text-lg">
          {story.map((p, i) => (
            <p key={i} data-reveal style={delay(i)} className={i === story.length - 1 ? "font-serif text-ink" : ""}>
              {p}
            </p>
          ))}
        </div>
      </div>

      <div className="mt-20 md:mt-28">
        <p data-reveal className="font-serif text-xl leading-[1.6] md:text-2xl">
          {checksTitle}
        </p>
        <ol className="mt-8 grid border-t border-ink md:grid-cols-3">
          {checks.map((c, i) => (
            <li
              key={c.t}
              data-reveal
              style={delay(i)}
              className="border-b border-line py-8 md:border-b-0 md:border-l md:px-8 md:first:border-l-0 md:first:pl-0"
            >
              <p className="font-display text-[2.25rem] leading-none font-light text-bronze tabular-nums">{String(i + 1).padStart(2, "0")}</p>
              <h3 className="mt-4 font-serif text-[1.25rem] leading-[1.55] text-balance">{c.t}</h3>
              <p className="mt-3 text-[0.9375rem] leading-[1.8] text-ink-2">{c.d}</p>
            </li>
          ))}
        </ol>
      </div>
    </Chapter>
  );
}

/* ───────────── 차이: 거래가 본업인 사람이 직접 ───────────── */
export function Difference({ no }: { no: number }) {
  const [them, us] = difference.columns;
  return (
    <Chapter id="difference" no={no} en={chapterMeta.difference.en} title={chapterMeta.difference.title} lead={difference.lead} tone="navy">
      <div data-reveal className="border-t border-ivory/40">
        <div aria-hidden className="hidden grid-cols-[8rem_1fr_1.25fr] gap-10 border-b border-line-dark py-5 md:grid">
          <span />
          <span className="text-sm text-ivory/50">{them}</span>
          <span className="text-sm font-medium text-bronze-soft">{us}</span>
        </div>
        <dl>
          {difference.rows.map((r) => (
            <div key={r.k} className="grid gap-3 border-b border-line-dark py-6 md:grid-cols-[8rem_1fr_1.25fr] md:items-baseline md:gap-10 md:py-7">
              <dt className="text-sm tracking-[0.06em] text-bronze-soft">{r.k}</dt>
              <dd className="text-[0.9375rem] leading-[1.75] text-ivory/50">
                <span className="mr-2 text-xs text-ivory/40 md:hidden">{them}</span>
                {r.them}
              </dd>
              <dd className="font-serif text-[1.125rem] leading-[1.7] text-ivory md:text-[1.25rem]">
                <span className="mr-2 font-sans text-xs text-bronze-soft md:hidden">{us}</span>
                {r.us}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <p data-reveal className="mt-16 max-w-3xl font-serif text-xl leading-[1.7] text-ivory md:text-[1.75rem]">
        {difference.closing}
      </p>
      <p className="mt-8 text-xs text-ivory/55">{difference.footnote}</p>
    </Chapter>
  );
}

/* ───────────── 후킹 A: 2025년 290억 원 계약 ───────────── */
export function DealHook({ no }: { no: number }) {
  const top = deals[0];
  const rest = deals.slice(1);
  const story = [
    `${top.area}. 한 세대가 ${top.price}에 계약됐습니다. ${top.note}였습니다.`,
    "기사에는 숫자만 남았습니다. 하지만 그 가격이 왜 가능했는지, 어떤 조건이 맞아떨어졌는지는 거래를 직접 이끈 사람만 압니다.",
    "그 거래를 저희가 중개했습니다. 이번 세미나에서는 같은 눈으로, 아직 가격이 다 반영되지 않았다고 본 상급지 물건을 골라 소개합니다.",
  ];
  return (
    <Chapter id="deal" no={no} en={chapterMeta.deal.en} title={chapterMeta.deal.title}>
      <div className="grid gap-12 md:grid-cols-[1fr_1.1fr] md:gap-20">
        <div data-reveal className="border-t border-ink pt-6">
          <p className="text-sm text-bronze">
            {top.region} · {top.property}
          </p>
          <p className="mt-4 font-display leading-none font-light whitespace-nowrap tabular-nums">
            <span className="text-[6.5rem] md:text-[9.5rem]">{top.price.replace(/억 원$/, "")}</span>
            <span className="ml-2 font-sans text-2xl font-normal md:text-3xl">억 원</span>
          </p>
          <p className="mt-6 text-xs text-muted">출처 {top.source}</p>
        </div>
        <div className="space-y-6 text-[1.0625rem] leading-[1.95] text-ink-2 md:pt-6 md:text-lg">
          {story.map((p, i) => (
            <p key={i} data-reveal style={delay(i)} className={i === story.length - 1 ? "font-serif text-ink" : ""}>
              {p}
            </p>
          ))}
        </div>
      </div>

      <div className="mt-20 md:mt-28" data-reveal>
        <p className="eyebrow text-xs text-muted">Same Year · Seongsu</p>
        <ul className="mt-5 border-t border-ink">
          {rest.map((d, idx) => {
            const i = idx + 1;
            return (
              <li key={i} className="grid gap-2 border-b border-line py-6 md:grid-cols-[1fr_auto] md:items-end md:gap-10">
                <div>
                  <h3 className="font-serif text-xl">{d.property}</h3>
                  <p className="mt-1.5 text-sm text-ink-2">
                    {d.area} · {d.date}
                  </p>
                  {SHOW_CLIENT_NAMES && clientNameNotes[i] && <p className="mt-1 text-sm text-ink-2">{clientNameNotes[i]}</p>}
                  <p className="mt-1.5 text-xs text-muted">출처 {d.source}</p>
                </div>
                <p className="font-display text-[2.75rem] leading-none font-light whitespace-nowrap tabular-nums md:text-right">
                  {d.price.replace(/억 원$/, "")}
                  <span className="ml-1 font-sans text-base">억 원</span>
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    </Chapter>
  );
}

/* ───────────── 후킹 B: 세 가지 질문 ───────────── */
export function Questions({ no }: { no: number }) {
  const numerals = ["I", "II", "III"];
  return (
    <Chapter id="question" no={no} en={chapterMeta.question.en} title={chapterMeta.question.title}>
      <ol className="border-t border-ink">
        {insightQuestions.map((x, i) => (
          <li key={x.q} data-reveal className="grid gap-4 border-b border-line py-10 md:grid-cols-[6rem_minmax(0,1.3fr)_minmax(0,1fr)] md:gap-10 md:py-14">
            <span aria-hidden className="font-display text-3xl font-light text-bronze italic md:text-4xl">
              {numerals[i]}.
            </span>
            <h3 className="font-serif text-[1.5rem] leading-[1.5] tracking-[-0.02em] text-balance md:text-[1.875rem]">{x.q}</h3>
            <p className="leading-[1.85] text-ink-2 md:pt-2">{x.a}</p>
          </li>
        ))}
      </ol>
      <p data-reveal className="mt-14 max-w-2xl font-serif text-xl leading-[1.7] md:text-2xl">
        세 질문의 답을 이론이 아니라, 실제 거래와 지금 검토 중인 물건지로 드립니다.
      </p>
    </Chapter>
  );
}

/* ───────────── 30년 ───────────── */
export function Origin({ no }: { no: number }) {
  const years = 2026 - company.ceo.careerStartYear;
  const timeline: [string, string][] = [
    ["1995", "고객 자산관리 및 투자 컨설팅 시작"],
    ["2005", "용산·삼각지·잠실 공인중개사사무소 대표 (–2010)"],
    ["2017", "용산 어반센트럴 · ㈜어반C&C 총괄대표 (–2019)"],
    ["2023", "성수 트리마제·로얄헤리티지, 용산 센트럴, 청담르엘 중개사무소 총괄대표 (–2025)"],
    ["2026", "㈜골든에셋디벨롭먼트(건설·시행) 총괄대표"],
  ];
  return (
    <Chapter id="origin" no={no} en={chapterMeta.origin.en} title={chapterMeta.origin.title} tone="ivory">
      <div className="grid gap-12 md:grid-cols-[1fr_1.3fr] md:gap-20">
        <div data-reveal>
          {/* 대표 프로필 사진: 실제 사진 public/images/speaker.webp (생성 이미지 금지) */}
          <Photo name="speaker" alt={`${company.ceo.name} ${company.ceo.title}`} ratio="4/5" sizes="(min-width: 768px) 40vw, 100vw" />
          <p className="mt-4 text-sm text-ink-2">
            <span className="font-serif text-lg text-ink">{company.ceo.name}</span> · {company.legalName} {company.ceo.title}
          </p>
        </div>
        <div className="space-y-6 text-[1.0625rem] leading-[1.95] text-ink-2">
          <p data-reveal className="font-serif text-xl leading-[1.75] text-ink md:text-2xl">
            시작은 중개사무소가 아니라, 한 사람의 자산을 함께 고민하는 상담실이었습니다.
          </p>
          <p data-reveal style={delay(1)}>
            1995년 자산관리·투자 컨설팅으로 일을 시작해 {years}년 동안 용산·삼각지·잠실·성수·청담으로 자리를 옮겨 왔습니다. 시장이 움직이는
            곳에 먼저 사무소를 열었고, 그 지역의 가장 어려운 거래를 맡아 왔습니다.
          </p>
          <p data-reveal style={delay(2)}>
            성수 트리마제와 아크로서울포레스트 같은 서울 최상위 주거를 직접 중개했고, 지금은 시행사를 세워 부지 매입과 개발까지 참여하고
            있습니다. 사는 사람, 파는 사람, 짓는 사람의 자리를 모두 지나왔습니다.
          </p>
        </div>
      </div>

      <ol className="mt-20 grid gap-x-8 border-t border-ink sm:grid-cols-2 md:mt-28 xl:grid-cols-5 xl:gap-x-0">
        {timeline.map(([y, t], i) => (
          <li key={y} data-reveal style={delay(i)} className="border-b border-line py-6 xl:border-b-0 xl:border-l xl:px-5 xl:first:border-l-0 xl:first:pl-0">
            <p className="font-display text-[2.25rem] leading-none font-light text-bronze tabular-nums">{y}</p>
            <p className="mt-3 text-sm leading-[1.7] text-ink-2">{t}</p>
          </li>
        ))}
      </ol>
    </Chapter>
  );
}

/* ───────────── 세 권역 ───────────── */
export function Districts({ no }: { no: number }) {
  return (
    <Chapter id="districts" no={no} en={chapterMeta.districts.en} title={chapterMeta.districts.title}>
      <div className="space-y-20 md:space-y-32">
        {districts.map((d, i) => (
          <article key={d.name} className="grid items-center gap-8 md:grid-cols-2 md:gap-16">
            <div data-reveal className={i % 2 === 1 ? "md:order-2" : ""}>
              <Photo name={`district-${d.en.toLowerCase()}`} alt={`${d.name} 권역을 표현한 이미지`} ratio="4/5" sizes="(min-width: 768px) 50vw, 100vw" />
            </div>
            <div data-reveal style={delay(1)}>
              <p className="font-display text-[clamp(2.75rem,12vw,3.5rem)] leading-none font-light tracking-[0.06em] whitespace-nowrap text-ink/90 md:text-[clamp(3rem,6.2vw,5.5rem)]">
                {d.en}
              </p>
              <h3 className="mt-6 font-serif leading-[1.5]">
                <span className="block text-sm tracking-[0.2em] text-bronze">{d.name}</span>
                <span className="mt-2 block text-[1.5rem] md:text-[1.75rem]">{d.lead}</span>
              </h3>
              <p className="mt-5 max-w-md leading-[1.9] text-ink-2">{d.body}</p>
            </div>
          </article>
        ))}
      </div>
      <p className="mt-16 text-xs text-muted">이미지는 지역 분위기를 표현한 연출 이미지이며 특정 단지가 아닙니다.</p>
    </Chapter>
  );
}

/* ───────────── 장 사이 전면 이미지 ───────────── */
export function Interlude({ image, line }: { image: "hero-a" | "hero-b"; line: string }) {
  return (
    <section aria-label={line} className="relative isolate flex h-[64svh] min-h-[420px] items-center justify-center overflow-hidden bg-navy px-4 text-ivory">
      <div aria-hidden className="absolute inset-0 -z-10">
        <Photo name={image} alt="" ratio="auto" tone="dark" sizes="100vw" className="h-full w-full" />
      </div>
      <div aria-hidden className="absolute inset-0 -z-10 bg-navy/55" />
      <p data-reveal className="max-w-3xl text-center font-serif text-[1.75rem] leading-[1.55] font-light tracking-[-0.02em] text-balance md:text-[2.75rem]">
        {line}
      </p>
    </section>
  );
}

/* ───────────── 숫자와 실적 ───────────── */
export function Proof({ no, showDeals }: { no: number; showDeals: boolean }) {
  return (
    <Chapter
      id="proof"
      no={no}
      en={chapterMeta.proof.en}
      title={chapterMeta.proof.title}
      lead={
        <>
          1995년 자산관리 상담에서 시작해
          <br className="hidden sm:block" /> 중개, 분양대행, 시행까지 부동산의 전 과정을 직접 다뤄 왔습니다.
        </>
      }
      tone="ivory"
    >
      <dl className="grid grid-cols-2 border-t border-ink lg:grid-cols-4">
        {stats.map((s, i) => (
          <div key={s.label} data-reveal style={delay(i)} className={`border-b border-line py-8 lg:border-b-0 ${i % 2 ? "pl-5 lg:pl-8" : "pr-5 lg:pr-8"} ${i > 0 ? "lg:border-l lg:pl-8" : ""}`}>
            <dd className="font-display leading-none font-light whitespace-nowrap tabular-nums">
              <span className="text-[3.25rem] md:text-[4.5rem]">{s.value}</span>
              <span className="ml-1 font-sans text-base">{s.unit}</span>
            </dd>
            <dt className="mt-4 text-sm font-medium">{s.label}</dt>
            <dd className="mt-1 text-xs text-muted">{s.sub}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-5 text-xs text-muted">{statsFootnote}</p>

      {showDeals && (
        <ul className="mt-20 border-t border-ink" data-reveal>
          {deals.map((d, i) => (
            <li key={i} className="grid gap-3 border-b border-line py-7 md:grid-cols-[1fr_auto] md:items-end md:gap-10">
              <div>
                <p className="text-sm text-bronze">{d.region}</p>
                <h3 className="mt-1 font-serif text-xl md:text-2xl">{d.property}</h3>
                <p className="mt-2 text-sm text-ink-2">
                  {d.area} · {d.date}
                </p>
                {d.note && <p className="mt-1 text-sm text-ink-2">{d.note}</p>}
                {SHOW_CLIENT_NAMES && clientNameNotes[i] && <p className="mt-1 text-sm text-ink-2">{clientNameNotes[i]}</p>}
                <p className="mt-2 text-xs text-muted">출처 {d.source}</p>
              </div>
              <p className="font-display text-[3rem] leading-none font-light whitespace-nowrap tabular-nums md:text-right md:text-[3.75rem]">
                {d.price.replace(/억 원$/, "")}
                <span className="ml-1 font-sans text-base">억 원</span>
              </p>
            </li>
          ))}
        </ul>
      )}
    </Chapter>
  );
}

/* ───────────── 시행 ───────────── */
export function Beyond({ no }: { no: number }) {
  return (
    <Chapter id="beyond" no={no} en={chapterMeta.beyond.en} title={chapterMeta.beyond.title} tone="navy">
      <div className="grid gap-12 md:grid-cols-[1fr_1.1fr] md:gap-20">
        <div className="space-y-6 text-[1.0625rem] leading-[1.95] text-ivory/78">
          <p data-reveal className="font-serif text-xl leading-[1.75] text-ivory md:text-2xl">
            거래를 오래 보다 보면, 가격이 만들어지기 전의 단계가 궁금해집니다.
          </p>
          <p data-reveal style={delay(1)}>
            {development.body}
          </p>
          <p data-reveal style={delay(2)}>
            세미나에서는 이 경험을 바탕으로 시행·개발 초기 단계 투자의 구조와, 단계마다 무엇을 점검해야 하는지를 설명합니다.
          </p>
        </div>
        <ol className="border-t border-ivory/40" data-reveal>
          {development.sites.map((s, i) => (
            <li key={s} className="flex items-baseline gap-5 border-b border-line-dark py-5">
              <span className="font-display text-xl text-bronze-soft tabular-nums">{String(i + 1).padStart(2, "0")}</span>
              <span className="text-ivory/90">{s}</span>
            </li>
          ))}
        </ol>
      </div>
      <p className="mt-10 text-xs text-ivory/55">회사 제공 자료 기준. 과거 사업 실적은 향후 사업의 분양 결과나 수익을 보장하지 않습니다.</p>
    </Chapter>
  );
}

/* ───────────── 세미나 ───────────── */
export function Seminar({ no }: { no: number }) {
  const rows: [string, string][] = [
    ["일시", seminar.dateLabel],
    ["장소", seminar.venueName],
    ["정원", seminar.capacityLabel],
    ["참가비", `${seminar.fee}(계약 시 제외)`],
    ["신청 마감", seminar.deadlineLabel],
  ];
  const tbd = ["정원", "신청 마감"];
  return (
    <Chapter
      id="seminar"
      no={no}
      en={chapterMeta.seminar.en}
      title={chapterMeta.seminar.title}
      lead="시장 해석에서 끝나지 않고, 지금 검토할 수 있는 물건지와 그 위험 요소까지 설명합니다."
    >
      <ol className="border-t border-ink">
        {program.map((p, i) => (
          <li key={p.title} data-reveal className="grid gap-2 border-b border-line py-8 md:grid-cols-[10rem_1fr] md:gap-10">
            <p className="font-display text-[1.75rem] leading-none font-light text-bronze tabular-nums">
              {p.time}
              {!seminar.confirmed && i === 0 && <TBD />}
            </p>
            <div className="max-w-[44rem]">
              <h3 className="font-serif text-xl leading-snug md:text-[1.375rem]">{p.title}</h3>
              <p className="mt-2 leading-[1.85] text-ink-2">{p.desc}</p>
            </div>
          </li>
        ))}
      </ol>
      {!seminar.confirmed && <p className="mt-5 text-xs text-muted">시간표는 가안이며 일정 확정 후 바뀔 수 있습니다.</p>}

      <div className="mt-20 md:mt-28">
        <aside data-reveal className="rounded-sm bg-ivory p-7 md:flex md:items-center md:justify-between md:gap-10 md:p-9">
          <div>
            <p className="eyebrow text-xs text-bronze">Public Seminar</p>
            <h4 className="mt-3 font-serif text-xl md:text-[1.375rem]">{premium.publicSeminar.title}</h4>
            <p className="mt-3 max-w-[40rem] leading-[1.85] text-ink-2">{premium.publicSeminar.body}</p>
          </div>
          <a
            href="#register"
            data-cta="public-seminar"
            className="mt-6 inline-flex flex-none items-center gap-2 rounded-sm border border-ink/25 px-5 py-3 text-sm font-medium transition-colors hover:border-ink md:mt-0"
          >
            공개 세미나 안내 받기
            <Icon name="arrow-right" />
          </a>
        </aside>
      </div>

      <div id="info" className="mt-20 grid gap-10 md:mt-28 md:grid-cols-[1fr_1.1fr] md:gap-16">
        <div data-reveal>
          <Photo name="venue" alt="세미나가 열리는 강연장 분위기를 표현한 이미지" ratio="4/3" sizes="(min-width: 768px) 45vw, 100vw" />
        </div>
        <dl className="border-t border-ink" data-reveal style={delay(1)}>
          {rows.map(([k, v]) => (
            <div key={k} className="grid grid-cols-[6rem_1fr] gap-4 border-b border-line py-5 md:grid-cols-[8rem_1fr]">
              <dt className="text-sm text-muted">{k}</dt>
              <dd className="text-base">
                {v}
                {!seminar.confirmed && tbd.includes(k) && <TBD />}
                {k === "장소" && <span className="mt-1 block text-sm text-muted">{seminar.venueNote}</span>}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </Chapter>
  );
}

/* ───────────── 신청 + 자주 묻는 질문 ───────────── */
export function Register({ no, config }: { no: number; config: VariantConfig }) {
  return (
    <Chapter id="register" no={no} en={chapterMeta.register.en} title={config.registerTitle} lead={config.registerSub} tone="ivory" align="center">
      <div className="mx-auto max-w-2xl" data-reveal>
        <RegisterForm variant={config.id} placement="section" />
      </div>

      <div id="faq" className="mx-auto mt-24 max-w-3xl scroll-mt-20 md:mt-32">
        <p className="eyebrow text-center text-xs text-bronze">FAQ</p>
        <h2 className="mt-4 text-center font-serif text-[1.625rem] md:text-[2rem]">자주 묻는 질문</h2>
        <div className="mt-10 border-t border-ink">
          {faqs.map((f) => (
            <details key={f.q} className="group border-b border-line py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[1.0625rem] font-medium [&::-webkit-details-marker]:hidden">
                {f.q}
                <span className="text-bronze transition-transform duration-300 ease-out group-open:rotate-45">
                  <Icon name="plus" className="h-5 w-5" />
                </span>
              </summary>
              <p className="mt-3 max-w-[44rem] leading-[1.85] text-ink-2">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </Chapter>
  );
}
