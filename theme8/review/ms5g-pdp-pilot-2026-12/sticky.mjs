// Mobilens fasta köprad på 5 g (393): vald strain och knappens radantal.
import { chromium, ctxFor, open, ready } from "./lib/harness.mjs";
const b = await chromium.launch();
const ctx = await ctxFor({ newContext: o => b.newContext({ ...o, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1" }) }, 393, 852, { which: process.env.WHICH || "after" });
for (const r of ["/sv/products/magic-sauce-50-5g", "/sv/products/nano11-5g", "/sv/products/vape-magic-sauce-magic-farmers-2ml"]) {
  const p = await open(ctx, r); await ready(p, 3500);
  await p.evaluate(() => scrollTo(0, 1600)); await p.waitForTimeout(1200);
  console.log(r, JSON.stringify(await p.evaluate(() => { const s = document.querySelector(".hz8-pp-sticky"), c = s && s.querySelector(".hz8-pp-sticky__cta"); return s && { sel: s.querySelector(".hz8-pp-sticky__sel").textContent, ctaH: Math.round(c.getBoundingClientRect().height), lines: Math.round(c.scrollHeight / parseFloat(getComputedStyle(c).lineHeight || 20)), ctaW: Math.round(c.getBoundingClientRect().width), sw: c.scrollWidth, sticky: Math.round(s.getBoundingClientRect().width), selW: Math.round(s.querySelector(".hz8-pp-sticky__sel").getBoundingClientRect().width), ctaText: c.textContent }; })));
  await p.screenshot({ path: `run/kap/sticky-${r.split("/").pop()}-393.png` });
  await p.close();
}
await b.close();
