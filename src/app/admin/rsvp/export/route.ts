import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/server/adminAuth";
import { formatKst } from "@/lib/server/registrations";
import { listRsvps } from "@/lib/server/rsvp";
import { rsvpSessions } from "@/content/rsvp";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function cell(v: unknown): string {
  let s = v == null ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET() {
  if (!(await isAdmin())) return new NextResponse("Unauthorized", { status: 401 });
  const rows = await listRsvps();
  const label = (id: string) => rsvpSessions.find((s) => s.id === id)?.label ?? id;
  const header = ["회차", "예약 시각(KST)", "성함", "휴대전화", "인원", "신청 명단"];
  const lines = rows.map((r) =>
    [label(r.session_id), formatKst(r.updated_at), r.name, r.phone, r.attendees, r.registration_id ? "등록 고객" : "명단에 없음"]
      .map(cell)
      .join(","),
  );
  const csv = "﻿" + [header.map(cell).join(","), ...lines].join("\r\n");
  const stamp = new Date().toISOString().slice(0, 10);
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="private-seminar-rsvps-${stamp}.csv"`,
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
