import Link from "next/link";
import { adminConfigured, isAdmin } from "@/lib/server/adminAuth";
import { getSupabaseAdmin } from "@/lib/server/supabase";
import { formatKst } from "@/lib/server/registrations";
import { getAvailability, listRsvps } from "@/lib/server/rsvp";
import { LoginForm } from "../LoginForm";
import { logout } from "../actions";
import { CancelButton } from "./CancelButton";

export const dynamic = "force-dynamic";

export default async function AdminRsvpPage() {
  if (!adminConfigured() || !getSupabaseAdmin()) {
    return (
      <p className="mx-auto mt-32 max-w-sm text-center text-muted">
        관리자 설정(ADMIN_PASSWORD · ADMIN_SESSION_SECRET · SUPABASE_URL · SUPABASE_SECRET_KEY)이 필요합니다.
      </p>
    );
  }
  if (!(await isAdmin())) return <LoginForm />;

  const [{ sessions }, rows] = await Promise.all([getAvailability(), listRsvps()]);

  return (
    <main className="mx-auto max-w-[1100px] px-4 py-10 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted">
            <Link href="/admin" className="underline underline-offset-2">
              세미나 신청
            </Link>{" "}
            · 프라이빗 세미나 예약
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold">프라이빗 세미나 좌석 예약</h1>
          <p className="mt-2 text-sm text-muted">
            초대장 주소 <a href="/rsvp" target="_blank" className="underline underline-offset-2">/rsvp</a> · 예약 순서대로
          </p>
        </div>
        <div className="flex items-center gap-3">
          <a href="/admin/rsvp/export" className="rounded-sm bg-navy px-4 py-2 text-sm font-bold text-ivory hover:bg-navy-2">
            CSV 내려받기
          </a>
          <form action={logout}>
            <button type="submit" className="text-sm text-muted underline underline-offset-2">
              로그아웃
            </button>
          </form>
        </div>
      </header>

      {sessions.map((s) => {
        const list = rows.filter((r) => r.session_id === s.id);
        return (
          <section key={s.id} className="mt-10">
            <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-ink pb-3">
              <h2 className="font-serif text-xl font-bold">
                {s.label} <span className="text-sm font-normal text-muted">{s.venue}</span>
              </h2>
              <p className="text-sm tabular-nums">
                <strong>{s.taken}</strong> / {s.capacity}명 · 남은 자리 <strong>{s.remaining}</strong>
                {!s.open && <span className="ml-2 rounded-full bg-ink px-2 py-0.5 text-xs text-ivory">마감</span>}
              </p>
            </div>
            <div className="mt-3 overflow-x-auto rounded-sm border border-line bg-paper">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="border-b border-line bg-ivory text-xs text-muted">
                  <tr>
                    {["#", "예약 시각", "성함", "휴대전화", "인원", "신청 명단", ""].map((h) => (
                      <th key={h} className="whitespace-nowrap px-3 py-2.5 font-medium">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {list.map((r, i) => (
                    <tr key={r.id}>
                      <td className="px-3 py-2.5 text-muted tabular-nums">{i + 1}</td>
                      <td className="whitespace-nowrap px-3 py-2.5 tabular-nums">{formatKst(r.updated_at)}</td>
                      <td className="whitespace-nowrap px-3 py-2.5 font-medium">{r.name}</td>
                      <td className="whitespace-nowrap px-3 py-2.5 tabular-nums">
                        <a href={`tel:${r.phone.replace(/-/g, "")}`} className="underline-offset-2 hover:underline">
                          {r.phone}
                        </a>
                      </td>
                      <td className="px-3 py-2.5 tabular-nums">{r.attendees}명</td>
                      <td className="px-3 py-2.5 text-xs">
                        {r.registration_id ? "등록 고객" : <span className="text-bronze">명단에 없는 번호</span>}
                      </td>
                      <td className="px-3 py-2.5">
                        <CancelButton id={r.id} name={r.name} label={s.label} />
                      </td>
                    </tr>
                  ))}
                  {list.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-3 py-8 text-center text-muted">
                        아직 예약이 없습니다.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        );
      })}

      <p className="mt-10 text-xs leading-relaxed text-muted">
        같은 번호로 다시 예약하면 날짜·인원이 바뀌고 예약 시각도 그때로 바뀝니다. 「명단에 없는 번호」는 세미나 신청 때와 다른 번호이거나 초대장을 전달받은 분일 수 있습니다.
        개인정보 — 세미나 종료 후 6개월이 지나면 파기합니다.
      </p>
    </main>
  );
}
