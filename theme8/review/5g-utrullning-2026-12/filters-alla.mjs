// Alla produkter (mobil): filterpanelens grupper/val, räknare och sökfältets text.
// Kör: WHICH=external|after VP=393 node filters-alla.mjs
import fs from "node:fs"; import path from "node:path";
import { chromium, ctxFor, open, ready } from "../ms5g-pdp-pilot-2026-12/lib/harness.mjs";
const DIR = path.dirname(new URL(import.meta.url).pathname);
const WHICH = process.env.WHICH || "external", VP = +(process.env.VP || 393), M = VP < 768, ROUTE = process.env.ROUTE || "/sv/categories/alla-produkter";
const b = await chromium.launch();
const ctx = await ctxFor(M ? { newContext: o => b.newContext({ ...o, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1" }) } : b, VP, M ? 852 : 1000, { which: WHICH });
const p = await open(ctx, ROUTE); await ready(p, 4500);
try { await p.getByRole("button", { name: "Godkänn alla" }).click({ timeout: 1500 }); } catch { }
const R = {};
R.page = await p.evaluate(() => ({
  attrs: [...document.documentElement.attributes].filter(a => /hz8|data/.test(a.name)).map(a => a.name + "=" + a.value),
  tagsVisible: [...document.querySelectorAll("#store-main .tags")].map(t => ({ cls: t.className, vis: t.getClientRects().length > 0 && getComputedStyle(t).display !== "none", inRel: !!t.closest(".related-categories"), n: t.children.length })),
  counts: [...document.querySelectorAll(".hz8-pcount, .hz8-ptool__count, #products_count, .hz8-pmore__text")].map(e => e.className + ": " + e.textContent.trim()),
  search: (document.querySelector(".hz8-pq__input") || {}).placeholder,
  cards: document.querySelectorAll("#category-products .product-card").length,
  hzcards: document.querySelectorAll(".hz8-pcard").length
}));
const btn = p.locator(".hz8-ptool__btn:visible").first();
try { await btn.click({ timeout: 3000 }); await p.waitForTimeout(1200);
  R.panel = await p.evaluate(() => { const vis = e => e.getClientRects().length > 0; const d = [...document.querySelectorAll("[role=dialog], dialog[open], .hz8-pdock, [class*=sheet], [class*=drawer]")].filter(vis)[0]; const root = d || document; return { root: d ? d.tagName + "." + d.className : "none", text: (root.innerText || "").replace(/\n+/g, " | ").slice(0, 1800) }; });
  await p.screenshot({ path: path.join(DIR, "shots", (process.env.TAG || WHICH), `alla-panel-${VP}.png`) });
} catch (e) { R.panelErr = String(e).slice(0, 200); }
console.log(JSON.stringify(R, null, 1)); fs.writeFileSync(path.join(DIR, "run", `filters-${process.env.TAG || WHICH}-${VP}.json`), JSON.stringify(R, null, 1));
await b.close();
