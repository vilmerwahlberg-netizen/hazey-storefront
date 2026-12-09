// Paketvalet 1/3/5 på aktivt tema utan några URL-parametrar (ingen korg).
import { chromium } from "playwright";
const b = await chromium.launch();
for (const vp of [393, 1440]) for (const r of ["magic-sauce-50-5g", "nano11-5g", "d10-5g", "high-life-5g", "el-gringo-hash-strawberry-shortcake-5g", "vape-magic-sauce-magic-farmers-2ml"]) {
  const ctx = await b.newContext({ viewport: { width: vp, height: 900 }, isMobile: vp < 768, hasTouch: vp < 768 }); const p = await ctx.newPage();
  await p.goto("https://hazeyse.nyehandel.se/sv/products/" + r); await p.waitForTimeout(8000);
  const o = await p.evaluate(() => { const t = document.body.innerText; return { url: location.search, packs: (t.match(/\b(1 st|3-pack|5-pack|3 st|5 st)\b/g) || []).filter((v, i, a) => a.indexOf(v) === i), buy: [...document.querySelectorAll("button")].filter(b => b.getClientRects().length && /Lägg i varukorg|Lägg till/i.test(b.textContent)).length, ovf: document.documentElement.scrollWidth - innerWidth }; });
  console.log(vp, r, JSON.stringify(o)); await ctx.close();
}
await b.close();
