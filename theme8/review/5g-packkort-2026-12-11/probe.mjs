// Nulägesprobe (2026-12-11): öppnar 5 g-PDP:erna och referenssidor på den
// levererade sajten UTAN ?preview= och utan lokal kod. Läser bara; inget
// läggs i varukorgen. Skriver run/probe-<tag>.json.
import { chromium } from "playwright"; import fs from "node:fs"; import path from "node:path";
const DIR = path.dirname(new URL(import.meta.url).pathname);
const TAG = process.argv[2] || "fore";
const W = +(process.env.W || 1440);
const PAGES = (process.env.PAGES || [
  "/sv/products/magic-sauce-50-5g", "/sv/products/nano11-5g", "/sv/products/d10-5g", "/sv/products/high-life-5g",
  "/sv/products/el-gringo-hash-strawberry-shortcake-5g", "/sv/products/vape-magic-sauce-magic-farmers-2ml"
].join(",")).split(",");
const sleep = ms => new Promise(r => setTimeout(r, ms));
const b = await chromium.launch({ channel: "chrome", headless: true });
const out = [];
for (const p of PAGES) {
  const m = W < 768;
  const ctx = await b.newContext({ viewport: { width: W, height: 900 }, isMobile: m, hasTouch: m, deviceScaleFactor: m ? 2 : 1 });
  const page = await ctx.newPage(); const errs = [];
  page.on("pageerror", e => errs.push(String(e.message).slice(0, 200)));
  page.on("console", c => { if (c.type() === "error") errs.push("console: " + c.text().slice(0, 200)); });
  const t0 = Date.now();
  await page.goto("https://hazeyse.nyehandel.se" + p, { waitUntil: "domcontentloaded", timeout: 60000 });
  let r = null;
  for (let i = 0; i < 40; i++) {
    await sleep(500);
    r = await page.evaluate(() => {
      const H = window.HZ8 || {};
      return {
        url: location.href, hz8: !!window.HZ8, build: H.build || H.version || null,
        loaderSrc: [...document.scripts].map(s => s.src).filter(s => /theme8/.test(s)),
        station: !!document.querySelector(".hz8-pp"), cards: [...document.querySelectorAll(".hz8-pc")].map(x => x.textContent.replace(/\s+/g, " ").trim()),
        choiceHidden: (document.querySelector(".hz8-pp__choice") || {}).hidden ?? null,
        choices: document.querySelectorAll(".hz8-pp__choice").length,
        tableHas: H.packageTable ? Object.keys(H.packageTable) : null,
        productId: (document.querySelector("[data-product-id]") || {}).dataset?.productId || null,
        overflowX: document.documentElement.scrollWidth > innerWidth
      };
    });
    if (r.cards.length && i > 6) break;
  }
  r.ms = Date.now() - t0; r.path = p; r.errs = errs.slice(0, 8);
  console.log(JSON.stringify(r));
  out.push(r);
  await ctx.close();
}
await b.close();
fs.mkdirSync(path.join(DIR, "run"), { recursive: true });
fs.writeFileSync(path.join(DIR, `run/probe-${TAG}-${W}.json`), JSON.stringify(out, null, 2));
