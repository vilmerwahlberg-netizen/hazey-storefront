// Upprepade laddningar (2026-12-11): visas paketkorten VARJE gång, och vad
// svarar paketförfrågningarna (product/state för paketartikeln och
// paketsidans HTML) när de inte gör det? Levererad sajt utan ?preview=,
// egen session per laddning. Läser bara. Skriver run/repeat-<tag>-<W>.json.
import { chromium } from "playwright"; import fs from "node:fs"; import path from "node:path";
const DIR = path.dirname(new URL(import.meta.url).pathname);
const TAG = process.argv[2] || "fore", W = +(process.env.W || 393), N = +(process.env.N || 6);
const PAGES = (process.env.PAGES || "/sv/products/magic-sauce-50-5g,/sv/products/nano11-5g,/sv/products/d10-5g,/sv/products/high-life-5g").split(",");
const b = await chromium.launch({ channel: "chrome", headless: true });
const out = [];
for (let i = 0; i < N; i++) for (const p of PAGES) {
  const m = W < 768;
  const ctx = await b.newContext({ viewport: { width: W, height: 860 }, isMobile: m, hasTouch: m });
  const page = await ctx.newPage(); const net = [];
  page.on("response", r => { const u = r.url(); if (/pack-blandbart|product\/state/.test(u)) net.push({ u: u.replace("https://hazeyse.nyehandel.se", "").slice(0, 70), s: r.status(), body: /state/.test(u) ? (r.request().postData() || "").match(/product_id":(\d+)/)?.[1] : null }); });
  page.on("requestfailed", r => { const u = r.url(); if (/pack-blandbart|product\/state/.test(u)) net.push({ u: u.replace("https://hazeyse.nyehandel.se", "").slice(0, 70), s: "failed:" + (r.failure() || {}).errorText }); });
  const t0 = Date.now();
  await page.goto("https://hazeyse.nyehandel.se" + p, { waitUntil: "domcontentloaded", timeout: 90000 }).catch(e => net.push({ s: "goto " + e.message.slice(0, 60) }));
  await page.locator(".hz8-pp").first().waitFor({ timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(8000);
  const r = await page.evaluate(() => ({ station: !!document.querySelector(".hz8-pp"), cards: document.querySelectorAll(".hz8-pc").length, sw: document.documentElement.scrollWidth, w: innerWidth }));
  const rec = { i, path: p, ms: Date.now() - t0, ...r, bad: net.filter(x => x.s !== 200), net };
  console.log(JSON.stringify({ i, p, cards: r.cards, station: r.station, overflow: r.sw > r.w, bad: rec.bad, n: net.length }));
  out.push(rec); await ctx.close();
}
await b.close();
fs.mkdirSync(path.join(DIR, "run"), { recursive: true });
fs.writeFileSync(path.join(DIR, `run/repeat-${TAG}-${W}.json`), JSON.stringify(out, null, 2));
