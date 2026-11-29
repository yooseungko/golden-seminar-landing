import { NextResponse, type NextRequest } from "next/server";
import { isAdmin } from "@/lib/server/adminAuth";
import { formatKst, listRegistrations, parseFilters } from "@/lib/server/registrations";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_ROWS = 10000;

/** 엑셀이 수식으로 해석하지 않도록 = + - @ 로 시작하는 값 앞에 ' 를 붙이고 CSV 로 감싼다. */
function cell(v: unknown): string {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET(req: NextRequest) {
  if (!(await isAdmin())) return new NextResponse("Unauthorized", { status: 401 });

  const f = parseFilters(Object.fromEntries(req.nextUrl.searchParams));
  const rows = [];
  for (let offset = 0; offset < MAX_ROWS; offset += 1000) {
    const { rows: chunk } = await listRegistrations(f, { offset, limit: 1000 });
    rows.push(...chunk);
    if (chunk.length < 1000) break;
  }

  const header = [
    "신청 시각(KST)", "안", "성함", "휴대전화", "이메일", "참석 인원", "관심 분야", "투자 규모", "궁금한 점",
    "공개 세미나 안내 희망", "마케팅 수신 동의", "필수 동의 시각(KST)", "동의 문구 버전", "신청 위치",
    "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "참조 페이지",
  ];
  const lines = rows.map((r) =>
    [
      formatKst(r.created_at), r.variant.toUpperCase(), r.name, r.phone, r.email, r.attendees, r.interests.join(", "),
      r.budget, r.message, r.public_seminar_opt_in ? "Y" : "N", r.marketing_consent ? "Y" : "N",
      formatKst(r.privacy_consent_at), r.privacy_consent_version, r.placement,
      r.utm?.utm_source, r.utm?.utm_medium, r.utm?.utm_campaign, r.utm?.utm_content, r.utm?.utm_term, r.referrer,
    ]
      .map(cell)
      .join(","),
  );
  const csv = "﻿" + [header.map(cell).join(","), ...lines].join("\r\n");
  const stamp = new Date().toISOString().slice(0, 10);

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="seminar-registrations-${stamp}.csv"`,
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
