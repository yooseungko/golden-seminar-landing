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
| `/` | `src/middleware.ts` 가 방문자를 A/B 로 나눠 `/a` 또는 `/b` 로 rewrite (URL 은 `/` 유지, 쿠키 `ab_variant` 30일) |
| `/?v=a`, `/?v=b` | 특정 안 강제 노출 (QA, 광고 소재별 고정 링크) |
| `/a`, `/b` | 미리보기용 직접 경로 (canonical = `/`, robots.txt 에서 차단) |

- B안 비율: 환경변수 `AB_SPLIT_B` (기본 0.5)
- 안별 카피·섹션 순서: `src/content/variants.ts`
- 측정 이벤트 (Vercel Analytics + GA4/GTM/Meta Pixel 이 있으면 함께): `landing_view`, `cta_click`, `register_form_start`, `seminar_register` — 모두 `variant` 속성 포함
- 신청 데이터에도 `variant`, `placement`, UTM 이 함께 저장됨

## 콘텐츠 수정

- 세미나 일시·장소·정원: `src/content/site.ts` 의 `seminar` 블록. 확정 후 `confirmed: true` 로 바꾸면 TBD 표시가 사라지고 Event 구조화 데이터(JSON-LD)가 출력됨
- 유명인 고객 실명: `SHOW_CLIENT_NAMES` (기본 `false`). 당사자 동의·법률 검토 후에만 켤 것

## 신청 접수

`POST /api/register` → 서버 검증 → `REGISTRATION_WEBHOOK_URL` 로 JSON 전달 (Google Apps Script → 구글 시트, Slack, Make 등). 웹훅이 없으면 서버 로그에만 기록.

## SEO

- `metadata` API (title·description·OG·Twitter·canonical·verification), `lang="ko"`
- `opengraph-image.tsx` 동적 OG 이미지 (한글 폰트 서브셋)
- `robots.ts` (프리뷰 배포는 색인 차단), `sitemap.ts`, `manifest.ts`
- JSON-LD: RealEstateAgent + WebSite (+ Event, 확정 시)
- 연출 이미지 `public/images/*.webp`(나노바나나 생성, 실존 인물·단지 아님, 원본 webp 를 next/image 가 AVIF/WebP 로 변환), 대표 사진 `speaker.webp` 는 실제 사진만 넣는다
- `next/font` 자체 호스팅, 정적 생성(SSG)
