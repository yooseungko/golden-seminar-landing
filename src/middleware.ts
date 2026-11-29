import { NextResponse, type NextRequest } from "next/server";

const COOKIE = "ab_variant";
type V = "a" | "b";

/** 기본 랜딩. A/B 나누기는 멈췄고, A안은 `?v=a` 로만 본다 */
const DEFAULT: V = "b";

const isVariant = (v: string | undefined | null): v is V => v === "a" || v === "b";

/**
 * `/` 방문자에게 기본 랜딩(B안)을 보여준다.
 * - `?v=a` / `?v=b` 로 강제 지정 가능(QA·광고 소재별 고정 링크).
 * - 쿠키는 이번 방문의 안을 기록해 이벤트 추적(`src/lib/track.ts`)이 읽는다.
 * - URL 은 `/` 그대로 유지(rewrite)하므로 SEO 상 단일 페이지로 인식된다.
 */
export function middleware(req: NextRequest) {
  const forced = req.nextUrl.searchParams.get("v");
  const cookie = req.cookies.get(COOKIE)?.value;
  const variant: V = isVariant(forced) ? forced : DEFAULT;

  const url = req.nextUrl.clone();
  url.pathname = `/${variant}`;
  const res = NextResponse.rewrite(url);
  if (cookie !== variant) {
    res.cookies.set(COOKIE, variant, { path: "/", maxAge: 60 * 60 * 24 * 30, sameSite: "lax" });
  }
  res.headers.set("x-ab-variant", variant);
  return res;
}

export const config = { matcher: ["/"] };
