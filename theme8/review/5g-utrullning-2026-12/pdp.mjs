// 5 g-PDP:er med författad mall: struktur, innehåll och bilder (ingen korg).
// Kör: WHICH=after|external VP=393 [ONLY=d10] [SHOT=1] node pdp.mjs
import fs from "node:fs"; import path from "node:path";
import { chromium, ctxFor, open, ready } from "../ms5g-pdp-pilot-2026-12/lib/harness.mjs";
const DIR = path.dirname(new URL(import.meta.url).pathname);
const WHICH = process.env.WHICH || "after", VP = +(process.env.VP || 1440), M = VP < 768, TAG = process.env.TAG || WHICH;
export const PAGES = { ms: "/sv/products/magic-sauce-50-5g", nano11: "/sv/products/nano11-5g", d10: "/sv/products/d10-5g", highlife: "/sv/products/high-life-5g", gringo: "/sv/products/el-gringo-hash-strawberry-shortcake-5g", ms2: "/sv/products/vape-magic-sauce-magic-farmers-2ml" };
const UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1";
fs.mkdirSync(path.join(DIR, "run", "pdp"), { recursive: true }); fs.mkdirSync(path.join(DIR, "shots", TAG), { recursive: true });
const b = await chromium.launch(); const out = {};
const keys = Object.keys(PAGES).filter(k => !process.env.ONLY || process.env.ONLY.split(",").includes(k));
await Promise.all([0, 1, 2].map(async lane => { for (let i = lane; i < keys.length; i += 3) {
  const key = keys[i];
  const ctx = await ctxFor(M ? { newContext: o => b.newContext({ ...o, userAgent: UA }) } : b, VP, M ? 852 : 1000, { which: WHICH });
  const p = await open(ctx, PAGES[key]); await ready(p, 4500);
  try { await p.getByRole("button", { name: "Godkänn alla" }).click({ timeout: 1500 }); } catch { }
  await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise(r => setTimeout(r, 110)); } scrollTo(0, 0); });
  await p.waitForTimeout(2200);
  const R = await p.evaluate(() => {
    const T = e => e ? e.textContent.replace(/\s+/g, " ").trim() : "";
    const vis = e => e && !e.closest("[hidden]") && e.getClientRects().length > 0;
    const secs = [...document.querySelectorAll(".hz8-ppc--authored > *")].filter(vis).map(e => (e.id || e.className.split(" ").slice(0, 2).join(".")) + ":" + Math.round(e.getBoundingClientRect().height));
    return {
      authored: document.documentElement.classList.contains("hz8-pdp-authored"), secs,
      h1: [...document.querySelectorAll("h1")].map(T), h2: [...document.querySelectorAll(".hz8-ppc--authored h2")].filter(vis).map(T),
      sum: T(document.querySelector(".hz8-pcx-sum__lead")), cues: [...document.querySelectorAll(".hz8-pcx-sum__cues li")].map(T),
      tabs: [...document.querySelectorAll(".hz8-pcx-sa__fbtn")].filter(vis).map(T),
      cards: [...document.querySelectorAll(".hz8-pcx-sa__item")].map(c => T(c.querySelector(".hz8-pcx-sa__kind")) + "|" + T(c.querySelector(".hz8-pcx-sa__name")) + "|" + T(c.querySelector(".hz8-pcx-sa__stock"))),
      anaLead: T(document.querySelector(".hz8-pcx-ana__lead:not([hidden])")), anaNote: T(document.querySelector(".hz8-pcx-ana__note:not([hidden])")),
      docs: [...document.querySelectorAll(".hz8-pcx-ana__docs a")].map(a => T(a) + " -> " + a.getAttribute("href").split("/uploads/")[1]),
      blocks: [...document.querySelectorAll(".hz8-pcx-ch__sec")].filter(vis).map(e => T(e).slice(0, 400)),
      emptyBlocks: [...document.querySelectorAll(".hz8-pcx-ch__sec, .hz8-pcx-ch__col, .hz8-pcx-faq__item, .hz8-pcx-ch__specs")].filter(vis).filter(e => !T(e)).length,
      specs: [...document.querySelectorAll(".hz8-pcx-ch__dl > div")].filter(vis).map(T),
      faq: [...document.querySelectorAll(".hz8-pcx-faq__item")].filter(vis).map(d => T(d.querySelector("h3")) + " => " + T(d.querySelector(".hz8-pcx-faq__a")).slice(0, 300)),
      more: [...document.querySelectorAll(".hz8-pcx-more__name")].map(T), moreH: T(document.querySelector("#hz8-pcx-more-h")),
      station: T(document.querySelector(".hz8-pp__packs, .hz8-pp-packs")).slice(0, 200),
      overflow: document.documentElement.scrollWidth - innerWidth, height: document.body.scrollHeight
    };
  });
  R.errors = (p.errors || []).filter(e => !/trustpilot|gtm|google|Failed to load resource|klaviyo/i.test(e));
  out[key] = R;
  if (process.env.SHOT) { const H = await p.evaluate(() => document.documentElement.scrollHeight); await p.setViewportSize({ width: VP, height: H }); await p.waitForTimeout(1200); await p.screenshot({ path: path.join(DIR, "shots", TAG, `${key}-${VP}.png`) }); }
  await ctx.close();
} }));
fs.writeFileSync(path.join(DIR, "run", "pdp", `pdp-${TAG}-${VP}.json`), JSON.stringify(out, null, 1));
for (const [k, r] of Object.entries(out)) console.log("### " + k, JSON.stringify(r, null, 1).slice(0, 4000));
await b.close();
