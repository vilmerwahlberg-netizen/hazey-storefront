// Trustpilot i heron: iframens mått och vad widgeten faktiskt visar.
//   MODE=external node tp.mjs  (annars lokal build som i hero.mjs)
import { chromium } from "playwright"; import fs from "node:fs"; import path from "node:path";
const DIR = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(DIR, "../../.."), DIST = path.join(ROOT, "dist/theme8");
const EXT = process.env.MODE === "external";
const SIZES = (process.argv[2] || "393x852,768x1024,1440x1080,1920x1080").split(",").map(s => s.split("x").map(Number));
// Utan site isolation: Playwrights emulerade deviceScaleFactor skalar annars
// iframes från andra domäner (Trustpilot) fel -- widgeten ser halva sin
// storlek och visar bara "Utmärkt". Verifierat 2026-12-11; ett testfel.
const b = await chromium.launch({ channel: "chrome", headless: true, args: ["--disable-site-isolation-trials", "--disable-features=IsolateOrigins,site-per-process"] }); const out = [];
for (const [W, H] of SIZES) {
  const m = W < 768;
  const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: m, hasTouch: m, deviceScaleFactor: 2, locale: "sv-SE" });
  if (!EXT) await ctx.route(/vilmerwahlberg-netizen\.github\.io\/hazey-storefront\/theme8\/([^?#]+)/, r => {
    const f = path.join(DIST, decodeURIComponent(new URL(r.request().url()).pathname.replace(/^\/hazey-storefront\/theme8\//, "")));
    return fs.existsSync(f) ? r.fulfill({ path: f }) : r.continue();
  });
  const p = await ctx.newPage();
  await p.goto("https://hazeyse.nyehandel.se/", { waitUntil: "domcontentloaded" });
  await p.waitForSelector(".hz8-hero h1", { timeout: 60000 });
  await p.locator("button.cc-secondary").first().click({ timeout: 8000 }).catch(() => {});
  await p.waitForTimeout(6000);
  const r = await p.evaluate(() => {
    const w = document.querySelector(".hz8-hero__tp-widget"), f = w && w.querySelector("iframe");
    const R = e => { if (!e) return null; const b = e.getBoundingClientRect(); return { x: Math.round(b.left), w: Math.round(b.width), h: Math.round(b.height) }; };
    return { widget: R(w), iframe: R(f), styleW: f && f.style.width, tp: R(document.querySelector(".hz8-hero__tp")), copy: R(document.querySelector(".hz8-hero__copy")), actions: R(document.querySelector(".hz8-hero__actions")), ovf: document.documentElement.scrollWidth - innerWidth };
  });
  const fr = p.frames().find(f => /trustpilot/.test(f.url()));
  r.text = fr ? (await fr.evaluate(() => [...document.querySelectorAll("body *")].filter(e => e.offsetParent !== null && e.children.length === 0 && e.textContent.trim()).map(e => e.textContent.trim()).join(" | ")).catch(e => "ERR " + e.message)) : "ingen iframe";
  r.hidden = fr ? await fr.evaluate(() => [...document.querySelectorAll("body *")].filter(e => e.offsetParent === null && e.children.length === 0 && e.textContent.trim()).map(e => e.textContent.trim()).join(" | ")).catch(() => "") : "";
  Object.assign(r, { W, H }); out.push(r); console.log(JSON.stringify(r));
  const box = await p.locator(".hz8-hero__copy").boundingBox();
  await p.screenshot({ path: path.join(DIR, "run", `tp-${process.env.TAG || "x"}-${W}.png`), clip: { x: 0, y: Math.max(0, box.y), width: Math.min(W, 900), height: Math.min(560, H - box.y) } });
  await ctx.close();
}
await b.close();
