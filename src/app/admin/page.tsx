import Link from "next/link";
import { adminConfigured, isAdmin } from "@/lib/server/adminAuth";
import { getSupabaseAdmin } from "@/lib/server/supabase";
import {
  filtersToQuery,
  formatKst,
  listRegistrations,
  parseFilters,
  variantCounts,
} from "@/lib/server/registrations";
import { LoginForm } from "./LoginForm";
import { DeleteButton } from "./DeleteButton";
import { logout } from "./actions";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 50;

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  if (!adminConfigured() || !getSupabaseAdmin()) {
    return (
      <p className="mx-auto mt-32 max-w-sm text-center text-muted">
        관리자 설정(ADMIN_PASSWORD · ADMIN_SESSION_SECRET · SUPABASE_URL · SUPABASE_SECRET_KEY)이 필요합니다.
      </p>
    );
  }
  if (!(await isAdmin())) return <LoginForm />;

  const sp = await searchParams;
  const f = parseFilters(sp);
  const page = Math.max(1, Number(Array.isArray(sp.page) ? sp.page[0] : sp.page) || 1);
  const [{ rows, total }, counts] = await Promise.all([
    listRegistrations(f, { offset: (page - 1) * PAGE_SIZE, limit: PAGE_SIZE }),
    variantCounts(),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const input = "rounded-sm border border-line bg-paper px-3 py-2 text-sm focus:border-ink focus:outline-none";

  return (
    <main className="mx-auto max-w-[1400px] px-4 py-10 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold">세미나 신청</h1>
          <p className="mt-2 text-sm text-muted">
            전체 {counts.a + counts.b}건 · A안 {counts.a} · B안 {counts.b}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/admin/rsvp" className="rounded-sm border border-ink px-4 py-2 text-sm font-bold">
            프라이빗 세미나 예약
          </Link>
          <a
            href={`/admin/export${filtersToQuery(f)}`}
            className="rounded-sm bg-navy px-4 py-2 text-sm font-bold text-ivory hover:bg-navy-2"
          >
            CSV 내려받기
          </a>
          <form action={logout}>
            <button type="submit" className="text-sm text-muted underline underline-offset-2">
              로그아웃
            </button>
          </form>
        </div>
      </header>

      <form method="get" className="mt-8 flex flex-wrap items-end gap-3 rounded-sm border border-line bg-paper p-4">
        <label className="text-xs text-muted">
          검색(이름·전화·이메일)
          <input name="q" defaultValue={f.q} className={`${input} mt-1 block w-56`} />
        </label>
        <label className="text-xs text-muted">
          안
          <select name="variant" defaultValue={f.variant} className={`${input} mt-1 block`}>
            <option value="">전체</option>
            <option value="a">A안</option>
            <option value="b">B안</option>
          </select>
        </label>
        <label className="text-xs text-muted">
          시작일
          <input type="date" name="from" defaultValue={f.from} className={`${input} mt-1 block`} />
        </label>
        <label className="text-xs text-muted">
          종료일
          <input type="date" name="to" defaultValue={f.to} className={`${input} mt-1 block`} />
        </label>
        <label className="flex items-center gap-2 pb-2 text-sm">
          <input type="checkbox" name="marketing" value="1" defaultChecked={f.marketing} className="accent-bronze" />
          마케팅 수신 동의
        </label>
        <label className="flex items-center gap-2 pb-2 text-sm">
          <input type="checkbox" name="public" value="1" defaultChecked={f.publicSeminar} className="accent-bronze" />
          공개 세미나 안내 희망
        </label>
        <button type="submit" className="rounded-sm border border-ink px-4 py-2 text-sm font-medium">
          적용
        </button>
        <Link href="/admin" className="pb-2 text-sm text-muted underline underline-offset-2">
          초기화
        </Link>
      </form>

      <p className="mt-6 text-sm text-muted">조건에 맞는 신청 {total}건</p>

      <div className="mt-3 overflow-x-auto rounded-sm border border-line bg-paper">
        <table className="w-full min-w-[1100px] text-left text-sm">
          <thead className="border-b border-line bg-ivory text-xs text-muted">
            <tr>
              {["신청 시각", "안", "성함", "휴대전화", "이메일", "인원", "관심 분야", "투자 규모", "궁금한 점", "공개 세미나", "마케팅", "유입", ""].map(
                (h) => (
                  <th key={h} className="whitespace-nowrap px-3 py-2.5 font-medium">
                    {h}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={r.id} className="align-top">
                <td className="whitespace-nowrap px-3 py-2.5 tabular-nums">{formatKst(r.created_at)}</td>
                <td className="px-3 py-2.5 uppercase">{r.variant}</td>
                <td className="whitespace-nowrap px-3 py-2.5 font-medium">{r.name}</td>
                <td className="whitespace-nowrap px-3 py-2.5 tabular-nums">
                  <a href={`tel:${r.phone.replace(/-/g, "")}`} className="underline-offset-2 hover:underline">
                    {r.phone}
                  </a>
                </td>
                <td className="px-3 py-2.5">{r.email}</td>
                <td className="px-3 py-2.5 tabular-nums">{r.attendees}</td>
                <td className="px-3 py-2.5 text-xs">{r.interests.join(", ")}</td>
                <td className="whitespace-nowrap px-3 py-2.5 text-xs">{r.budget}</td>
                <td className="max-w-[260px] px-3 py-2.5 text-xs whitespace-pre-wrap">{r.message}</td>
                <td className="px-3 py-2.5">{r.public_seminar_opt_in ? "희망" : ""}</td>
                <td className="px-3 py-2.5">{r.marketing_consent ? "동의" : ""}</td>
                <td className="px-3 py-2.5 text-xs text-muted">
                  {[r.placement, r.utm?.utm_source, r.utm?.utm_campaign].filter(Boolean).join(" · ")}
                </td>
                <td className="px-3 py-2.5">
                  <DeleteButton id={r.id} name={r.name} />
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={13} className="px-3 py-10 text-center text-muted">
                  신청이 없습니다.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <nav className="mt-6 flex items-center justify-center gap-4 text-sm">
          {page > 1 && <Link href={`/admin${filtersToQuery(f, { page: String(page - 1) })}`}>← 이전</Link>}
          <span className="text-muted">
            {page} / {pages}
          </span>
          {page < pages && <Link href={`/admin${filtersToQuery(f, { page: String(page + 1) })}`}>다음 →</Link>}
        </nav>
      )}

      <p className="mt-10 text-xs leading-relaxed text-muted">
        개인정보 — 세미나 종료 후 6개월이 지나면 파기합니다(마케팅 수신 동의자는 철회 시까지). 내려받은 CSV 도 같은 기준으로 지워 주세요.
      </p>
    </main>
  );
}
