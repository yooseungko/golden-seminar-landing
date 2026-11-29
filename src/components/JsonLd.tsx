import { SITE_URL, company, seminar } from "@/content/site";

/** Organization(RealEstateAgent) 는 항상, Event 는 일정·장소 확정(seminar.confirmed) 후에만 내보낸다. */
export function JsonLd() {
  const org = {
    "@type": "RealEstateAgent",
    "@id": `${SITE_URL}/#organization`,
    name: company.legalName,
    alternateName: company.nameEn,
    url: company.website,
    telephone: "+82-10-8883-8098",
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
      isAccessibleForFree: false,
      ...(seminar.capacity > 0 ? { maximumAttendeeCapacity: seminar.capacity } : {}),
      location: {
        "@type": "Place",
        name: seminar.venueName,
        address: { "@type": "PostalAddress", streetAddress: seminar.venueAddress, addressCountry: "KR" },
      },
      image: [`${SITE_URL}/opengraph-image`],
      organizer: { "@id": `${SITE_URL}/#organization` },
      performer: { "@type": "Person", name: company.ceo.name },
      offers: {
        "@type": "Offer",
        url: `${SITE_URL}/#register`,
        price: seminar.feeAmount,
        priceCurrency: "KRW",
        availability: "https://schema.org/InStock",
        validFrom: "2026-11-30T00:00:00+09:00",
      },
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
