import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "신청 관리",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-ivory text-ink">{children}</div>;
}
