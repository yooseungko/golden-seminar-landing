import "server-only";
import { getSupabaseAdmin } from "./supabase";
import { rsvpSessions } from "@/content/rsvp";
import type { Availability, SessionAvailability } from "@/lib/rsvp-types";

export const RSVPS_TABLE = "seminar_rsvps";

export type { Availability, SessionAvailability } from "@/lib/rsvp-types";

const isProduction = () => (process.env.VERCEL_ENV ? process.env.VERCEL_ENV === "production" : process.env.NODE_ENV === "production");

/** DB 없이 화면만 볼 수 있는 경우(운영이 아닌 배포·로컬). 운영에서 DB 가 없으면 오류로 본다. */
export function rsvpPreviewMode() {
  return !getSupabaseAdmin() && !isProduction();
}

function previewSessions(): SessionAvailability[] {
  const now = Date.now();
  return rsvpSessions.map((s) => ({
    id: s.id,
    startsAt: s.startsAt,
    label: s.label,
    venue: "",
    capacity: s.capacity,
    taken: 0,
    remaining: s.capacity,
    open: new Date(s.startsAt).getTime() > now,
  }));
}

type AvailabilityRow = {
  id: string;
  starts_at: string;
  label: string;
  venue: string;
  capacity: number;
  taken: number;
  is_open: boolean;
};

/** 회차별 남은 자리. 실패하면 throw(호출하는 쪽이 오류 화면을 보인다). */
export async function getAvailability(): Promise<Availability> {
  const db = getSupabaseAdmin();
  if (!db) {
    if (rsvpPreviewMode()) return { mode: "preview", sessions: previewSessions() };
    throw new Error("Supabase 가 설정되지 않았습니다.");
  }
  const { data, error } = await db.rpc("seminar_session_availability");
  if (error) throw new Error(error.message);
  const rows = (data ?? []) as AvailabilityRow[];
  return {
    mode: "live",
    sessions: rows.map((r) => ({
      id: r.id,
      startsAt: r.starts_at,
      label: r.label,
      venue: r.venue,
      capacity: r.capacity,
      taken: r.taken,
      remaining: Math.max(0, r.capacity - r.taken),
      open: r.is_open && r.capacity - r.taken > 0,
    })),
  };
}

export type ReserveResult = {
  status: "reserved" | "moved" | "updated" | "already" | "full" | "closed" | "unknown_session" | "duplicate";
  session_id?: string;
  from_session_id?: string;
  attendees?: number;
  remaining?: number;
};

export async function reserveSeat(input: {
  sessionId: string;
  name: string;
  phone: string;
  attendees: 1 | 2;
  consentVersion: string;
  utm: Record<string, string>;
  referrer: string | null;
}): Promise<ReserveResult> {
  const db = getSupabaseAdmin();
  if (!db) throw new Error("Supabase 가 설정되지 않았습니다.");
  const { data, error } = await db.rpc("reserve_seminar_seat", {
    p_session_id: input.sessionId,
    p_name: input.name,
    p_phone: input.phone,
    p_attendees: input.attendees,
    p_consent_version: input.consentVersion,
    p_utm: input.utm,
    p_referrer: input.referrer,
  });
  if (error) throw new Error(error.message);
  return data as ReserveResult;
}

export type Rsvp = {
  id: string;
  created_at: string;
  updated_at: string;
  session_id: string;
  name: string;
  phone: string;
  attendees: number;
  registration_id: string | null;
  utm: Record<string, string>;
};

/** 관리자: 전체 예약(회차·예약 순서대로). 정원이 작아 한 번에 읽는다. */
export async function listRsvps(): Promise<Rsvp[]> {
  const db = getSupabaseAdmin();
  if (!db) throw new Error("Supabase 가 설정되지 않았습니다.");
  const { data, error } = await db
    .from(RSVPS_TABLE)
    .select("id,created_at,updated_at,session_id,name,phone,attendees,registration_id,utm")
    .order("session_id", { ascending: true })
    .order("updated_at", { ascending: true })
    .limit(2000);
  if (error) throw new Error(error.message);
  return (data ?? []) as Rsvp[];
}

/** 관리자: 예약 취소(좌석이 다시 열린다). */
export async function deleteRsvp(id: string) {
  const db = getSupabaseAdmin();
  if (!db) throw new Error("Supabase 가 설정되지 않았습니다.");
  const { error } = await db.from(RSVPS_TABLE).delete().eq("id", id);
  if (error) throw new Error(error.message);
}
