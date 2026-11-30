import Script from "next/script";

/**
 * Meta 픽셀(데이터 세트 "goldenestate.kr"). 광고가 "신청 완료"(CompleteRegistration) 기준으로 최적화되게 한다.
 * 신청 완료 이벤트는 src/lib/track.ts 의 trackEvent("seminar_register") 가 보낸다. 이름·연락처는 보내지 않는다.
 * NEXT_PUBLIC_META_PIXEL_ID 로 바꿀 수 있고, 빈 문자열이면 픽셀을 싣지 않는다.
 */
const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "1130840819718770";

export function MetaPixel() {
  if (!/^\d+$/.test(PIXEL_ID)) return null;
  return (
    <>
      <Script id="meta-pixel" strategy="afterInteractive">
        {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${PIXEL_ID}');fbq('track','PageView');`}
      </Script>
      <noscript>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img height="1" width="1" style={{ display: "none" }} alt="" src={`https://www.facebook.com/tr?id=${PIXEL_ID}&ev=PageView&noscript=1`} />
      </noscript>
    </>
  );
}
