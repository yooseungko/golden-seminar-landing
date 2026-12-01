import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { SITE_URL, company, seminar } from "@/content/site";
import { JsonLd } from "@/components/JsonLd";
import { MetaPixel } from "@/components/MetaPixel";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";

/**
 * 영문 디스플레이(Cormorant Garamond)·한글 제목 명조(Noto Serif KR)는 자체 호스팅(@fontsource)한다.
 * next/font/google 은 빌드 때 Google Fonts 에서 받아 오는데, 2026-11-30 Google 응답 형식이 바뀌어 Vercel 빌드가 실패했다.
 * 글꼴 변수(--font-cormorant, --font-noto-serif)는 globals.css 에 있다. 본문은 Pretendard.
 */
import "@fontsource/cormorant-garamond/300.css";
import "@fontsource/cormorant-garamond/300-italic.css";
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/400-italic.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/500-italic.css";
import "@fontsource/noto-serif-kr/300.css";
import "@fontsource/noto-serif-kr/400.css";
import "@fontsource/noto-serif-kr/500.css";

/**
 * 검색 결과 제목은 모바일에서 한글 30자 안팎에서 잘린다. 사람들이 검색하는 말("VIP 부동산 세미나")을 앞에 둔다.
 * 설명은 앞 80자(네이버 노출 길이)에 무엇·언제·얼마를 넣는다.
 */
const title = `VIP를 위한 부동산 세미나 | ${seminar.title} · ${company.name}`;
const description =
  "VIP를 위한 부동산 세미나. 12월 7일까지 좌석 등록 시 무료. 30년 경력 황유정 대표가 성수·강남·용산 실거래 사례와 상급지 저평가 물건, 시행 투자의 구조와 위험을 설명합니다. 2026년 12월 서울, 사전 신청제.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: `%s | ${company.name}` },
  description,
  applicationName: company.name,
  keywords: [
    "VIP 부동산 세미나",
    "부동산 투자 세미나",
    "서울 부동산 세미나",
    "부동산 세미나 2026",
    "성수 부동산",
    "강남 부동산",
    "용산 부동산",
    "트리마제",
    "아크로서울포레스트",
    "시행 투자",
    "부동산 투자 물건",
    "저평가 아파트",
    "무료 부동산 세미나",
    company.name,
  ],
  authors: [{ name: company.name, url: company.website }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: "/",
    siteName: company.name,
    title,
    description,
  },
  twitter: { card: "summary_large_image", title, description },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  formatDetection: { telephone: false, email: false, address: false },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
    other: process.env.NEXT_PUBLIC_NAVER_SITE_VERIFICATION
      ? { "naver-site-verification": process.env.NEXT_PUBLIC_NAVER_SITE_VERIFICATION }
      : undefined,
  },
};

export const viewport: Viewport = {
  themeColor: "#16191e",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        {/* JS 가 있을 때만 스크롤 등장 연출을 켠다(없으면 내용이 그대로 보인다) */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body className="antialiased">
        <JsonLd />
        {children}
        <Analytics />
        <SpeedInsights />
        <MetaPixel />
      </body>
    </html>
  );
}
