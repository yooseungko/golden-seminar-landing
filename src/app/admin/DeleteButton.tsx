"use client";

import { removeRegistration } from "./actions";

export function DeleteButton({ id, name }: { id: string; name: string }) {
  return (
    <form
      action={removeRegistration}
      onSubmit={(e) => {
        if (!window.confirm(`${name} 님의 신청을 파기할까요? 되돌릴 수 없습니다.`)) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button type="submit" className="text-xs text-danger underline underline-offset-2">
        파기
      </button>
    </form>
  );
}
