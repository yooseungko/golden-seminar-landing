import type { ReactNode } from "react";

export function Section({
  id,
  eyebrow,
  title,
  lead,
  children,
  tone = "ivory",
}: {
  id?: string;
  eyebrow?: string;
  title?: ReactNode;
  lead?: ReactNode;
  children: ReactNode;
  tone?: "ivory" | "paper" | "navy";
}) {
  const bg =
    tone === "navy" ? "bg-navy text-ivory" : tone === "paper" ? "bg-paper" : "bg-ivory";
  const leadColor = tone === "navy" ? "text-ivory/70" : "text-ink-2";
  return (
    <section id={id} className={`${bg} scroll-mt-16 px-4 py-20 sm:px-6 md:py-28`}>
      <div className="mx-auto max-w-6xl">
        {(eyebrow || title) && (
          <header className="mb-12 max-w-3xl md:mb-16">
            {eyebrow && (
              <p className={`mb-4 text-xs font-medium tracking-[0.2em] uppercase ${tone === "navy" ? "text-bronze-soft" : "text-bronze"}`}>
                {eyebrow}
              </p>
            )}
            {title && (
              <h2 className="font-serif text-3xl leading-tight font-bold tracking-tight md:text-[2.5rem]">
                {title}
              </h2>
            )}
            {lead && <p className={`mt-5 text-base leading-relaxed md:text-lg ${leadColor}`}>{lead}</p>}
          </header>
        )}
        {children}
      </div>
    </section>
  );
}
