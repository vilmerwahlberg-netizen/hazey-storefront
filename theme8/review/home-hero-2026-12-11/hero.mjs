// Startsideshero 2026-12-11: mäter linjering, luft, beskärning och fokus.
// MODE=external: aktiva sajten som den är (före). Annars levereras Theme 8-
// filer från GitHub Pages ur den lokala builden (dist/theme8), inklusive
// hembundlen och nya bilder. Läser bara, inget i varukorgen.
//   node hero.mjs <tag> [WxH,...]
import { chromium } from "playwright"; import fs from "node:fs"; import path from "node:path"; import { execFileSync } from "node:child_process";
const DIR = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(DIR, "../../..");
const DIST = path.join(ROOT, "dist/theme8"), EXT = process.env.MODE === "external";
const TAG = process.argv[2] || "efter";
const SIZES = (process.argv[3] || "1440x1080,1920x1080,2560x1080,3440x1440,1024x768,393x852").split(",").map(s => { const [wh, d] = s.split("@"); return [...wh.split("x").map(Number), Number(d || 0)]; });
// Simulerar den begränsade adminändringen: förladdningsraderna i sidans
// inline-loader byts mot blocks/loader-theme8-dev.html (bara i den här
// webbläsaren; adminfältet är orört). PRELOAD=old behåller adminens gamla.
const LOADER = fs.readFileSync(path.join(ROOT, "theme8/blocks/loader-theme8-dev.html"), "utf8");
const NEW_PRE = LOADER.slice(LOADER.indexOf("    /* Desktop: samma val"), LOADER.indexOf("    heroUrl = BASE"));
// Utan site isolation: Playwrights emulerade deviceScaleFactor skalar annars
// iframes från andra domäner (Trustpilot) fel -- widgeten ser halva sin
// storlek och visar bara "Utmärkt". Verifierat 2026-12-11; ett testfel.
const b = await chromium.launch({ channel: "chrome", headless: true, args: ["--disable-site-isolation-trials", "--disable-features=IsolateOrigins,site-per-process"] });
const out = [];
for (const [W, H, D] of SIZES) {
  const m = W < 768; const dpr = D || (m ? 2 : 1);
  const ctx = await b.newContext({ viewport: { width: W, height: H }, isMobile: m, hasTouch: m, deviceScaleFactor: dpr, locale: "sv-SE" });
  if (!EXT && process.env.PRELOAD !== "old") await ctx.route(/^https:\/\/hazeyse\.nyehandel\.se\/(\?.*)?$/, async r => {
    const res = await r.fetch(); let html = await res.text();
    const a = html.indexOf('var hero = mq("(max-width: 767px)")'), z = html.indexOf("heroUrl = BASE", a);
    if (a < 0 || z < 0) throw new Error("adminens förladdning hittades inte");
    html = html.slice(0, a) + NEW_PRE.trim() + "\n    " + html.slice(z);
    return r.fulfill({ response: res, body: html });
  });
  if (!EXT) await ctx.route(/vilmerwahlberg-netizen\.github\.io\/hazey-storefront\/theme8\/([^?#]+)/, r => {
    const rel = decodeURIComponent(new URL(r.request().url()).pathname.replace(/^\/hazey-storefront\/theme8\//, ""));
    const f = path.join(DIST, rel);
    return fs.existsSync(f) ? r.fulfill({ path: f }) : r.continue();
  });
  const p = await ctx.newPage(); const imgs = [];
  p.on("response", r => { const u = r.url(); if (/hero[^/]*\.webp/.test(u)) imgs.push(u.replace(/^.*\/assets\//, "") + (r.request().resourceType() === "other" || /preload/.test(r.request().headers()["purpose"] || "") ? " [preload]" : "")); });
  await p.goto("https://hazeyse.nyehandel.se/", { waitUntil: "domcontentloaded" });
  await p.waitForSelector(".hz8-hero h1", { timeout: 60000 });
  await p.waitForSelector(".hz8-bestsellers__grid > *", { timeout: 60000 }).catch(() => {});
  await p.waitForTimeout(3500);
  // Cookiebannern fångar fokus och täcker bilden: neka i den tillfälliga profilen.
  await p.locator("button.cc-secondary, button:has-text('Neka alla')").first().click({ timeout: 4000 }).catch(() => {});
  await p.waitForTimeout(600);
  const r = await p.evaluate(() => {
    const R = s => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return { x: Math.round(b.left), y: Math.round(b.top), w: Math.round(b.width), h: Math.round(b.height), r: Math.round(b.right), b: Math.round(b.bottom) }; };
    const ph = document.querySelector(".hz8-hero__photo"); const photo = ph && getComputedStyle(ph).display !== "none" ? ph : document.querySelector(".hz8-hero__background");
    const cs = getComputedStyle(photo);
    const h1 = document.querySelector(".hz8-hero h1"); const lines = h1 ? Math.round(h1.getBoundingClientRect().height / parseFloat(getComputedStyle(h1).lineHeight)) : 0;
    const lede = document.querySelector(".hz8-hero__lede");
    const ledeLines = lede ? Math.round(lede.getBoundingClientRect().height / parseFloat(getComputedStyle(lede).lineHeight)) : 0;
    const cta = [...document.querySelectorAll(".hz8-hero__actions a")].map(a => { const s = getComputedStyle(a); return { text: a.textContent.trim(), href: a.getAttribute("href"), padL: s.paddingLeft, padR: s.paddingRight, h: Math.round(a.getBoundingClientRect().height), font: s.fontSize }; });
    return {
      header: R("#store-header .main") || R("#store-header"), hero: R(".hz8-hero"), inner: R(".hz8-hero__inner"),
      h1: R(".hz8-hero h1"), h1Font: h1 && getComputedStyle(h1).fontSize, h1Lines: lines,
      lede: R(".hz8-hero__lede"), ledeFont: lede && getComputedStyle(lede).fontSize, ledeLines,
      tp: R(".hz8-hero__tp-widget"), actions: R(".hz8-hero__actions"), primary: R(".hz8-hero__primary"), secondary: R(".hz8-hero__secondary"),
      micro: R(".hz8-hero__microtrust"), microFirst: R(".hz8-hero__microtrust span"), shelf: R(".hz8-hero__shelf"),
      bsTitle: R(".hz8-bestsellers__title"), bsCard: R(".hz8-bestsellers__grid > *"),
      bg: { image: cs.backgroundImage.replace(/^.*\/assets\/|"\).*$/g, "").slice(0, 80), size: cs.backgroundSize, pos: cs.backgroundPosition },
      cta, overflowX: document.documentElement.scrollWidth - window.innerWidth, h1Count: document.querySelectorAll("h1").length
    };
  });
  // Tangentbord: tabba till första CTA och kontrollera synligt fokus.
  r.focus = [];
  await p.evaluate(() => { const h = document.querySelector(".hz8-hero__lede"); h.tabIndex = -1; h.focus(); });
  for (let i = 0; i < 12 && r.focus.length < 2; i++) {
    await p.keyboard.press("Tab");
    const f = await p.evaluate(() => { const a = document.activeElement; if (!a || !a.closest(".hz8-hero__actions")) return null; const s = getComputedStyle(a); return { text: a.textContent.trim(), fv: a.matches(":focus-visible"), outline: s.outlineStyle + " " + s.outlineWidth + " " + s.outlineColor }; });
    if (f) r.focus.push(f);
  }
  await p.evaluate(() => { document.activeElement && document.activeElement.blur(); window.scrollTo(0, 0); });
  await p.waitForTimeout(300);
  // Kontrast: dölj texten, fotografera bakgrunden och mät ljusaste punkten
  // (95:e percentilen) bakom varje textblock mot #fff8ee.
  // Textradernas faktiska rutor (Range.getClientRects), inte blockets bredd.
  const lineBoxes = await p.evaluate(() => { const o = {}; for (const [k, s] of [["h1", ".hz8-hero h1"], ["lede", ".hz8-hero__lede"], ["micro", ".hz8-hero__microtrust"]]) { const e = document.querySelector(s); if (!e) continue; const rg = document.createRange(); rg.selectNodeContents(e); o[k] = [...rg.getClientRects()].filter(b => b.width > 4 && b.height > 4).map(b => ({ x: Math.round(b.left), y: Math.round(b.top), w: Math.round(b.width), h: Math.round(b.height) })); } return o; });
  await p.addStyleTag({ content: ".hz8-hero__copy *{visibility:hidden!important}.hz8-hero__inner::before{visibility:visible}" });
  await p.waitForTimeout(150);
  const shot = (await p.screenshot()).toString("base64");
  r.contrast = await p.evaluate(async ({ shot, boxes, dpr }) => {
    const img = new Image(); img.src = "data:image/png;base64," + shot; await img.decode();
    const c = document.createElement("canvas"); c.width = img.width; c.height = img.height; const g = c.getContext("2d"); g.drawImage(img, 0, 0);
    const lin = v => { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); };
    const Lt = .2126 * lin(255) + .7152 * lin(248) + .0722 * lin(238);
    const res = {};
    for (const [k, bs] of Object.entries(boxes)) {
      const ls = [];
      for (const b of [].concat(bs || [])) {
        if (!b || b.w < 2) continue;
        const d = g.getImageData(Math.max(0, b.x * dpr), Math.max(0, b.y * dpr), b.w * dpr, b.h * dpr).data;
        for (let i = 0; i < d.length; i += 16) ls.push(.2126 * lin(d[i]) + .7152 * lin(d[i + 1]) + .0722 * lin(d[i + 2]));
      }
      if (!ls.length) continue;
      ls.sort((a, b) => a - b); const p95 = ls[Math.floor(ls.length * .95)];
      res[k] = +((Lt + .05) / (p95 + .05)).toFixed(2);
    }
    return res;
  }, { shot, dpr, boxes: { h1: lineBoxes.h1, lede: lineBoxes.lede, tp: r.tp, micro: lineBoxes.micro } });
  await p.evaluate(() => document.querySelectorAll("style").forEach(s => { if (s.textContent.includes("visibility:hidden!important")) s.remove(); }));
  r.photoSrc = await p.evaluate(() => { const e = document.querySelector(".hz8-hero__photo"); return e && getComputedStyle(e).display !== "none" ? getComputedStyle(e).backgroundImage.replace(/^.*\/assets\/|"\).*$/g, "") : null; });
  r.preloadLink = await p.evaluate(() => [...document.querySelectorAll("link[rel=preload][as=image]")].map(l => l.href.replace(/^.*\/assets\//, "")));
  Object.assign(r, { W, H, dpr, tag: TAG, imgs: [...new Set(imgs)] });
  const png = path.join(DIR, "run", `${TAG}-${W}x${H}${D ? "@" + D : ""}.png`);
  await p.screenshot({ path: png });
  execFileSync("cwebp", ["-quiet", "-q", "86", png, "-o", path.join(DIR, "bilder", `${TAG}-${W}x${H}${D ? "@" + D : ""}.webp`)]);
  fs.unlinkSync(png);
  out.push(r); console.log(JSON.stringify(r));
  await ctx.close();
}
await b.close();
fs.writeFileSync(path.join(DIR, "run", `${TAG}.json`), JSON.stringify(out, null, 1));
