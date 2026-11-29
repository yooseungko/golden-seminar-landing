import { variants, type SectionKey, type Variant } from "@/content/variants";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { Footer } from "./Footer";
import { MobileCta } from "./MobileCta";
import { CtaTracker } from "./CtaTracker";
import { Deals, Development, Districts, Faq, Info, Insight, Program, Register, Speaker, Stats } from "./Sections";

export function Landing({ variant }: { variant: Variant }) {
  const config = variants[variant];
  const dark = config.hero.theme === "dark";

  const render: Record<SectionKey, () => React.ReactNode> = {
    stats: () => <Stats />,
    insight: () => <Insight />,
    program: () => <Program dark={variant === "b"} />,
    speaker: () => <Speaker />,
    deals: () => <Deals />,
    districts: () => <Districts />,
    development: () => <Development />,
    info: () => <Info />,
    faq: () => <Faq />,
    register: () => <Register config={config} />,
  };

  return (
    <>
      <Header cta={config.hero.primaryCta} dark={dark} />
      <main data-variant={variant}>
        <Hero config={config} />
        {config.sections.map((key) => (
          <div key={key}>{render[key]()}</div>
        ))}
      </main>
      <Footer />
      <MobileCta label={config.hero.primaryCta} />
      <CtaTracker variant={variant} />
    </>
  );
}
