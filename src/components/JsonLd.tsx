import { SITE_URL, company, faqs, seminar } from "@/content/site";

/** 회사 페이스북 페이지(메타 광고와 같은 페이지). 검색엔진이 사이트와 SNS 계정을 같은 회사로 묶는 데 쓴다 */
const SAME_AS = ["https://www.facebook.com/1493391007186225", company.website];

/**
 * Organization(RealEstateAgent)·WebSite·FAQPage 는 항상, Event 는 일정·장소 확정(seminar.confirmed) 후에만 내보낸다.
 * FAQ 는 페이지에 보이는 질문과 같은 글이어야 한다(src/content/site.ts 의 faqs 하나를 함께 쓴다).
 */
export function JsonLd() {
  const org = {
    "@type": "RealEstateAgent",
    "@id": `${SITE_URL}/#organization`,
    name: company.legalName,
    alternateName: company.nameEn,
    url: company.website,
    logo: `${SITE_URL}/icon.svg`,
    image: `${SITE_URL}/opengraph-image.jpg`,
    sameAs: SAME_AS,
    areaServed: company.regions.map((r) => ({ "@type": "Place", name: `서울 ${r}` })),
    founder: { "@type": "Person", name: company.ceo.name, jobTitle: company.ceo.title },
    address: {
      "@type": "PostalAddress",
      streetAddress: "성덕정길 17, 101호",
      addressLocality: "성동구",
      addressRegion: "서울특별시",
      addressCountry: "KR",
    },
  };

  const graph: object[] = [
    org,
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: seminar.title,
      inLanguage: "ko-KR",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "FAQPage",
      "@id": `${SITE_URL}/#faq`,
      inLanguage: "ko-KR",
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ];

  if (seminar.confirmed) {
    graph.push({
      "@type": "Event",
      "@id": `${SITE_URL}/#event`,
      name: seminar.title,
      description: seminar.subtitle,
      startDate: seminar.startDate,
      endDate: seminar.endDate,
      eventStatus: "https://schema.org/EventScheduled",
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      inLanguage: "ko-KR",
      ...(seminar.capacity > 0 ? { maximumAttendeeCapacity: seminar.capacity } : {}),
      location: {
        "@type": "Place",
        name: seminar.venueName,
        address: { "@type": "PostalAddress", streetAddress: seminar.venueAddress, addressCountry: "KR" },
      },
      image: [`${SITE_URL}/opengraph-image.jpg`],
      organizer: { "@id": `${SITE_URL}/#organization` },
      performer: { "@type": "Person", name: company.ceo.name },
      // 12월 7일까지 좌석 등록 = 무료, 12월 8일부터 = 1인 30만 원(seminar.fee 와 같게 둔다)
      offers: [
        {
          "@type": "Offer",
          name: "사전 좌석 등록(무료)",
          url: `${SITE_URL}/#register`,
          price: 0,
          priceCurrency: "KRW",
          availability: "https://schema.org/InStock",
          validFrom: "2026-11-30T00:00:00+09:00",
          validThrough: seminar.freeUntil,
        },
        {
          "@type": "Offer",
          name: "일반 참가",
          url: `${SITE_URL}/#register`,
          price: seminar.feeAmount,
          priceCurrency: "KRW",
          availability: "https://schema.org/InStock",
          validFrom: seminar.paidFrom,
        },
      ],
    });
  }

  const data = { "@context": "https://schema.org", "@graph": graph };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
