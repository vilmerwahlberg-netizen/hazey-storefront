// Läser 5 g-PDP:ernas paketval (bara läsning, ingen korgändring).
import { chromium, url } from "./lib.mjs";
import { ctxFor, open, ready } from "../catalog-reconciliation-2026-11/lib/harness.mjs";
const b = await chromium.launch(); const ctx = await ctxFor(b, 1440, 900, { which: "after" });
for (const u of ["/sv/products/d10-5g", "/sv/products/high-life-5g", "/sv/products/magic-sauce-50-5g", "/sv/products/nano11-5g"]) {
  const p = await open(ctx, u); await ready(p, 3000);
  const r = await p.evaluate(() => ({
    title: document.querySelector("h1")?.innerText,
    choices: [...document.querySelectorAll(".hz8-pc")].map(e => e.dataset.qty + ":" + e.innerText.replace(/\s+/g, " ").slice(0, 60)),
    variants: [...document.querySelectorAll("select option, .hz8-pp [data-variant]")].slice(0, 40).map(o => o.textContent.trim()).filter(Boolean).slice(0, 30) }));
  await p.locator('.hz8-pc[data-qty="5"]').click().catch(() => {}); await p.waitForTimeout(500);
  r.slots = await p.evaluate(() => [...document.querySelectorAll(".hz8-up select[data-upslot]")].map(s => [...s.options].map(o => o.textContent.trim() + (o.disabled ? "(x)" : ""))));
  console.log(u, JSON.stringify(r, null, 1).slice(0, 2500)); await p.close();
}
await b.close();
