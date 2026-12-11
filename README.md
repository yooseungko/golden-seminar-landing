# 서울 핵심 입지 투자 세미나 2027 — 랜딩 (A/B)

황금부동산중개법인 투자 세미나 신청 랜딩 페이지. Next.js 15 App Router · Tailwind CSS v4 · Vercel.

## 실행

```bash
npm install
cp .env.example .env.local   # 값 채우기
npm run dev                  # http://localhost:3000
```

## A/B 테스트 구조

| 경로 | 설명 |
| --- | --- |
| `/` | `src/middleware.ts` 가 기본 랜딩 B안(`/b`)으로 rewrite (URL 은 `/` 유지). A/B 나누기는 멈췄고 A안은 `?v=a` |
| `/?v=a`, `/?v=b` | 특정 안 강제 노출 (QA, 광고 소재별 고정 링크) |
| `/a`, `/b` | 미리보기용 직접 경로 (canonical = `/`, robots.txt 에서 차단) |

- 안별 카피·장(章) 순서·장 사이 전면 이미지: `src/content/variants.ts`
  - A = 실적 이야기로 시작(290억 계약 테이블 → 30년 → 세 권역 → 실적 → 시행 → 세미나 → 신청)
  - B = 투자자의 질문으로 시작, 첫 화면 신청 폼(세 가지 질문 → 세미나 → 30년 → 세 권역 → 실적 → 시행 → 신청)

## 디자인 체계

- 서체: 영문 디스플레이 Cormorant Garamond(300·400·500, 이탤릭), 한글 제목 Noto Serif KR(300·400·500), 본문 Pretendard Variable(npm `pretendard`, 유니코드 범위별 분할로 자체 호스팅)
- 장 머리: `Chapter 0N` → 큰 영문 키워드 → 한글 제목 → 리드 (`src/components/Section.tsx` 의 `Chapter`)
- 첫 화면: 전면 사진 + 영문 두 줄 + 한글 두 줄, 바로 아래 숫자 띠 6칸
- 움직임: `[data-reveal]` 요소가 화면에 들어오면 떠오른다(`RevealObserver`). JS 없음·동작 줄이기 설정이면 그대로 보인다
- 측정 이벤트 (Vercel Analytics + GA4/GTM/Meta Pixel 이 있으면 함께): `landing_view`, `cta_click`, `register_form_start`, `seminar_register` — 모두 `variant` 속성 포함
- 신청 데이터에도 `variant`, `placement`, UTM 이 함께 저장됨

## 콘텐츠 수정

- 세미나 일시·장소·정원: `src/content/site.ts` 의 `seminar` 블록. 확정 후 `confirmed: true` 로 바꾸면 TBD 표시가 사라지고 Event 구조화 데이터(JSON-LD)가 출력됨
- 유명인 고객 실명: `SHOW_CLIENT_NAMES` (기본 `false`). 당사자 동의·법률 검토 후에만 켤 것

## 신청 접수 · 관리자

`POST /api/register` → 서버 검증 → Supabase `seminar_registrations` 저장 (+ `REGISTRATION_WEBHOOK_URL` 이 있으면 알림 전달, 실패해도 접수는 성공).

- 스키마: `supabase/migrations/0001_seminar_registrations.sql`. RLS 를 켜고 정책을 두지 않으며 anon·authenticated 권한을 뺐다 → 브라우저(공개 키)로는 읽기·쓰기 불가, 서버가 `SUPABASE_SECRET_KEY` 로만 다룬다
- 저장 항목: 폼 값, 공개 세미나 안내 희망(`public_seminar_opt_in`, 관심 분야에서 파생), 필수 동의 시각·문구 버전(`src/content/consent.ts`), 마케팅 동의, A/B 안, 신청 위치, UTM, 참조 페이지
- 관리자 `/admin`: `ADMIN_PASSWORD` 로그인(세션 12시간, HMAC 서명 쿠키 `ADMIN_SESSION_SECRET`, 15분에 5번 틀리면 잠금) → 목록·검색·안/기간/동의 필터·CSV(엑셀용 BOM)·한 건 파기. noindex(메타·`X-Robots-Tag`·robots.txt)
- 개인정보: 세미나 종료 후 6개월 내 파기(마케팅 동의자는 철회 시까지). 동의 문구를 바꾸면 `PRIVACY_CONSENT_VERSION` 을 올린다

## SEO

- `metadata` API (title·description·OG·Twitter·canonical·verification), `lang="ko"`
- `opengraph-image.jpg`·`twitter-image.jpg` 소셜 공유 이미지(1200×630). 원본은 `scripts/og/og.html`, 다시 만들기 `node scripts/og/render.mjs`
- `robots.ts` (프리뷰 배포는 색인 차단), `sitemap.ts`, `manifest.ts`
- JSON-LD: RealEstateAgent + WebSite (+ Event, 확정 시)
- 연출 이미지 `public/images/*.webp`(나노바나나 생성, 실존 인물·단지 아님, 원본 webp 를 next/image 가 AVIF/WebP 로 변환), 대표 사진 `speaker.webp` 는 실제 사진만 넣는다
- `next/font` 자체 호스팅, 정적 생성(SSG)

## 프라이빗 세미나 초대장 `/rsvp`

/admin 에 등록된 고객에게 문자로 보내는 VIP 초대장. 고객이 두 회차(12월 19일·26일 토 오후 2시, 성수동 사무실 2층) 중 하나를 골라 좌석을 예약한다.

- 회차·정원(회차별 15명)의 기준은 DB `seminar_sessions`. 화면 문구는 `src/content/rsvp.ts`
- 예약은 `POST /api/rsvp` → DB 함수 `reserve_seminar_seat()` 한 곳에서만 넣는다. 회차 행을 `FOR UPDATE` 로 잠그고 남은 자리를 센 뒤 넣으므로 동시에 몰려도 정원을 넘지 않는다. 한 번호 = 한 예약(다른 날짜로 다시 예약하면 옮겨진다), 동반 1명까지(좌석 2석)
- 남은 자리: `GET /api/rsvp`(화면이 15초마다 다시 읽음). 5석 이하이면 '마감 임박'
- 관리자 `/admin/rsvp`: 회차별 명단·남은 자리·예약 취소·CSV. 같은 번호로 /admin 에 신청한 기록이 있으면 '등록 고객'
- 스키마: `supabase/migrations/0002_seminar_rsvps.sql`. 수동 마감은 `update seminar_sessions set is_open = false where id = '2026-12-19'`
- 검색 비노출(noindex). Supabase 환경변수가 없는 미리보기 배포에서는 정원 그대로 보이고 예약은 저장되지 않는다
