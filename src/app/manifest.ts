import type { MetadataRoute } from "next";
import { company, seminar } from "@/content/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${seminar.title} | ${company.name}`,
    short_name: "투자 세미나",
    start_url: "/",
    display: "standalone",
    background_color: "#f7f5f0",
    theme_color: "#0e1b2c",
    lang: "ko",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
