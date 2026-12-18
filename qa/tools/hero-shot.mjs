import { chromium } from "@playwright/test";
const b = await chromium.launch();
for (const [t,w,h,m] of [["1440",1440,900,false],["1920",1920,1080,false],["390",390,844,true],["768",768,1024,true]]) {
  const p = await (await b.newContext({ viewport:{width:w,height:h}, isMobile:m, hasTouch:m })).newPage();
  await p.goto("http://localhost:3100/",{waitUntil:"load"}); await p.waitForTimeout(6000);
  await p.screenshot({ path:`qa/final/r4/hero-${t}.png` });
}
await b.close();
