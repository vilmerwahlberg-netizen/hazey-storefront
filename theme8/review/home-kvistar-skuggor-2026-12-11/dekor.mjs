// Kvistar och skuggor A-C (2026-12-11). Samma scrollpositioner före/efter:
//   bs: Bästsäljares överkant - 24 px, ser: serieremsans överkant - 260 px
//   (mobil: - 120 px). MODE=external: aktiva sajten. Annars Theme 8-filer
//   från den lokala builden. Läser bara.
import { chromium } from "playwright"; import fs from "node:fs"; import path from "node:path"; import { execFileSync } from "node:child_process";
const DIR = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(DIR, "../../.."), DIST = path.join(ROOT, "dist/theme8");
const EXT = process.env.MODE === "external", TAG = process.argv[2] || "efter";
const SIZES = (process.argv[3] || "1440x900,1920x1080,2560x1080,3440x1440,768x1024,393x852").split(",").map(s => s.split("x").map(Number));
const b = await chromium.launch({ channel: "chrome", headless: true, args: ["--disable-site-isolation-trials", "--disable-features=IsolateOrigins,site-per-process"] });
const out = [];
for (const [W, H] of SIZES) {
  const m = W < 768;
  const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: m, hasTouch: m, deviceScaleFactor: 1, locale: "sv-SE" });
  if (!EXT) await ctx.route(/vilmerwahlberg-netizen\.github\.io\/hazey-storefront\/theme8\/([^?#]+)/, r => {
    const f = path.join(DIST, decodeURIComponent(new URL(r.request().url()).pathname.replace(/^\/hazey-storefront\/theme8\//, "")));
    return fs.existsSync(f) ? r.fulfill({ path: f }) : r.continue();
  });
  const p = await ctx.newPage();
  await p.goto("https://hazeyse.nyehandel.se/", { waitUntil: "domcontentloaded" });
  await p.waitForSelector(".hz8-bestsellers .hz8-bs-card", { timeout: 60000 });
  await p.locator("button.cc-secondary").first().click({ timeout: 8000 }).catch(() => {});
  // Ladda dekoren (is-decor / is-near sätts vid scroll) och produkterna.
  for (const y of [600, 1400, 2200, 0]) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(700); }
  await p.waitForTimeout(1500);
  const r = { W, H, tag: TAG };
  r.m = await p.evaluate(() => {
    const R = s => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); const cs = getComputedStyle(e); return { l: Math.round(b.left), r: Math.round(b.right), t: Math.round(b.top + scrollY), h: Math.round(b.height), d: cs.display, bg: cs.backgroundImage.slice(0, 60) }; };
    const pe = (s, p) => { const e = document.querySelector(s); return e ? getComputedStyle(e, p).backgroundImage.slice(0, 80) : null; };
    return { bsBranch: R(".hz8-bs-decor__branch"), bsCard: R(".hz8-bs-card"), ssBranch: R(".hz8-sstrip__branch"), ssPanel: R(".hz8-sstrip__panel"), ssShade: R(".hz8-sstrip__shade"), gridBefore: pe(".hz8-products__grid", "::before"), gridAfter: pe(".hz8-products__grid", "::after"), bsShade: R(".hz8-bs-decor__shade"), ovf: document.documentElement.scrollWidth - innerWidth };
  });
  const shots = { bs: await p.evaluate(() => document.querySelector(".hz8-bestsellers").getBoundingClientRect().top + scrollY - 24), ser: await p.evaluate(m => document.querySelector(".hz8-sstrip").getBoundingClientRect().top + scrollY - (m ? 120 : 260), m) };
  r.scroll = {};
  for (const [k, y] of Object.entries(shots)) {
    await p.evaluate(y => scrollTo(0, y), Math.round(y)); await p.waitForTimeout(900);
    r.scroll[k] = await p.evaluate(() => scrollY);
    const png = path.join(DIR, "run", `${TAG}-${k}-${W}x${H}.png`);
    await p.screenshot({ path: png });
    execFileSync("cwebp", ["-quiet", "-q", "84", png, "-o", path.join(DIR, "bilder", `${TAG}-${k}-${W}x${H}.webp`)]); fs.unlinkSync(png);
  }
  out.push(r); console.log(JSON.stringify(r));
  await ctx.close();
}
await b.close();
fs.writeFileSync(path.join(DIR, "run", `${TAG}.json`), JSON.stringify(out, null, 1));
