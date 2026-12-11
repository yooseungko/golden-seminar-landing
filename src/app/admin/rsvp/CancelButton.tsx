"use client";

import { cancelRsvp } from "../actions";

export function CancelButton({ id, name, label }: { id: string; name: string; label: string }) {
  return (
    <form
      action={cancelRsvp}
      onSubmit={(e) => {
        if (!window.confirm(`${name} 님의 ${label} 예약을 취소할까요? 좌석이 다시 열립니다.`)) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button type="submit" className="text-xs text-danger underline underline-offset-2">
        예약 취소
      </button>
    </form>
  );
}
