import "server-only";
import { getSupabaseAdmin, REGISTRATIONS_TABLE } from "./supabase";

export type Registration = {
  id: string;
  created_at: string;
  name: string;
  phone: string;
  email: string | null;
  attendees: number;
  interests: string[];
  budget: string | null;
  message: string | null;
  public_seminar_opt_in: boolean;
  privacy_consent_at: string;
  privacy_consent_version: string;
  marketing_consent: boolean;
  variant: "a" | "b";
  placement: string | null;
  utm: Record<string, string>;
  referrer: string | null;
};

export type Filters = {
  q: string;
  variant: "" | "a" | "b";
  from: string; // YYYY-MM-DD (KST)
  to: string;
  marketing: boolean;
  publicSeminar: boolean;
};

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export function parseFilters(sp: Record<string, string | string[] | undefined>): Filters {
  const variant = one(sp.variant);
  const from = one(sp.from);
  const to = one(sp.to);
  return {
    // PostgREST or() 문법을 깨뜨리는 문자는 지운다
    q: one(sp.q).replace(/[,()*%\\:"']/g, " ").trim().slice(0, 50),
    variant: variant === "a" || variant === "b" ? variant : "",
    from: DATE_RE.test(from) ? from : "",
    to: DATE_RE.test(to) ? to : "",
    marketing: one(sp.marketing) === "1",
    publicSeminar: one(sp.public) === "1",
  };
}

export function filtersToQuery(f: Filters, extra: Record<string, string> = {}) {
  const p = new URLSearchParams();
  if (f.q) p.set("q", f.q);
  if (f.variant) p.set("variant", f.variant);
  if (f.from) p.set("from", f.from);
  if (f.to) p.set("to", f.to);
  if (f.marketing) p.set("marketing", "1");
  if (f.publicSeminar) p.set("public", "1");
  for (const [k, v] of Object.entries(extra)) p.set(k, v);
  const s = p.toString();
  return s ? `?${s}` : "";
}

const COLUMNS =
  "id,created_at,name,phone,email,attendees,interests,budget,message,public_seminar_opt_in,privacy_consent_at,privacy_consent_version,marketing_consent,variant,placement,utm,referrer";

export async function listRegistrations(f: Filters, opts: { offset: number; limit: number }) {
  const db = getSupabaseAdmin();
  if (!db) throw new Error("Supabase 가 설정되지 않았습니다.");
  let query = db
    .from(REGISTRATIONS_TABLE)
    .select(COLUMNS, { count: "exact" })
    .order("created_at", { ascending: false })
    .range(opts.offset, opts.offset + opts.limit - 1);
  if (f.variant) query = query.eq("variant", f.variant);
  if (f.from) query = query.gte("created_at", `${f.from}T00:00:00+09:00`);
  if (f.to) query = query.lte("created_at", `${f.to}T23:59:59.999+09:00`);
  if (f.marketing) query = query.eq("marketing_consent", true);
  if (f.publicSeminar) query = query.eq("public_seminar_opt_in", true);
  if (f.q) {
    const digits = f.q.replace(/\D/g, "");
    const ors = [`name.ilike.*${f.q}*`, `email.ilike.*${f.q}*`];
    if (digits.length >= 3) ors.push(`phone_digits.like.*${digits}*`);
    query = query.or(ors.join(","));
  }
  const { data, count, error } = await query;
  if (error) throw new Error(error.message);
  return { rows: (data ?? []) as Registration[], total: count ?? 0 };
}

/** A/B 안별 전체 신청 수(필터 없이). */
export async function variantCounts() {
  const db = getSupabaseAdmin();
  if (!db) return { a: 0, b: 0 };
  const count = async (v: "a" | "b") => {
    const { count } = await db.from(REGISTRATIONS_TABLE).select("id", { count: "exact", head: true }).eq("variant", v);
    return count ?? 0;
  };
  const [a, b] = await Promise.all([count("a"), count("b")]);
  return { a, b };
}

export async function deleteRegistration(id: string) {
  const db = getSupabaseAdmin();
  if (!db) throw new Error("Supabase 가 설정되지 않았습니다.");
  const { error } = await db.from(REGISTRATIONS_TABLE).delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export function formatKst(iso: string) {
  return new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(iso));
}
