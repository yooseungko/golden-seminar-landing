import type { Metadata } from "next";
import { company, program } from "@/content/site";
import { rsvpCopy, rsvpSessions, rsvpVenue } from "@/content/rsvp";
import { getAvailability, type Availability } from "@/lib/server/rsvp";
import { Photo } from "@/components/Photo";
import { Icon } from "@/components/Icon";
import { Footer } from "@/components/Footer";
import { RevealObserver } from "@/components/RevealObserver";
import { HeroSeats } from "@/components/rsvp/SeatSummary";
import { RsvpReserve } from "@/components/rsvp/RsvpReserve";
import type { AvailabilityState } from "@/components/rsvp/useAvailability";

// 남은 자리는 요청마다 새로 읽는다(화면에서도 15초마다 다시 읽는다).
export const dynamic = "force-dynamic";

const title = "VIP 프라이빗 세미나 초대장";
const description = "12월 19일·26일(토) 오후 2시 · 성수동 사무실 · 회차별 15명 선착순. 참석하실 날짜를 골라 좌석을 예약해 주세요.";

export const metadata: Metadata = {
  title: { absolute: `${title} | ${company.name}` },
  description,
  alternates: { canonical: "/rsvp" },
  // 등록 고객에게 문자로만 보내는 초대장: 검색에는 내보내지 않는다(링크 미리보기는 그대로 나온다)
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  // 페이지가 openGraph 를 직접 정하면 루트의 공유 이미지가 따라오지 않으므로 같은 이미지를 다시 단다
  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: "/rsvp",
    siteName: company.name,
    title: `${company.name} ${title}`,
    description,
    images: [{ url: "/opengraph-image.jpg", width: 1200, height: 630, alt: `${company.name} ${title}` }],
  },
  twitter: { card: "summary_large_image", title: `${company.name} ${title}`, description, images: ["/opengraph-image.jpg"] },
};

async function loadInitial(): Promise<AvailabilityState> {
  let a: Availability | null = null;
  try {
    a = await getAvailability();
  } catch (err) {
    console.error("[rsvp] initial availability failed", err);
  }
  if (a) return { ...a, error: false, updatedAt: Date.now() };
  return { mode: "live", sessions: [], error: true, updatedAt: Date.now() };
}

export default async function RsvpPage() {
  const initial = await loadInitial();
  const years = 2026 - company.ceo.careerStartYear;

  return (
    <>
      <header className="absolute inset-x-0 top-0 z-30 px-4 sm:px-6">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between text-ivory">
          <span className="flex flex-col leading-none" aria-label={company.name}>
            <span className="font-display text-[1.375rem] font-medium tracking-[0.14em] uppercase">Golden</span>
            <span className="mt-1 text-[10px] tracking-[0.28em] text-ivory/60">황금부동산 · PRIVATE</span>
          </span>
          <a href="#reserve" data-cta="rsvp-header" className="rounded-sm border border-ivory/40 px-4 py-2 text-sm font-medium transition-colors hover:border-ivory">
            좌석 예약
          </a>
        </div>
      </header>

      <main>
        {/* 첫 화면 */}
        <section id="top" className="relative isolate flex min-h-[92svh] flex-col overflow-hidden bg-navy px-4 text-ivory sm:px-6">
          <div aria-hidden className="absolute inset-0 -z-10">
            <Photo name="hero-b" alt="" ratio="auto" priority tone="dark" sizes="100vw" className="hero-zoom h-full w-full" />
          </div>
          <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-navy via-navy/70 to-navy/35" />

          <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-end pt-28 pb-14 md:pb-20">
            <p className="eyebrow flex items-center gap-4 text-[0.75rem] text-bronze-soft md:text-[0.8125rem]">
              <span aria-hidden className="h-px w-8 bg-bronze-soft/60" />
              {rsvpCopy.eyebrow}
            </p>
            <h1 className="mt-7 font-serif text-[clamp(2.375rem,10.5vw,3.25rem)] leading-[1.28] font-medium tracking-[-0.035em] md:text-[4.25rem] md:leading-[1.22]">
              {rsvpCopy.headline.map((line, i) => (
                <span key={line} className={`block ${i === 0 ? "text-bronze-soft" : ""}`}>
                  {line}
                </span>
              ))}
            </h1>
            <p className="mt-7 font-serif text-[1.1875rem] leading-[1.6] tracking-[-0.02em] text-ivory/92 md:text-[1.5rem]">
              {rsvpCopy.invite.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </p>
            <p className="mt-6 max-w-[38rem] text-base leading-[1.85] text-ivory/78 md:text-[1.0625rem]">{rsvpCopy.sub}</p>

            <dl className="mt-10 grid max-w-3xl grid-cols-1 gap-y-4 border-t border-ivory/20 pt-6 text-sm sm:grid-cols-3 sm:gap-x-8">
              {[
                ["일시", "12월 19일 · 26일(토) 오후 2시"],
                ["장소", rsvpVenue.name],
                ["정원", "회차별 15명 · 선착순"],
              ].map(([k, v]) => (
                <div key={k} className="grid grid-cols-[3.5rem_1fr] sm:block">
                  <dt className="text-ivory/55 sm:text-xs">{k}</dt>
                  <dd className="font-medium sm:mt-1.5 sm:text-base">{v}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-8 max-w-3xl">
              <HeroSeats initial={initial} />
            </div>

            <div className="mt-8">
              <a
                href="#reserve"
                data-cta="rsvp-hero"
                className="inline-flex items-center gap-2 rounded-sm bg-ivory px-7 py-4 font-semibold text-navy transition-colors hover:bg-white"
              >
                날짜 고르고 좌석 예약하기
                <Icon name="arrow-down" />
              </a>
            </div>
          </div>
        </section>

        {/* 예약 */}
        <section id="reserve" className="scroll-mt-4 bg-ivory px-4 pt-20 pb-24 sm:px-6 md:pt-28 md:pb-32">
          <div className="mx-auto max-w-3xl">
            <header className="mb-10 md:mb-14">
              <p className="eyebrow flex items-center gap-4 text-bronze">
                <span aria-hidden className="h-px w-8 bg-bronze/60" />
                <span>R.S.V.P.</span>
              </p>
              <h2 className="mt-6 font-serif text-[1.625rem] leading-[1.45] font-normal tracking-[-0.02em] md:text-[2.125rem]">
                {rsvpCopy.reserveTitle}
              </h2>
              <p className="mt-4 max-w-[36rem] text-base leading-[1.85] text-ink-2">
                {rsvpCopy.reserveLead} {rsvpCopy.scarcity}
              </p>
            </header>
            <RsvpReserve initial={initial} />
          </div>
        </section>

        {/* 프로그램 */}
        <section className="bg-paper px-4 py-20 sm:px-6 md:py-28">
          <div className="mx-auto max-w-3xl">
            <p className="eyebrow flex items-center gap-4 text-bronze" data-reveal>
              <span aria-hidden className="h-px w-8 bg-bronze/60" />
              <span>Program</span>
            </p>
            <h2 className="mt-6 font-serif text-[1.5rem] leading-[1.45] tracking-[-0.02em] md:text-[1.875rem]" data-reveal>
              이날 다루는 내용
            </h2>
            <ol className="mt-10 border-t border-ink">
              {program.map((p) => (
                <li key={p.title} data-reveal className="grid grid-cols-[4.5rem_1fr] gap-4 border-b border-line py-6 md:grid-cols-[7rem_1fr] md:gap-8">
                  <p className="text-lg leading-none font-semibold text-bronze tabular-nums md:text-xl">{p.time}</p>
                  <div>
                    <h3 className="font-serif text-[1.0625rem] leading-snug md:text-xl">{p.title}</h3>
                    <p className="mt-2 text-sm leading-[1.8] text-ink-2 md:text-base">{p.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-xs text-muted">두 회차 모두 같은 순서로 진행합니다. 시간은 현장 사정에 따라 조금 달라질 수 있습니다.</p>
          </div>
        </section>

        {/* 연사 */}
        <section className="bg-ivory px-4 py-20 sm:px-6 md:py-28">
          <div className="mx-auto grid max-w-3xl items-center gap-10 sm:grid-cols-[13rem_1fr] md:gap-14">
            <div data-reveal className="mx-auto w-48 sm:w-full">
              <Photo name="speaker" alt={`${company.ceo.name} ${company.ceo.title}`} ratio="4/5" sizes="(min-width: 640px) 13rem, 12rem" />
            </div>
            <div data-reveal>
              <p className="eyebrow text-xs text-bronze">Speaker</p>
              <p className="mt-4 font-serif text-2xl">
                {company.ceo.name} <span className="text-base text-ink-2">{company.ceo.title}</span>
              </p>
              <p className="mt-4 leading-[1.9] text-ink-2">
                1995년부터 {years}년 동안 용산·잠실·성수·청담에서 서울 핵심 입지의 거래를 이끌어 왔습니다. 성수 트리마제와 아크로서울포레스트를
                직접 중개했고, 지금은 시행사를 세워 부지 매입과 개발까지 참여하고 있습니다.
              </p>
              <a href="#reserve" data-cta="rsvp-speaker" className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-ink underline underline-offset-4">
                좌석 예약하러 가기
                <Icon name="arrow-right" />
              </a>
            </div>
          </div>
        </section>

        <section className="bg-paper px-4 py-10 sm:px-6">
          <ul className="mx-auto max-w-3xl space-y-1 text-xs leading-relaxed text-muted">
            <li>· {rsvpVenue.note}</li>
            <li>· 회차별 정원({rsvpSessions[0].capacity}명)이 차면 예약이 자동으로 마감됩니다.</li>
            <li>· 세미나는 시장 정보와 물건지 정보를 나누는 자리이며, 어떠한 계약이나 투자도 강요하지 않습니다.</li>
          </ul>
        </section>
      </main>
      <Footer />
      <RevealObserver />
    </>
  );
}
