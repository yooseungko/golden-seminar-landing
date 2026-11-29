"use client";

import { useActionState } from "react";
import { login, type LoginState } from "./actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  return (
    <form action={action} className="mx-auto mt-32 max-w-sm space-y-4 rounded-sm border border-line bg-paper p-8">
      <h1 className="font-serif text-2xl font-bold">신청 관리</h1>
      <label className="block text-sm font-medium">
        비밀번호
        <input
          type="password"
          name="password"
          required
          autoFocus
          autoComplete="current-password"
          className="mt-1.5 w-full rounded-sm border border-line bg-paper px-3.5 py-3 focus:border-ink focus:outline-none"
        />
      </label>
      {state.error && (
        <p role="alert" className="text-sm text-danger">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-sm bg-navy px-6 py-3 font-bold text-ivory hover:bg-navy-2 disabled:opacity-60"
      >
        {pending ? "확인 중…" : "로그인"}
      </button>
    </form>
  );
}
