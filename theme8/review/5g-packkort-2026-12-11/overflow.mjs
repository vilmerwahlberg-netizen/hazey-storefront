// Sidledsscroll vid 393 (2026-12-11): vilka element går utanför viewporten
// på D10 (och övriga) i kortläget och med 3-/5-pack valt. Läser bara.
import { chromium } from "playwright";
const W = +(process.env.W || 393);
const PAGES = (process.env.PAGES || "/sv/products/d10-5g,/sv/products/magic-sauce-50-5g,/sv/products/nano11-5g,/sv/products/high-life-5g").split(",");
const b = await chromium.launch({ channel: "chrome", headless: true });
const probe = p => p.evaluate(() => {
  const vw = innerWidth, out = [];
  document.querySelectorAll("body *").forEach(e => { const r = e.getBoundingClientRect(); if (r.width && r.right > vw + 1 && getComputedStyle(e).position !== "fixed") out.push({ el: e.tagName.toLowerCase() + "." + String(e.className).split(" ").slice(0, 2).join("."), right: Math.round(r.right), w: Math.round(r.width), txt: (e.textContent || "").trim().slice(0, 40) }); });
  return { sw: document.documentElement.scrollWidth, vw, out: out.slice(0, 12) };
});
for (const path of PAGES) {
  const ctx = await b.newContext({ viewport: { width: W, height: 852 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Mobile Safari/537.36" });
  const p = await ctx.newPage();
  await p.goto("https://hazeyse.nyehandel.se" + path, { waitUntil: "domcontentloaded", timeout: 90000 });
  try { await p.getByRole("button", { name: "Godkänn alla" }).click({ timeout: 5000 }); } catch {}
  await p.locator(".hz8-pc").first().waitFor({ timeout: 60000 }).catch(() => {}); await p.waitForTimeout(2500);
  const a = await probe(p);
  let c3 = null, c5 = null;
  if (await p.locator('.hz8-pc[data-qty="3"]:not([aria-disabled="true"])').count()) { await p.locator('.hz8-pc[data-qty="3"]').click(); await p.waitForTimeout(800); c3 = await probe(p); }
  if (await p.locator('.hz8-pc[data-qty="5"]:not([aria-disabled="true"])').count()) { await p.locator('.hz8-pc[data-qty="5"]').click(); await p.waitForTimeout(800); c5 = await probe(p); }
  console.log(path, JSON.stringify({ initial: a, p3: c3, p5: c5 }));
  await ctx.close();
}
await b.close();
