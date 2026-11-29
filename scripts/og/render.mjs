// 소셜 공유 이미지(1200×630)를 og.html 에서 다시 만든다: node scripts/og/render.mjs
// 결과는 src/app/opengraph-image.jpg 와 twitter-image.jpg 에 쓴다.
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// playwright 는 개발 의존성이 아니라 전역 설치를 쓴다(CJS 해석 = NODE_PATH 포함).
const { chromium } = createRequire(import.meta.url)("playwright");

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await page.goto("file://" + path.join(__dirname, "og.html"), { waitUntil: "load" });
  await page.evaluate(async () => {
    await Promise.all([...document.fonts].map((f) => f.load()));
    await document.fonts.ready;
  });
  await page.waitForTimeout(500);
  const out = path.join(__dirname, "../../src/app/opengraph-image.jpg");
  await page.screenshot({ path: out, type: "jpeg", quality: 86 });
  fs.copyFileSync(out, path.join(__dirname, "../../src/app/twitter-image.jpg"));
  await browser.close();
})();
