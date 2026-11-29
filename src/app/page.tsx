import { Landing } from "@/components/Landing";

/** 미들웨어가 `/` 요청을 /a 또는 /b 로 rewrite 한다. 미들웨어가 꺼져 있을 때의 기본값은 A안. */
export default function Home() {
  return <Landing variant="a" />;
}
