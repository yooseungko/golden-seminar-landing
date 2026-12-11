export type Variant = "a" | "b";

/** 이야기의 장(章). 순서대로 01, 02 … 번호가 붙고 머리 목차에도 쓰인다 */
export type ChapterKey =
  | "problem" // 문제 제기: 넘쳐나는 SNS 부동산 강의
  | "difference" // 차이: 거래가 본업인 현장 대표가 직접
  | "deal" // 후킹: 2025년 290억 원 계약
  | "question" // 후킹: 투자자의 세 가지 질문
  | "origin" // 1995년부터 30년
  | "districts" // 세 권역
  | "proof" // 숫자와 실적
  | "beyond" // 중개를 넘어 시행으로
  | "seminar" // 세미나 프로그램 + 안내
  | "register"; // 신청 + 자주 묻는 질문

export interface VariantConfig {
  id: Variant;
  /** 내부 식별용 이름 (분석 리포트에 표기) */
  name: string;
  hypothesis: string;
  hero: {
    /** 영문 머리말 */
    eyebrow: string;
    /** 영문 디스플레이 한 줄 (줄바꿈 단위) */
    display: string[];
    headline: string[]; // 한글, 줄바꿈 단위
    sub: string;
    primaryCta: string;
    secondaryCta: string;
    /** true 면 히어로 우측에 신청 폼을 바로 노출 */
    inlineForm: boolean;
    image: "hero-a" | "hero-b";
  };
  /** 장 사이에 넣는 전면 이미지 한 줄 (어느 장 뒤에 둘지) */
  interlude: { after: ChapterKey; image: "hero-a" | "hero-b"; line: string };
  chapters: ChapterKey[];
  registerTitle: string;
  registerSub: string;
}

export const variants: Record<Variant, VariantConfig> = {
  a: {
    id: "a",
    name: "A · 실적 이야기로 시작",
    hypothesis:
      "실제 계약 장면(2025년 290억 원 거래)으로 시작해 30년의 이야기로 이어 가면, 신뢰와 궁금증이 함께 생겨 신청 전환율이 높아진다.",
    hero: {
      eyebrow: "Private Seminar · 2027",
      display: ["Undervalued,", "in Prime Seoul"],
      headline: ["30년 현장이 먼저 알아본", "상급지의 저평가 물건"],
      sub: "성수·강남·용산에서 아직 가격이 다 반영되지 않았다고 판단한 물건을, 서울 최상위 거래를 이끌어 온 현장의 눈으로 골라 소개합니다. 위험 요소까지 함께 설명합니다.",
      primaryCta: "세미나 참가 신청",
      secondaryCta: "이야기 시작하기",
      inlineForm: false,
      image: "hero-a",
    },
    interlude: { after: "districts", image: "hero-b", line: "가격은 소문이 아니라, 거래가 만듭니다." },
    chapters: ["problem", "difference", "deal", "origin", "districts", "proof", "beyond", "seminar", "register"],
    registerTitle: "상급지의 저평가 물건, 먼저 만나 보세요",
    registerSub: "VIP를 위한 부동산 세미나입니다. 12월 7일까지 좌석을 등록하시면 무료이며, 12월 8일부터는 1인 30만 원(세미나 후 계약 시 제외)입니다. 세미나는 성수동 사무실에서 열리며, 일자와 시간은 신청하신 연락처로 문자로 개별 안내드립니다. 좌석이 한정되어 사전 신청자에 한해 입장하실 수 있습니다.",
  },
  b: {
    id: "b",
    name: "B · 투자자의 질문으로 시작",
    hypothesis:
      "투자자가 지금 품고 있는 질문으로 시작하고 신청 폼을 첫 화면에 두면, 자기 이야기로 읽혀 신청 전환율이 높아진다.",
    hero: {
      eyebrow: "Seoul · Seongsu · Gangnam · Yongsan",
      display: ["Clarity,", "in One Seminar"],
      headline: ["정보는 많고 확신은 적을 때,", "기준이 되는 세미나"],
      sub: "어디에, 어떤 구조로, 어떤 위험을 감수하고 투자할지. 30년간 서울 핵심 입지를 중개해 온 현장 전문가가 실제 물건지로 답합니다.",
      primaryCta: "좌석 확보하기",
      secondaryCta: "이 세미나가 다른 이유",
      inlineForm: true,
      image: "hero-b",
    },
    interlude: { after: "origin", image: "hero-a", line: "질문의 답은 늘 현장에 있었습니다." },
    chapters: ["problem", "difference", "question", "seminar", "origin", "districts", "proof", "beyond", "register"],
    registerTitle: "지금 신청하고 좌석을 확보하세요",
    registerSub: "VIP를 위한 부동산 세미나입니다. 12월 7일까지 좌석을 등록하시면 무료이며, 12월 8일부터는 1인 30만 원(세미나 후 계약 시 제외)입니다. 세미나는 성수동 사무실에서 열리며, 일자와 시간은 신청하신 연락처로 문자로 개별 안내드립니다.",
  },
};

/** 장 머리: 영문 키워드 · 한글 제목 · 목차 이름 */
export const chapterMeta: Record<ChapterKey, { en: string; title: string; nav: string }> = {
  problem: { en: "Too Many Lectures", title: "부동산 강의는 넘쳐나는데, 믿고 들을 강의는 드뭅니다", nav: "문제" },
  difference: { en: "From the Field", title: "이번 세미나는, 서울 최상위 거래를 직접 이끄는 사람이 합니다", nav: "차이" },
  deal: { en: "The Deal", title: "2025년 6월, 성수에서 있었던 한 계약", nav: "계약" },
  question: { en: "Three Questions", title: "투자 전에, 누구나 이 질문 앞에 섭니다", nav: "질문" },
  origin: { en: "Since 1995", title: "자산관리 상담실에서 시작된 30년", nav: "30년" },
  districts: { en: "Three Districts", title: "세 지역, 서로 다른 가치", nav: "세 권역" },
  proof: { en: "Track Record", title: "숫자로 남은 현장", nav: "실적" },
  beyond: { en: "Beyond Brokerage", title: "중개를 넘어, 시행의 자리로", nav: "시행" },
  seminar: { en: "The Seminar", title: "세미나에서 다루는 것", nav: "세미나" },
  register: { en: "Reserve", title: "", nav: "신청" },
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
