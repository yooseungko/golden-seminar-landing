import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { getSupabaseAdmin } from "./supabase";

export const ADMIN_COOKIE = "admin_session";
const SESSION_SECONDS = 60 * 60 * 12; // 12시간
const MAX_FAILURES = 5;
const FAILURE_WINDOW_MIN = 15;

function secret(): string | null {
  const s = process.env.ADMIN_SESSION_SECRET;
  return s && s.length >= 32 ? s : null;
}

function sign(payload: string, key: string) {
  return createHmac("sha256", key).update(payload).digest("base64url");
}

function safeEqual(a: string, b: string) {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

/** 관리자 설정(비밀번호·세션 키)이 모두 있는지. 없으면 관리자 화면을 닫는다(fail-closed). */
export function adminConfigured() {
  return Boolean(process.env.ADMIN_PASSWORD && secret());
}

export function createSessionValue(): string | null {
  const key = secret();
  if (!key) return null;
  const exp = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
  return `${exp}.${sign(`admin:${exp}`, key)}`;
}

export function verifySessionValue(value: string | undefined): boolean {
  const key = secret();
  if (!key || !value) return false;
  const [expStr, sig] = value.split(".");
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Date.now() / 1000 || !sig) return false;
  return safeEqual(sig, sign(`admin:${exp}`, key));
}

export async function isAdmin(): Promise<boolean> {
  const jar = await cookies();
  return verifySessionValue(jar.get(ADMIN_COOKIE)?.value);
}

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
  path: "/admin",
  maxAge: SESSION_SECONDS,
};

export function checkPassword(input: string): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  // 길이 차이로 새지 않도록 해시끼리 비교
  const h = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(h(input), h(expected));
}

async function ipHash(): Promise<string> {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  return createHash("sha256").update(`${ip}:${secret() ?? ""}`).digest("hex").slice(0, 32);
}

/** 최근 15분 실패가 5번 이상이면 true. DB 를 못 읽으면 막는다(fail-closed). */
export async function loginLocked(): Promise<{ locked: boolean; ip: string }> {
  const ip = await ipHash();
  const db = getSupabaseAdmin();
  if (!db) return { locked: true, ip };
  const since = new Date(Date.now() - FAILURE_WINDOW_MIN * 60_000).toISOString();
  const { count, error } = await db
    .from("admin_login_failures")
    .select("id", { count: "exact", head: true })
    .eq("ip_hash", ip)
    .gte("created_at", since);
  if (error) return { locked: true, ip };
  return { locked: (count ?? 0) >= MAX_FAILURES, ip };
}

export async function recordLoginFailure(ip: string) {
  await getSupabaseAdmin()?.from("admin_login_failures").insert({ ip_hash: ip });
}
