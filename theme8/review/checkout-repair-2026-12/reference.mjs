// Renderar den godkända referensprototypen (/Users/wahlberg/HZY/checkout-johnhenric-hazey-2026-11-12/)
// vid samma bredder som kassabilderna och mäter motsvarande element. Bara lokalt.
import { chromium } from "playwright"; import fs from "node:fs"; import path from "node:path";
const DIR = path.dirname(new URL(import.meta.url).pathname);
const REF = "file:///Users/wahlberg/HZY/checkout-johnhenric-hazey-2026-11-12/index.html";
const H = { 393: 852, 768: 1024, 1440: 900, 1920: 1080 }; const out = {};
const b = await chromium.launch();
for (const w of (process.env.WIDTHS || "393,768,1440,1920").split(",").map(Number)) {
  const p = await b.newPage({ viewport: { width: w, height: H[w] }, deviceScaleFactor: w < 768 ? 2 : 1 });
  await p.goto(REF); await p.waitForTimeout(600);
  out[w] = await p.evaluate(() => {
    const st = s => { const e = document.querySelector(s); if (!e) return null; const c = getComputedStyle(e); const r = e.getBoundingClientRect(); return { font: `${c.fontWeight} ${c.fontSize}/${c.lineHeight} ${c.fontFamily.split(",")[0]}`, color: c.color, pad: c.padding, x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }; };
    return { kassa: st(".title-row h1"), ordersumma: st(".order h2"), leverans: st(".delivery h2"), sub: st(".delivery > p"), betalning: st(".pay h2"),
      selLabel: st(".selector small"), selValue: st(".selector b"), selector: st(".selector"), arrow: st(".selector > span"),
      ship: st(".ship"), shipTitle: st(".ship b"), shipDesc: st(".ship small"), shipPrice: st(".ship strong"), shipRadio: st(".ship i"),
      item: st(".item"), name: st(".name"), variant: st(".variant"), qty: st(".quantity"), lineTotal: st(".item-bottom strong"), picture: st(".picture"),
      amountRow: st(".amounts > div"), total: st(".amount-total"), totalVal: st(".amount-total strong"), vat: st(".amount-total small"),
      couponLabel: st(".coupon label"), couponInput: st(".coupon input"), couponBtn: st(".coupon button"), newsletter: st(".newsletter") };
  });
  await p.screenshot({ path: path.join(DIR, `shots/ref-${w}-fold.png`) });
  await p.screenshot({ path: path.join(DIR, `shots/ref-${w}-full.png`), fullPage: true });
  await p.close();
}
fs.writeFileSync(path.join(DIR, "runs/reference.json"), JSON.stringify(out, null, 1)); await b.close();
