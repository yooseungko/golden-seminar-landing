import type { Metadata } from "next";
import Link from "next/link";
import { company } from "@/content/site";
import { Icon } from "@/components/Icon";

export const metadata: Metadata = {
  title: "개인정보처리방침",
  alternates: { canonical: "/privacy" },
};

export default function Privacy() {
  const rows: [string, string][] = [
    ["수집 항목", "(필수) 성함, 휴대전화 번호 · (선택) 이메일, 관심 분야, 검토 중인 투자 규모, 문의 내용 · (프라이빗 세미나 좌석 예약 시) 참석 날짜, 참석 인원"],
    ["수집 목적", "세미나 참가 신청 접수, 좌석 예약, 일정·장소 안내, 참석 확인 연락. 선택 동의 시 향후 세미나·투자 정보 안내"],
    ["보유 기간", "세미나 종료 후 6개월이 지나면 지체 없이 파기합니다. 마케팅 수신 동의 시 동의 철회 시까지 보관합니다."],
    ["제3자 제공", "수집한 개인정보를 제3자에게 제공하지 않습니다."],
    ["자동 수집 항목", "신청 시각, 신청한 페이지 안(A/B)과 위치, 유입 경로(광고 UTM 값, 직전 페이지 주소)"],
    ["광고 측정 도구", "Meta Platforms(페이스북·인스타그램) 픽셀이 쿠키로 방문과 신청 완료 여부를 측정해 광고 성과를 확인합니다. 이름·연락처 등 신청 내용은 보내지 않습니다. 브라우저 설정에서 쿠키를 차단할 수 있습니다."],
    ["처리 위탁", "Supabase Inc. — 신청 데이터 저장(저장 위치: 대한민국 서울 리전) · Vercel Inc. — 웹사이트 운영(서버 위치: 대한민국 서울 리전). 문자 발송 등 위탁이 늘어나면 이 페이지에 고지합니다."],
    ["동의 거부 권리", "개인정보 수집·이용에 동의하지 않을 수 있으나, 이 경우 세미나 신청이 제한됩니다."],
    ["정보주체 권리", "언제든지 열람·정정·삭제·처리정지를 요구할 수 있습니다."],
    ["개인정보 보호책임자", `${company.legalName} (책임자 성명·연락처 확정 후 기재)`],
  ];
  return (
    <main className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
      <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-muted underline underline-offset-2">
        <Icon name="arrow-left" />
        세미나 안내로 돌아가기
      </Link>
      <h1 className="mt-8 font-serif text-3xl font-bold">개인정보처리방침</h1>
      <p className="mt-4 text-ink-2">
        {company.legalName}(이하 “회사”)는 세미나 신청자의 개인정보를 「개인정보 보호법」에 따라 처리합니다.
      </p>
      <dl className="mt-10 divide-y divide-line border-y border-line">
        {rows.map(([k, v]) => (
          <div key={k} className="grid gap-2 py-5 md:grid-cols-[180px_1fr]">
            <dt className="font-medium">{k}</dt>
            <dd className="leading-relaxed text-ink-2">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-8 text-xs text-muted">시행일: 2026년 12월 1일 (초안 — 법무 검토 후 확정)</p>
    </main>
  );
}
