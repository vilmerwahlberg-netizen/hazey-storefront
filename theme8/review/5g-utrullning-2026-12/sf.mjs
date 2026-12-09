// Serie x format-mallen: kartlägg och fotografera (preview eller lokal build).
// Kör: WHICH=external|after TAG=fore VP=393 [ROUTES=ms-buds,...] [SHOT=1] node sf.mjs
import fs from "node:fs"; import path from "node:path";
import { chromium, ctxFor, open, ready } from "../ms5g-pdp-pilot-2026-12/lib/harness.mjs";
const DIR = path.dirname(new URL(import.meta.url).pathname);
const WHICH = process.env.WHICH || "external", VP = +(process.env.VP || 393), TAG = process.env.TAG || WHICH, M = VP < 768;
const ROUTES = (process.env.ROUTES || "ms-buds").split(",");
const UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1";
fs.mkdirSync(path.join(DIR, "shots", TAG), { recursive: true }); fs.mkdirSync(path.join(DIR, "run", "sf"), { recursive: true });
const b = await chromium.launch(); const out = {};
await Promise.all([0, 1, 2].map(async lane => { for (let i = lane; i < ROUTES.length; i += 3) {
  const r = ROUTES[i];
  const ctx = await ctxFor(M ? { newContext: o => b.newContext({ ...o, userAgent: UA }) } : b, VP, M ? 852 : 1000, { which: WHICH });
  const p = await open(ctx, "/sv/categories/" + r); await ready(p, 5000);
  try { await p.getByRole("button", { name: "Godkänn alla" }).click({ timeout: 1500 }); } catch { }
  await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise(r => setTimeout(r, 100)); } scrollTo(0, 0); });
  await p.waitForTimeout(2500);
  const R = await p.evaluate(() => {
    const T = e => e ? e.textContent.replace(/\s+/g, " ").trim() : ""; const vis = e => e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden";
    const box = e => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top + scrollY), Math.round(r.width), Math.round(r.height)]; };
    const q = s => [...document.querySelectorAll(s)].filter(vis);
    return {
      url: location.pathname + location.search, h1: T(document.querySelector("h1")),
      html: document.documentElement.className.split(" ").filter(c => /sf|series|cat|low|few/.test(c)),
      fmtnav: q(".hz8-sf-fmt a, .hz8-sf-formats a, [class*=sf-fmt] a, [class*=sf-nav] a").map(a => T(a) + "→" + a.getAttribute("href")).slice(0, 12),
      low: q("[class*=low], [class*=few], [class*=explore]").map(e => e.className.split(" ")[0] + ":" + T(e).slice(0, 120) + " @" + box(e)).slice(0, 8),
      variants: q(".hz8-sf-variants").map(e => box(e)), products: q("#category-products").map(e => box(e)),
      cards: q(".hz8-sf-variants .product-card, .hz8-sf-variants article, #category-products .product-card").map(c => T(c.querySelector(".name, h3, .hz8-pcard__title")).slice(0, 60)).slice(0, 60),
      continueSec: q("[class*=continue], [class*=fortsatt], [class*=sf-next]").map(e => e.className.split(" ")[0] + ":" + T(e).slice(0, 200)),
      others: q("[class*=sf-serie], [class*=other], [class*=sf-more]").map(e => e.className.split(" ")[0] + ":" + T(e).slice(0, 300)).slice(0, 6),
      ctrls: q(".hz8-ptool__btn, [class*=stock] [role=switch], [class*=stock] input, select, [class*=sort]").map(e => e.className.toString().split(" ")[0] + "|" + T(e).slice(0, 30) + "@" + box(e)).slice(0, 10),
      headings: q("#store-main h2, #store-main h3").map(T).slice(0, 30),
      overflow: document.documentElement.scrollWidth - innerWidth
    };
  });
  R.errors = (p.errors || []).filter(e => !/trustpilot|gtm|google|Failed to load resource|klaviyo/i.test(e));
  out[r] = R;
  if (process.env.SHOT) { const H = await p.evaluate(() => document.documentElement.scrollHeight); await p.setViewportSize({ width: VP, height: Math.min(H, 16000) }); await p.waitForTimeout(1200); await p.screenshot({ path: path.join(DIR, "shots", TAG, `sf-${r.replace(/[^a-z0-9-]/g, "_")}-${VP}.png`) }); }
  await ctx.close();
} }));
fs.writeFileSync(path.join(DIR, "run", "sf", `sf-${TAG}-${VP}.json`), JSON.stringify(out, null, 1));
console.log(JSON.stringify(out, null, 1).slice(0, 12000));
await b.close();
