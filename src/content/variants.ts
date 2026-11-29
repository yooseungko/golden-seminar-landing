export type Variant = "a" | "b";

export type SectionKey =
  | "stats"
  | "insight"
  | "program"
  | "speaker"
  | "deals"
  | "districts"
  | "development"
  | "info"
  | "faq"
  | "register";

export interface VariantConfig {
  id: Variant;
  /** 내부 식별용 이름 (분석 리포트에 표기) */
  name: string;
  hypothesis: string;
  hero: {
    theme: "light" | "dark";
    eyebrow: string;
    headline: string[]; // 줄바꿈 단위
    sub: string;
    primaryCta: string;
    secondaryCta: string;
    /** true 면 히어로 우측에 신청 폼을 바로 노출 */
    inlineForm: boolean;
  };
  sections: SectionKey[];
  registerTitle: string;
  registerSub: string;
}

export const variants: Record<Variant, VariantConfig> = {
  a: {
    id: "a",
    name: "A · 실적·신뢰 중심",
    hypothesis:
      "검증 가능한 실적과 30년 경력을 먼저 보여주면 신뢰가 형성되어 신청 전환율이 높아진다.",
    hero: {
      theme: "light",
      eyebrow: "황금부동산중개법인 투자 세미나 · 2026년 12월 서울",
      headline: ["30년 현장이 고른", "서울의 다음 투자처"],
      sub: "성수·강남·용산의 실거래 경험과 시행 참여 실적을 바탕으로, 지금 검토할 만한 투자 물건지와 그 위험 요소까지 한 자리에서 설명합니다.",
      primaryCta: "세미나 참가 신청",
      secondaryCta: "프로그램 보기",
      inlineForm: false,
    },
    sections: ["stats", "deals", "speaker", "program", "districts", "development", "info", "register", "faq"],
    registerTitle: "참가 신청",
    registerSub: "좌석이 한정되어 사전 신청자에 한해 입장하실 수 있습니다. 확정 안내는 연락처로 드립니다.",
  },
  b: {
    id: "b",
    name: "B · 인사이트·프로그램 중심",
    hypothesis:
      "투자자가 가진 질문(무엇을, 언제, 어떤 위험으로)에 답하는 프로그램을 먼저 보여주고 신청 폼을 첫 화면에 두면 신청 전환율이 높아진다.",
    hero: {
      theme: "dark",
      eyebrow: "2026년 12월 · 서울 · 사전 신청제",
      headline: ["정보는 많고 확신은 적을 때,", "기준이 되는 세 시간"],
      sub: "어디에, 어떤 구조로, 어떤 위험을 감수하고 투자할지. 30년간 서울 핵심 입지를 중개해 온 현장 전문가가 실제 물건지로 답합니다.",
      primaryCta: "좌석 확보하기",
      secondaryCta: "무엇을 다루나요",
      inlineForm: true,
    },
    sections: ["insight", "program", "speaker", "stats", "deals", "development", "info", "faq", "register"],
    registerTitle: "지금 신청하고 좌석을 확보하세요",
    registerSub: "신청은 1분이면 끝납니다. 일정·장소 확정 안내와 세미나 전날 리마인드 문자를 보내드립니다.",
  },
};

export const insightQuestions = [
  {
    q: "지금 서울 핵심지에 들어가도 늦지 않았을까?",
    a: "권역별 수요 구조와 개발 계획의 실현 가능성으로 판단 기준을 세웁니다.",
  },
  {
    q: "같은 단지인데 왜 가격이 이렇게 다를까?",
    a: "동·층·향·조망이 가격을 가르는 방식을 실제 거래로 보여드립니다.",
  },
  {
    q: "시행·개발 투자는 어디까지 안전할까?",
    a: "초기 단계 투자 구조와 단계별 위험, 점검해야 할 서류를 정리합니다.",
  },
] as const;
