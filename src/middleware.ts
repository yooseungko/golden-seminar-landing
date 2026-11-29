import { NextResponse, type NextRequest } from "next/server";

const COOKIE = "ab_variant";
type V = "a" | "b";

/** B안 노출 비율 (0~1). 환경변수 AB_SPLIT_B 로 조정, 기본 0.5 */
const SPLIT_B = Math.min(1, Math.max(0, Number(process.env.AB_SPLIT_B ?? "0.5")));

const isVariant = (v: string | undefined | null): v is V => v === "a" || v === "b";

/**
 * `/` 방문자를 A/B 로 나눈다.
 * - 쿠키(30일)로 같은 방문자에게 같은 안을 보여준다.
 * - `?v=a` / `?v=b` 로 강제 지정 가능(QA·광고 소재별 고정 링크).
 * - URL 은 `/` 그대로 유지(rewrite)하므로 SEO 상 단일 페이지로 인식된다.
 */
export function middleware(req: NextRequest) {
  const forced = req.nextUrl.searchParams.get("v");
  const cookie = req.cookies.get(COOKIE)?.value;
  const variant: V = isVariant(forced)
    ? forced
    : isVariant(cookie)
      ? cookie
      : Math.random() < SPLIT_B
        ? "b"
        : "a";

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
