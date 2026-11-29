import type { Metadata } from "next";
import { Landing } from "@/components/Landing";

// 미리보기용 직접 URL. 검색엔진에는 canonical(/) 만 노출된다.
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function VariantB() {
  return <Landing variant="b" />;
}
