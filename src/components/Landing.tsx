import { Fragment } from "react";
import { variants, type ChapterKey, type Variant } from "@/content/variants";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { Footer } from "./Footer";
import { MobileCta } from "./MobileCta";
import { CtaTracker } from "./CtaTracker";
import { RevealObserver } from "./RevealObserver";
import { Beyond, DealHook, Difference, Problem, Districts, Interlude, Origin, Proof, Questions, Register, Seminar } from "./Sections";

export function Landing({ variant }: { variant: Variant }) {
  const config = variants[variant];
  const hasDealHook = config.chapters.includes("deal");

  const render: Record<ChapterKey, (no: number) => React.ReactNode> = {
    problem: (no) => <Problem no={no} />,
    difference: (no) => <Difference no={no} />,
    deal: (no) => <DealHook no={no} />,
    question: (no) => <Questions no={no} />,
    origin: (no) => <Origin no={no} />,
    districts: (no) => <Districts no={no} />,
    proof: (no) => <Proof no={no} showDeals={!hasDealHook} />,
    beyond: (no) => <Beyond no={no} />,
    seminar: (no) => <Seminar no={no} />,
    register: (no) => <Register no={no} config={config} />,
  };

  return (
    <>
      <Header cta={config.hero.primaryCta} chapters={config.chapters} />
      <main data-variant={variant}>
        <Hero config={config} />
        {config.chapters.map((key, i) => (
          <Fragment key={key}>
            {render[key](i + 1)}
            {config.interlude.after === key && <Interlude image={config.interlude.image} line={config.interlude.line} />}
          </Fragment>
        ))}
      </main>
      <Footer />
      <MobileCta label={config.hero.primaryCta} />
      <CtaTracker variant={variant} />
      <RevealObserver />
    </>
  );
}
