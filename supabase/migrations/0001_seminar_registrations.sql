-- 세미나 신청 저장 표.
-- 공개(anon·authenticated) 키로는 읽기·쓰기 모두 막고, 서버(/api/register, /admin)만 secret(service role) 키로 다룬다.
-- RLS 를 켜고 정책을 두지 않는다 = PostgREST 로는 service role 외 접근 불가.

create table if not exists public.seminar_registrations (
  id                    uuid primary key default gen_random_uuid(),
  created_at            timestamptz not null default now(),
  name                  text not null check (char_length(name) between 1 and 30),
  phone                 text not null check (phone ~ '^01[016789]-[0-9]{3,4}-[0-9]{4}$'),
  -- 숫자만(관리자 검색용)
  phone_digits          text generated always as (regexp_replace(phone, '[^0-9]', '', 'g')) stored,
  email                 text check (email is null or char_length(email) <= 100),
  attendees             smallint not null default 1 check (attendees in (1, 2)),
  interests             text[] not null default '{}',
  budget                text,
  message               text check (message is null or char_length(message) <= 500),
  -- 일반 지역 공개 세미나 안내 희망(관심 분야 체크박스에서 파생)
  public_seminar_opt_in boolean not null default false,
  -- 동의 기록: 필수 동의 시각과 그때 보여 준 문구 버전, 선택(마케팅) 동의 여부
  privacy_consent_at    timestamptz not null,
  privacy_consent_version text not null,
  marketing_consent     boolean not null default false,
  -- A/B·유입
  variant               text not null check (variant in ('a', 'b')),
  placement             text,
  utm                   jsonb not null default '{}'::jsonb,
  referrer              text
);

create index if not exists seminar_registrations_created_at_idx on public.seminar_registrations (created_at desc);
create index if not exists seminar_registrations_variant_idx on public.seminar_registrations (variant);

alter table public.seminar_registrations enable row level security;
revoke all on table public.seminar_registrations from anon, authenticated;

comment on table public.seminar_registrations is
  '세미나 신청. 개인정보 — 세미나 종료 후 6개월 내 파기(마케팅 동의자는 철회 시까지). 서버 secret 키로만 접근.';

-- 관리자 로그인 실패 기록(무차별 대입 제한용). IP 는 해시로만 남긴다.
create table if not exists public.admin_login_failures (
  id         bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  ip_hash    text not null
);
create index if not exists admin_login_failures_ip_time_idx on public.admin_login_failures (ip_hash, created_at desc);
alter table public.admin_login_failures enable row level security;
revoke all on table public.admin_login_failures from anon, authenticated;
