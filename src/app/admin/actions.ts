"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  ADMIN_COOKIE,
  adminConfigured,
  checkPassword,
  createSessionValue,
  isAdmin,
  loginLocked,
  recordLoginFailure,
  sessionCookieOptions,
} from "@/lib/server/adminAuth";
import { deleteRegistration } from "@/lib/server/registrations";
import { deleteRsvp } from "@/lib/server/rsvp";

export type LoginState = { error?: string };

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  if (!adminConfigured()) return { error: "관리자 설정이 없습니다." };
  const { locked, ip } = await loginLocked();
  if (locked) return { error: "잠시 후 다시 시도해 주세요." };
  const password = String(formData.get("password") ?? "");
  if (!checkPassword(password)) {
    await recordLoginFailure(ip);
    return { error: "비밀번호가 맞지 않습니다." };
  }
  const value = createSessionValue();
  if (!value) return { error: "관리자 설정이 없습니다." };
  (await cookies()).set(ADMIN_COOKIE, value, sessionCookieOptions);
  redirect("/admin");
}

export async function logout() {
  (await cookies()).delete({ name: ADMIN_COOKIE, path: "/admin" });
  redirect("/admin");
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** 정보주체 삭제 요청·보유 기간 만료 시 한 건 파기. */
export async function removeRegistration(formData: FormData) {
  if (!(await isAdmin())) redirect("/admin");
  const id = String(formData.get("id") ?? "");
  if (!UUID_RE.test(id)) return;
  await deleteRegistration(id);
  revalidatePath("/admin");
}

/** 프라이빗 세미나 좌석 예약 취소(좌석이 다시 열린다). */
export async function cancelRsvp(formData: FormData) {
  if (!(await isAdmin())) redirect("/admin/rsvp");
  const id = String(formData.get("id") ?? "");
  if (!UUID_RE.test(id)) return;
  await deleteRsvp(id);
  revalidatePath("/admin/rsvp");
}
