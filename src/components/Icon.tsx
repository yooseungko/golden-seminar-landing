/** 한 가지 선 굵기(1.5)로 그린 아이콘 몇 개. 유니코드 기호 대신 쓴다. */
type Name = "plus" | "arrow-down" | "arrow-left" | "arrow-right" | "phone";

const paths: Record<Name, string> = {
  plus: "M12 5v14M5 12h14",
  "arrow-down": "M12 5v14m0 0-5-5m5 5 5-5",
  "arrow-left": "M19 12H5m0 0 5-5m-5 5 5 5",
  "arrow-right": "M5 12h14m0 0-5-5m5 5-5 5",
  phone:
    "M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z",
};

export function Icon({ name, className = "h-4 w-4" }: { name: Name; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d={paths[name]} />
    </svg>
  );
}
