// Tid till köpdel och till paketkort (2026-12-11), levererad sajt utan
// ?preview=. Valfri nätverksstrypning (THROTTLE=1: ~4G, 150 ms RTT,
// 1,6 Mbit/s). Läser bara. Skriver run/timing-<tag>-<W>.json.
import { chromium } from "playwright"; import fs from "node:fs"; import path from "node:path";
const DIR = path.dirname(new URL(import.meta.url).pathname);
const TAG = process.argv[2] || "fore", W = +(process.env.W || 393), RUNS = +(process.env.RUNS || 2);
const PAGES = (process.env.PAGES || "/sv/products/magic-sauce-50-5g,/sv/products/nano11-5g,/sv/products/d10-5g,/sv/products/high-life-5g,/sv/products/vape-magic-sauce-magic-farmers-2ml").split(",");
const b = await chromium.launch({ channel: "chrome", headless: true });
const out = [];
for (let run = 0; run < RUNS; run++) for (const p of PAGES) {
  const m = W < 768;
  const ctx = await b.newContext({ viewport: { width: W, height: 860 }, isMobile: m, hasTouch: m });
  const page = await ctx.newPage();
  if (process.env.THROTTLE) { const c = await ctx.newCDPSession(page); await c.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 200000, uploadThroughput: 90000 }); }
  const fetches = [];
  page.on("requestfinished", rq => { const u = rq.url(); if (/pack-blandbart|product\/state/.test(u)) fetches.push(u.replace("https://hazeyse.nyehandel.se", "")); });
  await page.addInitScript(() => {
    const t0 = performance.now(); window.__tm = {};
    const mo = new MutationObserver(() => {
      if (!window.__tm.station && document.querySelector(".hz8-pp")) window.__tm.station = Math.round(performance.now() - t0);
      if (!window.__tm.cards && document.querySelector(".hz8-pc")) window.__tm.cards = Math.round(performance.now() - t0);
    });
    document.addEventListener("DOMContentLoaded", () => mo.observe(document.body, { childList: true, subtree: true }));
  });
  await page.goto("https://hazeyse.nyehandel.se" + p, { waitUntil: "domcontentloaded", timeout: 90000 });
  await page.waitForFunction(() => window.__tm && window.__tm.cards, null, { timeout: 60000 }).catch(() => {});
  const r = await page.evaluate(() => window.__tm);
  const rec = { run, path: p, ...r, gap: r.cards && r.station ? r.cards - r.station : null, stateCalls: fetches.filter(u => /state/.test(u)).length, packPages: fetches.filter(u => /blandbart/.test(u)).length };
  console.log(JSON.stringify(rec)); out.push(rec);
  await ctx.close();
}
await b.close();
fs.mkdirSync(path.join(DIR, "run"), { recursive: true });
fs.writeFileSync(path.join(DIR, `run/timing-${TAG}${process.env.THROTTLE ? "-4g" : ""}-${W}.json`), JSON.stringify(out, null, 2));
