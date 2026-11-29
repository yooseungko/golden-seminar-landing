import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

/**
 * 서버 전용 Supabase 클라이언트(secret / service role 키).
 * 표는 RLS 가 켜져 있고 공개 키 권한이 없으므로, 브라우저에서는 절대 부르지 않는다.
 * 환경변수가 없으면 null — 호출하는 쪽이 처리한다.
 */
export function getSupabaseAdmin(): SupabaseClient | null {
  if (client) return client;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}

export const REGISTRATIONS_TABLE = "seminar_registrations";
