import { company } from "@/content/site";

export function Header({ cta, dark }: { cta: string; dark: boolean }) {
  return (
    <header
      className={`sticky top-0 z-40 border-b px-4 backdrop-blur sm:px-6 ${
        dark ? "border-line-dark bg-navy/90 text-ivory" : "border-line bg-ivory/90 text-ink"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between">
        <a href="#top" className="flex items-baseline gap-2" aria-label={`${company.name} 홈`}>
          <span className="font-serif text-lg font-bold tracking-tight">{company.name}</span>
          <span className={`hidden text-[11px] tracking-[0.18em] uppercase sm:inline ${dark ? "text-ivory/50" : "text-muted"}`}>
            {company.nameEn}
          </span>
        </a>
        <nav className="flex items-center gap-4 text-sm">
          <a href={company.phoneHref} className={`hidden md:inline ${dark ? "text-ivory/80" : "text-ink-2"}`}>
            {company.phone}
          </a>
          <a
            href="#register"
            data-cta="header"
            className={`rounded-sm px-4 py-2 font-medium transition-colors ${
              dark ? "bg-ivory text-navy hover:bg-white" : "bg-navy text-ivory hover:bg-navy-2"
            }`}
          >
            {cta}
          </a>
        </nav>
      </div>
    </header>
  );
}
