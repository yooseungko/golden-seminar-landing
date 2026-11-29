import { company, disclaimer } from "@/content/site";

export function Footer() {
  return (
    <footer className="bg-navy px-4 pt-16 pb-28 text-ivory/70 sm:px-6 md:pb-16">
      <div className="mx-auto max-w-6xl">
        <div className="rounded-sm border border-line-dark p-6 text-xs leading-relaxed">
          <p className="mb-2 font-medium text-ivory/90">투자 유의사항</p>
          <ul className="list-disc space-y-1 pl-4">
            {disclaimer.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </div>

        <div className="mt-10 grid gap-8 text-xs md:grid-cols-2">
          <div>
            <p className="font-serif text-lg font-bold text-ivory">{company.legalName}</p>
            <p className="mt-2">
              총괄대표 {company.ceo.name} · 문의{" "}
              <a href={company.phoneHref} className="underline underline-offset-2">
                {company.phone}
              </a>{" "}
              ·{" "}
              <a href={company.website} rel="noopener" className="underline underline-offset-2">
                hgoldrealestate.com
              </a>
            </p>
          </div>
          <ul className="space-y-2">
            {company.offices.map((o) => (
              <li key={o.regNo}>
                <span className="text-ivory/90">{o.name}</span> · 대표 {o.ceo} · 등록번호 {o.regNo}
                <br />
                {o.address}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-10 flex flex-wrap gap-4 border-t border-line-dark pt-6 text-xs">
          <a href="/privacy" className="underline underline-offset-2">
            개인정보처리방침
          </a>
          <span>© 2026 {company.nameEn}. All rights reserved.</span>
        </div>
      </div>
    </footer>
  );
}
