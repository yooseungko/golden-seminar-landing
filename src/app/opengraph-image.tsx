import { ImageResponse } from "next/og";
import { company, seminar } from "@/content/site";

export const alt = `${seminar.title} | ${company.name}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const LINE1 = seminar.title;
const LINE2 = "30년 현장의 안목으로 고른 서울의 다음 투자처";
const META = `2026년 12월 · 서울 · 사전 신청제   |   ${company.name}`;

/** Google Fonts 에서 필요한 글자만 서브셋으로 받아온다(빌드 시 1회). 실패하면 영문 폴백. */
async function loadFont(text: string, weight: number) {
  const url = `https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@${weight}&text=${encodeURIComponent(text)}`;
  const css = await (await fetch(url)).text();
  const src = css.match(/src: url\((.+?)\) format\('(opentype|truetype|woff)'\)/)?.[1];
  if (!src) throw new Error("font url not found");
  return (await fetch(src)).arrayBuffer();
}

export default async function OgImage() {
  let fonts: { name: string; data: ArrayBuffer; weight: 700 | 500 }[] = [];
  try {
    const all = LINE1 + LINE2 + META + "GOLDEN REAL ESTATE";
    fonts = [
      { name: "NotoSerifKR", data: await loadFont(all, 700), weight: 700 },
      { name: "NotoSerifKR", data: await loadFont(all, 500), weight: 500 },
    ];
  } catch {
    fonts = [];
  }
  const ko = fonts.length > 0;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0e1b2c",
          color: "#f7f5f0",
          padding: "72px 80px",
          fontFamily: ko ? "NotoSerifKR" : "serif",
        }}
      >
        <div style={{ display: "flex", fontSize: 22, letterSpacing: 6, color: "#c9b48f" }}>GOLDEN REAL ESTATE</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 68, fontWeight: 700, lineHeight: 1.2 }}>
            {ko ? LINE1 : "Seoul Real Estate Investment Seminar 2027"}
          </div>
          <div style={{ marginTop: 24, fontSize: 34, fontWeight: 500, color: "rgba(247,245,240,0.8)" }}>
            {ko ? LINE2 : "Seongsu · Gangnam · Yongsan"}
          </div>
        </div>
        <div
          style={{
            display: "flex",
            borderTop: "1px solid #26364b",
            paddingTop: 28,
            fontSize: 24,
            color: "rgba(247,245,240,0.65)",
          }}
        >
          {ko ? META : "December 2026 · Seoul · Registration required"}
        </div>
      </div>
    ),
    { ...size, fonts },
  );
}
