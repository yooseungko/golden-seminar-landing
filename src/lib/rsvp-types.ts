/** 초대장 화면과 서버가 함께 쓰는 좌석 현황 모양 */
export type SessionAvailability = {
  id: string;
  startsAt: string;
  label: string;
  venue: string;
  capacity: number;
  taken: number;
  remaining: number;
  open: boolean;
};

export type AvailabilityMode = "live" | "preview";

export type Availability = { mode: AvailabilityMode; sessions: SessionAvailability[] };
