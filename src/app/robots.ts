import type { MetadataRoute } from "next";
import { SITE_URL } from "@/content/site";

export default function robots(): MetadataRoute.Robots {
  const isProd = process.env.VERCEL_ENV ? process.env.VERCEL_ENV === "production" : true;
  if (!isProd) return { rules: { userAgent: "*", disallow: "/" } }; // 프리뷰 배포는 색인 차단
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/a", "/b", "/admin"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
