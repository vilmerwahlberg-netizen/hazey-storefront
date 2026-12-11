// Ingångar (2026-12-11): vilka produktlänkar visar katalog, sök och startsida
// för 5 g-familjerna på den levererade sajten (utan ?preview=), och visar
// länkmålet paketkort? Läser bara. Skriver run/entries-<tag>.json.
import { chromium } from "playwright"; import fs from "node:fs"; import path from "node:path";
const DIR = path.dirname(new URL(import.meta.url).pathname);
const TAG = process.argv[2] || "fore";
const W = +(process.env.W || 1440);
const SRC = (process.env.SRC || [
  "/", "/sv/categories/alla-produkter", "/sv/categories/blommor-buds", "/sv/categories/hasch",
  "/sv/categories/m-s-buds", "/sv/categories/ms-hash", "/sv/categories/nano11-blommor", "/sv/categories/nano-11",
  "/sv/categories/d10-buds", "/sv/categories/d10-hash", "/sv/categories/high-life-hash", "/sv/categories/high-life-buds",
  "/sv/categories/core", "/sv/categories/magic-sauce", "/sv/search?q=nano11", "/sv/search?q=d10", "/sv/search?q=high%20life"
].join(",")).split(",");
const FAM = /magic-sauce-50-5g|ms50-5g|nano11|nano-11|d10-5g|high-life|gringo|5-gram|5g/i;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const b = await chromium.launch({ channel: "chrome", headless: true });
const mk = async () => { const m = W < 768; return b.newContext({ viewport: { width: W, height: 900 }, isMobile: m, hasTouch: m, deviceScaleFactor: 1 }); };
const links = {};
for (const s of SRC) {
  const ctx = await mk(); const page = await ctx.newPage();
  try {
    await page.goto("https://hazeyse.nyehandel.se" + s, { waitUntil: "domcontentloaded", timeout: 60000 });
    await sleep(9000);
    for (let i = 0; i < 6; i++) { await page.mouse.wheel(0, 2500); await sleep(600); }
    const hrefs = await page.evaluate(() => [...document.querySelectorAll("a[href*='/sv/products/']")].map(a => ({ h: new URL(a.href).pathname + new URL(a.href).search, t: (a.textContent || "").replace(/\s+/g, " ").trim().slice(0, 60) })));
    const final = page.url();
    hrefs.filter(x => FAM.test(x.h)).forEach(x => { (links[x.h] = links[x.h] || { from: new Set(), text: x.t }).from.add(s); });
    console.log(s, "->", final.replace("https://hazeyse.nyehandel.se", ""), hrefs.length, "links");
  } catch (e) { console.log(s, "ERR", e.message.slice(0, 120)); }
  await ctx.close();
}
const res = [];
for (const [h, v] of Object.entries(links)) {
  const ctx = await mk(); const page = await ctx.newPage();
  let r = { href: h, from: [...v.from], text: v.text };
  try {
    const resp = await page.goto("https://hazeyse.nyehandel.se" + h, { waitUntil: "domcontentloaded", timeout: 60000 });
    r.status = resp && resp.status();
    let x = null;
    for (let i = 0; i < 30; i++) {
      await sleep(500);
      x = await page.evaluate(() => ({ final: location.pathname + location.search, h1: (document.querySelector("h1") || {}).textContent?.trim().slice(0, 70), station: !!document.querySelector(".hz8-pp"), cards: [...document.querySelectorAll(".hz8-pc")].map(c => c.getAttribute("aria-label")) }));
      if (x.cards.length && i > 8) break;
    }
    Object.assign(r, x);
  } catch (e) { r.err = e.message.slice(0, 120); }
  console.log(JSON.stringify(r));
  res.push(r);
  await ctx.close();
}
await b.close();
fs.mkdirSync(path.join(DIR, "run"), { recursive: true });
fs.writeFileSync(path.join(DIR, `run/entries-${TAG}-${W}.json`), JSON.stringify(res, null, 2));
