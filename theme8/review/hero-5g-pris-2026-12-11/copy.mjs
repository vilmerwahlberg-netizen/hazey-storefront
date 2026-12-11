// Läser High Lifes och El Gringos synliga kundtext efter prisbytet: meningar
// med pris, "buds" eller "format". Levererad sajt utan ?preview=. Läser bara.
import { chromium } from "playwright";
const b = await chromium.launch({ channel: "chrome", headless: true });
for (const s of ["/sv/products/high-life-5g", "/sv/products/el-gringo-hash-strawberry-shortcake-5g"]) {
  const p = await (await b.newContext({ viewport: { width: 1440, height: 1000 } })).newPage();
  await p.goto("https://hazeyse.nyehandel.se" + s, { waitUntil: "domcontentloaded", timeout: 90000 });
  await p.locator(".hz8-pc, .hz8-pp__cta").first().waitFor({ timeout: 60000 }); await p.waitForTimeout(6000);
  const t = await p.evaluate(() => document.body.innerText.replace(/\s+/g, " "));
  console.log("==", s); (t.match(/[^.?!]*(\d\s?kr|[Bb]uds|format|rabatt|ord\. pris|jämför)[^.?!]*[.?!]/g) || []).forEach(x => console.log(" -", x.trim().slice(0, 220)));
}
await b.close();
