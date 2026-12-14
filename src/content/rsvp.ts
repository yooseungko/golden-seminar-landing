/**
 * VIP 프라이빗 세미나 초대장(/rsvp).
 * /admin 에 등록된 고객에게 문자로 이 주소를 보내고, 고객은 두 회차 중 하나를 골라 좌석을 예약한다.
 * 회차·정원의 기준은 DB(seminar_sessions)다. 여기 값은 화면 문구와 DB 가 없을 때(미리보기)만 쓴다.
 */

export type RsvpSessionId = "2026-12-19" | "2026-12-26";

export const rsvpSessions: {
  id: RsvpSessionId;
  /** 카드 큰 글씨(한글로 적는다: 영문 숫자체는 날짜로 잘 안 읽힘) */
  date: string;
  weekday: string;
  time: string;
  /** 회차 이름 */
  round: string;
  /** 문장 속 표기 */
  label: string;
  short: string;
  startsAt: string;
  capacity: number;
}[] = [
  {
    id: "2026-12-19",
    date: "12월 19일",
    weekday: "토요일",
    time: "오후 2시",
    round: "1회차",
    label: "12월 19일(토) 오후 2시",
    short: "12월 19일",
    startsAt: "2026-12-19T14:00:00+09:00",
    capacity: 15,
  },
  {
    id: "2026-12-26",
    date: "12월 26일",
    weekday: "토요일",
    time: "오후 2시",
    round: "2회차",
    label: "12월 26일(토) 오후 2시",
    short: "12월 26일",
    startsAt: "2026-12-26T14:00:00+09:00",
    capacity: 15,
  },
];

export const rsvpVenue = {
  name: "서울특별시 성동구 성덕정길 17, 101호 (성수동1가) 2층",
  note: "상세 위치는 예약하신 연락처로 안내드립니다.",
} as const;

/** 첫 화면에서 날짜를 누르면 예약 칸에 그 날짜를 골라 두라고 알리는 화면 안 이벤트 이름 */
export const RSVP_PICK_EVENT = "rsvp:pick";

/**
 * 회차별 남은 좌석 수를 초대장에 보여 줄지(사용자 요청으로 12/14부터 숨김).
 * 숨겨도 정원 15명 선착순 마감, '마감'·'마감 임박' 표시는 그대로 동작한다. true 로 바꾸면 다시 보인다.
 */
export const RSVP_SHOW_REMAINING = false;

/** 남은 자리가 이 수 이하이면 '마감 임박'으로 표시 */
export const RSVP_LOW_SEATS = 5;

export const rsvpCopy = {
  eyebrow: "VIP Private Invitation",
  /** 메인 문구(사용자 지정) */
  headline: ["2027,", "어떤 부동산에", "투자해야 되는가?"],
  invite: ["황유정 대표가 직접 모시는", "프라이빗 세미나에 초대합니다"],
  sub: "세미나에 등록해 주신 분들께만 보내 드리는 초대장입니다. 성수·강남·용산 상급지에서 저평가되었다고 판단한 물건을, 근거와 위험 요소까지 함께 설명드립니다.",
  scarcity: "회차마다 15명만 모시며, 좌석은 예약 순서대로 마감됩니다.",
  reserveTitle: "참석하실 날짜를 골라 주세요",
  reserveLead: "두 회차의 내용은 같습니다. 편하신 날짜 하나를 고르시면 됩니다.",
  changeNote: "같은 번호로 다른 날짜를 다시 예약하시면 날짜가 바뀝니다.",
} as const;

/** 동의 문구를 바꾸면 버전을 올린다(예약마다 함께 저장). */
export const RSVP_CONSENT_VERSION = "2026-12-12-rsvp";
export const RSVP_CONSENT_SUMMARY =
  "수집 항목: 성함, 휴대전화, 참석 날짜·인원 · 목적: 프라이빗 세미나 좌석 예약 및 참석 안내 · 보유 기간: 세미나 종료 후 6개월";
