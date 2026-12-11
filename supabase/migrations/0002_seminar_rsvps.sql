-- VIP 프라이빗 세미나 좌석 예약(/rsvp).
-- 회차(seminar_sessions)마다 정원이 있고, 예약(seminar_rsvps)은 한 번호당 한 회차만 잡는다.
-- 동시에 신청이 몰려도 정원을 넘지 않도록 예약은 reserve_seminar_seat() 한 곳에서만 넣는다:
-- 고른 회차 행을 FOR UPDATE 로 잠근 뒤 남은 자리를 세고 넣으므로, 같은 회차 신청은 한 건씩 차례로 처리된다.
-- 공개(anon·authenticated) 키로는 표도 함수도 쓰지 못한다. 서버가 secret(service role) 키로만 부른다.

create table if not exists public.seminar_sessions (
  id         text primary key,          -- 예: '2026-12-19'
  starts_at  timestamptz not null,
  label      text not null,
  venue      text not null,
  capacity   smallint not null check (capacity between 0 and 500),
  is_open    boolean not null default true  -- false 면 예약을 받지 않는다(수동 마감)
);

insert into public.seminar_sessions (id, starts_at, label, venue, capacity) values
  ('2026-12-19', '2026-12-19 14:00:00+09', '12월 19일(토) 오후 2시', '성수동 사무실 2층', 15),
  ('2026-12-26', '2026-12-26 14:00:00+09', '12월 26일(토) 오후 2시', '성수동 사무실 2층', 15)
on conflict (id) do nothing;

create table if not exists public.seminar_rsvps (
  id                      uuid primary key default gen_random_uuid(),
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now(),
  session_id              text not null references public.seminar_sessions (id),
  name                    text not null check (char_length(name) between 1 and 30),
  phone                   text not null check (phone ~ '^01[016789]-[0-9]{3,4}-[0-9]{4}$'),
  phone_digits            text generated always as (regexp_replace(phone, '[^0-9]', '', 'g')) stored,
  attendees               smallint not null default 1 check (attendees in (1, 2)),
  -- 같은 번호로 /admin 에 등록된 신청(있으면). 신청이 파기되면 비운다.
  registration_id         uuid references public.seminar_registrations (id) on delete set null,
  privacy_consent_at      timestamptz not null,
  privacy_consent_version text not null,
  utm                     jsonb not null default '{}'::jsonb,
  referrer                text
);

-- 한 번호 = 한 예약(다른 회차를 고르면 옮긴다)
create unique index if not exists seminar_rsvps_phone_uidx on public.seminar_rsvps (phone_digits);
create index if not exists seminar_rsvps_session_idx on public.seminar_rsvps (session_id, created_at);

alter table public.seminar_sessions enable row level security;
alter table public.seminar_rsvps enable row level security;
revoke all on table public.seminar_sessions from anon, authenticated;
revoke all on table public.seminar_rsvps from anon, authenticated;

comment on table public.seminar_rsvps is
  '프라이빗 세미나 좌석 예약. 개인정보 — 세미나 종료 후 6개월 내 파기. 서버 secret 키로만 접근. 넣기는 reserve_seminar_seat() 로만.';

/**
 * 좌석 예약. 결과 status:
 *   reserved  새로 예약함
 *   moved     같은 번호의 예약을 다른 회차로 옮김(from_session_id)
 *   updated   같은 회차에서 인원·성함만 바꿈
 *   already   같은 회차·같은 인원으로 이미 예약돼 있음
 *   full      남은 자리가 모자람(remaining 에 남은 수)
 *   closed    마감(수동 마감 또는 시작 시각이 지남)
 *   unknown_session / duplicate(같은 번호가 동시에 들어와 한쪽이 밀림 — 다시 시도)
 */
create or replace function public.reserve_seminar_seat(
  p_session_id      text,
  p_name            text,
  p_phone           text,
  p_attendees       int,
  p_consent_version text,
  p_utm             jsonb default '{}'::jsonb,
  p_referrer        text default null
) returns jsonb
language plpgsql
set search_path = public, pg_temp
as $$
declare
  s        public.seminar_sessions%rowtype;
  existing public.seminar_rsvps%rowtype;
  digits   text := regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g');
  taken    int;
  reg_id   uuid;
  status   text;
  from_id  text;
begin
  if p_attendees is null or p_attendees not in (1, 2) then
    raise exception 'attendees must be 1 or 2' using errcode = '22023';
  end if;

  -- 이 회차 예약을 한 줄로 세운다
  select * into s from public.seminar_sessions where id = p_session_id for update;
  if not found then
    return jsonb_build_object('status', 'unknown_session');
  end if;
  if not s.is_open or s.starts_at <= now() then
    return jsonb_build_object('status', 'closed', 'session_id', s.id, 'remaining', 0);
  end if;

  select * into existing from public.seminar_rsvps where phone_digits = digits for update;

  if found and existing.session_id = s.id and existing.attendees = p_attendees then
    select coalesce(sum(attendees), 0) into taken from public.seminar_rsvps where session_id = s.id;
    return jsonb_build_object('status', 'already', 'session_id', s.id, 'attendees', existing.attendees,
                              'remaining', greatest(s.capacity - taken, 0));
  end if;

  -- 이 번호의 기존 좌석은 빼고 센다(같은 회차에서 인원을 바꾸는 경우)
  select coalesce(sum(attendees), 0) into taken
    from public.seminar_rsvps
   where session_id = s.id and (existing.id is null or id <> existing.id);

  if taken + p_attendees > s.capacity then
    return jsonb_build_object('status', 'full', 'session_id', s.id, 'remaining', greatest(s.capacity - taken, 0));
  end if;

  select r.id into reg_id
    from public.seminar_registrations r
   where r.phone_digits = digits
   order by r.created_at desc
   limit 1;

  begin
    if existing.id is null then
      insert into public.seminar_rsvps
        (session_id, name, phone, attendees, registration_id, privacy_consent_at, privacy_consent_version, utm, referrer)
      values
        (s.id, p_name, p_phone, p_attendees, reg_id, now(), p_consent_version, coalesce(p_utm, '{}'::jsonb), p_referrer);
      status := 'reserved';
    else
      status := case when existing.session_id = s.id then 'updated' else 'moved' end;
      from_id := existing.session_id;
      update public.seminar_rsvps
         set session_id = s.id,
             name = p_name,
             phone = p_phone,
             attendees = p_attendees,
             registration_id = coalesce(reg_id, existing.registration_id),
             privacy_consent_at = now(),
             privacy_consent_version = p_consent_version,
             updated_at = now()
       where id = existing.id;
    end if;
  exception when unique_violation then
    return jsonb_build_object('status', 'duplicate', 'session_id', s.id);
  end;

  return jsonb_strip_nulls(jsonb_build_object(
    'status', status,
    'session_id', s.id,
    'from_session_id', case when status = 'moved' then from_id end,
    'attendees', p_attendees,
    'remaining', s.capacity - taken - p_attendees
  ));
end;
$$;

-- 회차별 남은 자리(페이지·관리자 화면용)
create or replace function public.seminar_session_availability()
returns table (id text, starts_at timestamptz, label text, venue text, capacity int, taken int, is_open boolean)
language sql
stable
set search_path = public, pg_temp
as $$
  select s.id, s.starts_at, s.label, s.venue, s.capacity::int,
         coalesce(sum(r.attendees), 0)::int as taken,
         (s.is_open and s.starts_at > now()) as is_open
    from public.seminar_sessions s
    left join public.seminar_rsvps r on r.session_id = s.id
   group by s.id
   order by s.starts_at;
$$;

revoke all on function public.reserve_seminar_seat(text, text, text, int, text, jsonb, text) from public, anon, authenticated;
revoke all on function public.seminar_session_availability() from public, anon, authenticated;
grant execute on function public.reserve_seminar_seat(text, text, text, int, text, jsonb, text) to service_role;
grant execute on function public.seminar_session_availability() to service_role;
