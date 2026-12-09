// Lokal build (dist/theme8) på AKTIVT tema utan ?preview=: hjälpklasser + serie x format-grid.
import fs from "node:fs"; import { chromium } from "playwright";
const D = "/Users/wahlberg/.codex/worktrees/hazey-ms5g-pdp/dist/theme8/";
const b = await chromium.launch(); const out = [];
for (const vp of [393, 1440]) for (const r of ["/sv/categories/ms-buds", "/sv/categories/alla-produkter", "/sv/categories/magic-sauce", "/", "/sv/products/magic-sauce-50-5g", "/sv/page/thcx"]) {
  const ctx = await b.newContext({ viewport: { width: vp, height: 900 }, isMobile: vp < 768, hasTouch: vp < 768 });
  await ctx.route(/theme8\/(assets\/_built\/)?hazey-theme8(-home)?(\.[0-9a-f]+)?\.min\.js/, r2 => r2.fulfill({ contentType: "application/javascript", body: fs.readFileSync(D + (/home/.test(r2.request().url()) ? "hazey-theme8-home.min.js" : "hazey-theme8.min.js")) }));
  const p = await ctx.newPage(); const errs = []; p.on("pageerror", e => errs.push(String(e).slice(0, 150)));
  await p.goto("https://hazeyse.nyehandel.se" + r); await p.waitForTimeout(9000);
  const o = await p.evaluate(() => ({ hooks: ["designer-topbar", "header-logo", "header-search", "account-basket", "main-navbar", "designer-breadcrumbs", "designer-category", "category-content"].filter(c => document.querySelector("." + c)).join(","), sf: document.querySelectorAll(".hz8-sf-variants .product-card").length, vis: [...document.querySelectorAll(".product-card")].filter(c => c.getClientRects().length).length, boot: document.documentElement.classList.contains("hz8-boot"), ovf: document.documentElement.scrollWidth - innerWidth, hub: !!document.querySelector(".hz8-series-hub, [class*=hz8-hub]"), crumbs: (document.querySelector(".designer-breadcrumbs") || {}).innerText?.replace(/\s+/g, " ").slice(0, 60) }));
  console.log(vp, r, JSON.stringify(o), errs.length ? errs : "");
  await p.screenshot({ path: `shots/lokal-${vp}${r.replace(/\//g, "_")}.png` }); await ctx.close();
}
await b.close();
