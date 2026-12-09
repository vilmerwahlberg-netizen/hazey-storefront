// Serie x format: verktygsradens kontroller -- vertikal mittlinje och mått.
// Kör: WHICH=external|after VP=1440 ROUTE=ms-carts node toolbar.mjs
import { chromium, ctxFor, open, ready } from "../ms5g-pdp-pilot-2026-12/lib/harness.mjs";
const WHICH = process.env.WHICH || "external", VP = +(process.env.VP || 1440), M = VP < 768;
const b = await chromium.launch();
const ctx = await ctxFor(M ? { newContext: o => b.newContext({ ...o, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1" }) } : b, VP, M ? 852 : 1000, { which: WHICH });
const p = await open(ctx, "/sv/categories/" + (process.env.ROUTE || "ms-carts")); await ready(p, 5000);
try { await p.getByRole("button", { name: "Godkänn alla" }).click({ timeout: 1500 }); } catch { }
await p.waitForTimeout(1500);
const r = await p.evaluate(() => {
  const sort = document.querySelector(".category-sort");
  const vis = e => e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden";
  const cands = sort ? [...sort.querySelectorAll("button, a, [role=switch], .sort-control, .hz8-sf-stock, #products_count, .product-filter-button, select")].filter(vis) : [];
  const seen = new Set();
  return cands.filter(e => { const k = e.closest(".sort-control") || e; if (seen.has(k)) return false; seen.add(k); return true; }).map(e => { const r = e.getBoundingClientRect(); return { el: e.tagName.toLowerCase() + "." + [...e.classList].slice(0, 2).join("."), t: e.textContent.replace(/\s+/g, " ").trim().slice(0, 24), top: Math.round(r.top), h: Math.round(r.height), mid: Math.round(r.top + r.height / 2), w: Math.round(r.width) }; });
});
console.log(VP, process.env.ROUTE || "ms-carts", JSON.stringify(r));
await b.close();
