// Produkt-FAQ (2026-12-11): aktiva sajten utan ?preview=, men temabundlen
// (hazey-theme8.css/.min.js) levereras från den lokala builden (dist/theme8).
// Läser bara: inget läggs i varukorgen, ingen order. Usage:
//   node probe.mjs <tag> [widths] [only-keys]
import { chromium } from "playwright"; import fs from "node:fs"; import path from "node:path"; import { execFileSync } from "node:child_process";
const DIR = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(DIR, "../../..");
const BUILD = process.env.BUILD || path.join(ROOT, "dist/theme8");
const TAG = process.argv[2] || "kandidat";
const WIDTHS = (process.argv[3] || "1440").split(",").map(Number);
const ONLY = process.argv[4] ? process.argv[4].split(",") : null;
const SHOTS = process.env.SHOTS === "1";
export const PAGES = {
  "ms-2ml": "/sv/products/vape-magic-sauce-magic-farmers-2ml", "ms-5ml": "/sv/products/magic-sauce-vape-5ml", "ms-cart": "/sv/products/cart-magic-sauce-magic-farmers-1ml",
  "d10-2ml": "/sv/products/d10-vape-magic-farmers", "hero-core": "/sv/products/thc-x-vape-hero-core-2ml", "thcba": "/sv/products/thcba-vape-faraoh-2ml",
  "thcb": "/sv/products/thc-b-vape-faraoh-1ml", "cookies-dual": "/sv/products/cookies-cbd-vape-adios-mother-f-miami-mint", "cookies-cart": "/sv/products/cbd-510-cart-cookies-1ml",
  "cbdgroup-h4cbd": "/sv/products/h4cbd-vape-cbd-group-2ml", "cbdgroup-thcv": "/sv/products/thcv-vape-cbd-group-2ml", "canapuff-cbn": "/sv/products/cbn-vape-canapuff-1ml",
  "canntropy-thcv": "/sv/products/thcv-vape-canntropy-1ml", "euphoria": "/sv/products/thcv-vape-euphoria-2ml", "hazey-cbd": "/sv/products/cbd-vape-1ml-46-hazey",
  "mf-cbdcbn": "/sv/products/cbd-vape-cbn-vape-magic-farmers",
  "ms-5g": "/sv/products/magic-sauce-50-5g", "ms-5g-pack3": "/sv/products/magic-sauce-50-5g-3-pack-blandbart", "nano11": "/sv/products/nano11-5g", "d10-5g": "/sv/products/d10-5g",
  "high-life": "/sv/products/high-life-5g", "el-gringo": "/sv/products/el-gringo-hash-strawberry-shortcake-5g",
  "mf-buds": "/sv/products/h4cbd-buds-30-kusher-kush-magic-farmers-5-gram", "mf-hash": "/sv/products/hash-cbn-yellowstone-5-gram",
  "cookies-buds": "/sv/products/cbd-30-long-island-35g", "cookies-hash": "/sv/products/cbd-hash-london-pound-cake-100g", "roulette": "/sv/products/cbd-buds-10-gram-russian-roulette",
  "old-pack": "/sv/products/ms-30-2ml-3-pack",
  "cookies-dual-cm": "/sv/products/cookies-dual-chamber-cbd-vape-cereal-milk-london-pound-cake", "cookies-dual-ts": "/sv/products/cookies-cbd-vape-dual-chamber-triple-scoop-apples-bananas",
  "hbomb": "/sv/products/hash-h4cbd-20-cbn-20-h-bomb-5-gram", "malibu": "/sv/products/cbn-buds-malibu-skittelz",
  "bat-m4": "/sv/products/ccell-m4-penna", "bat-m3plus": "/sv/products/ccell-m3-plus-vape-batteri-510", "battery": "/sv/products/ccell-palm-pro-vape-batteri-510-ganga",
  "bat-m3b": "/sv/products/ccell-m3b-vape-batteri-510", "bat-fino": "/sv/products/ccell-fino-vape-batteri-510", "bat-sandwave": "/sv/products/ccell-sandwave-vape-batteri-510",
  "bat-stylo": "/sv/products/ccell-stylo-vape-batteri-510", "kit": "/sv/products/startpaket-magic-sauce-batteri",
  "ms-2ml-pack3": "/sv/products/vape-magic-sauce-magic-farmers-2ml?hz8-pack=3", "nano11-pack5": "/sv/products/nano11-5g?hz8-pack=5"
};
const b = await chromium.launch({ channel: "chrome", headless: true });
const out = [];
for (const W of WIDTHS) for (const [k, route] of Object.entries(PAGES)) {
  if (ONLY && !ONLY.includes(k)) continue;
  const m = W < 768;
  const ctx = await b.newContext({ viewport: { width: W, height: m ? 852 : 1000 }, isMobile: m, hasTouch: m, deviceScaleFactor: m ? 2 : 1, locale: "sv-SE" });
  if (BUILD !== "external") {
    await ctx.route(/theme8\/hazey-theme8\.css/, r => r.fulfill({ path: path.join(BUILD, "hazey-theme8.css"), contentType: "text/css" }));
    await ctx.route(/theme8\/hazey-theme8\.min\.js/, r => r.fulfill({ path: path.join(BUILD, "hazey-theme8.min.js"), contentType: "application/javascript" }));
  }
  await ctx.route(/google-analytics|googletagmanager|facebook|hotjar|clarity\.ms|tiktok/, r => r.abort());
  const p = await ctx.newPage(); const errors = [];
  const served = []; p.on("response", r => { if (/theme8\/hazey-theme8\.min\.js/.test(r.url())) served.push(r.url()); });
  p.on("pageerror", e => errors.push(String(e).slice(0, 200)));
  const rec = { k, W, route };
  try {
    await p.goto("https://hazeyse.nyehandel.se" + route, { waitUntil: "domcontentloaded", timeout: 90000 });
    try { await p.getByRole("button", { name: "Godkänn alla" }).click({ timeout: 5000 }); } catch { }
    await p.locator(".hz8-pp").first().waitFor({ timeout: 60000 });
    await p.waitForTimeout(4500);
    Object.assign(rec, await p.evaluate(() => {
      const n = s => (s || "").replace(/\s+/g, " ").trim();
      const authored = document.querySelector("#hz8-pcx-faq");
      const generic = document.querySelector(".hz8-acc--faq");
      const items = authored ? [...authored.querySelectorAll(".hz8-pcx-faq__item")].map(d => ({ q: n(d.querySelector("h3")?.textContent), a: n(d.querySelector(".hz8-pcx-faq__a")?.textContent), hidden: d.hidden }))
        : generic ? [...generic.querySelectorAll(".hz8-acc__faq li")].map(li => ({ q: n(li.querySelector("h3")?.textContent), a: n(li.querySelector("p")?.textContent) })) : [];
      const ld = [...document.querySelectorAll('script[type="application/ld+json"]')].map(s => { try { return JSON.parse(s.textContent)["@type"]; } catch (e) { return "?"; } });
      return {
        mode: authored ? "authored" : generic ? "generic" : "none",
        heading: n((authored?.querySelector("h2") || generic?.querySelector("h2"))?.textContent),
        faqBlocks: document.querySelectorAll("#hz8-pcx-faq, .hz8-acc--faq").length,
        items, ld, faqPageLd: ld.includes("FAQPage"),
        buy: !!document.querySelector(".hz8-pp button, .hz8-pp [type=submit]"),
        strainsInStation: document.querySelectorAll(".hz8-pp__strains [role=radio], .hz8-pp__strains button").length,
        leak: /intern|faktakontroll|behöver bekräftas|TODO|undefined|null|\{[a-z]+\}|Hela vårt sortiment|THC-halten|labbtestade/i.test(items.map(i => i.q + " " + i.a).join(" ")),
        banned: (items.map(i => i.q + " " + i.a).join(" ").match(/effekt|14 dagar|cirka 38 %|kontrollera att batteriet passar/i) || [null])[0],
        overflowX: document.documentElement.scrollWidth - window.innerWidth
      };
    }));
    // Tangentbord: första frågan (authored) öppnas/stängs med Enter.
    if (rec.mode === "authored") {
      const s = p.locator("#hz8-pcx-faq .hz8-pcx-faq__item > summary").first();
      await s.focus(); await p.keyboard.press("Enter"); await p.waitForTimeout(150);
      const o1 = await p.evaluate(() => document.querySelector("#hz8-pcx-faq .hz8-pcx-faq__item").open);
      await p.keyboard.press("Enter"); await p.waitForTimeout(150);
      const o2 = await p.evaluate(() => document.querySelector("#hz8-pcx-faq .hz8-pcx-faq__item").open);
      rec.keyboard = o1 === true && o2 === false;
      rec.focusKept = await p.evaluate(() => !!document.activeElement.closest("#hz8-pcx-faq"));
      rec.focusVisible = await p.evaluate(() => { const a = document.activeElement, cs = getComputedStyle(a); return a.matches(":focus-visible") && cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0; });
    } else if (rec.mode === "generic") {
      const s = p.locator(".hz8-acc--faq > summary"); await s.focus(); await p.keyboard.press("Enter"); await p.waitForTimeout(200);
      rec.keyboard = await p.evaluate(() => document.querySelector(".hz8-acc--faq").open);
      rec.focusVisible = await p.evaluate(() => { const a = document.activeElement, cs = getComputedStyle(a); return a.matches(":focus-visible") && cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0; });
    }
    // Länkar i svaren: synligt fokus via Tab.
    {
      const sel = rec.mode === "authored" ? "#hz8-pcx-faq .hz8-pcx-faq__a a" : ".hz8-acc--faq .hz8-acc__faq a";
      if (rec.mode === "authored") await p.evaluate(() => document.querySelectorAll("#hz8-pcx-faq .hz8-pcx-faq__item").forEach(d => d.open = true));
      const n = await p.locator(sel).count();
      if (n) { await p.locator(sel).first().focus(); await p.keyboard.press("Shift+Tab"); await p.keyboard.press("Tab");
        rec.linkFocusVisible = await p.evaluate(() => { const a = document.activeElement, cs = getComputedStyle(a); return a.tagName === "A" && a.matches(":focus-visible") && ((cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0) || cs.boxShadow !== "none"); }); }
      if (rec.mode === "authored") await p.evaluate(() => document.querySelectorAll("#hz8-pcx-faq .hz8-pcx-faq__item").forEach(d => d.open = false));
    }
    // Strainval i köpdelen: välj ett annat valbart värde; köpknappen och
    // FAQ-blocket ska finnas kvar och valet ska ha bytts.
    const opts = p.locator('.hz8-pp__tile[aria-pressed="false"]:not([aria-disabled="true"]):not(.is-out)');
    if (await p.locator(".hz8-pp--pack").count()) rec.strainSwitch = { skipped: "paketläge: strains väljs per plats (packs.mjs)" };
    else if (await opts.count() > 0) {
      const before = await p.evaluate(() => document.querySelector('.hz8-pp__tile[aria-pressed="true"] .hz8-pp__tile-name')?.textContent.trim());
      await opts.first().scrollIntoViewIfNeeded(); await opts.first().click(); await p.waitForTimeout(900);
      rec.strainSwitch = await p.evaluate((b) => ({ family: document.querySelector("#hz8-pcx-faq h2, .hz8-acc--faq h2")?.textContent.trim(), first: document.querySelector("#hz8-pcx-faq h3, .hz8-acc__faq h3")?.textContent.trim(), before: b, after: document.querySelector('.hz8-pp__tile[aria-pressed="true"] .hz8-pp__tile-name')?.textContent.trim(), buy: !!document.querySelector(".hz8-pp button:not([disabled])"), faq: document.querySelectorAll("#hz8-pcx-faq, .hz8-acc--faq").length, items: document.querySelectorAll("#hz8-pcx-faq .hz8-pcx-faq__item, .hz8-acc--faq li").length }), before);
      rec.strainSwitch.sameFamily = rec.strainSwitch.first === rec.items[0]?.q && rec.strainSwitch.items === rec.items.length;
    }
    if (SHOTS) {
      const sel = rec.mode === "authored" ? "#hz8-pcx-faq" : ".hz8-acc--faq";
      if (rec.mode === "authored") await p.evaluate(() => { const d = document.querySelectorAll("#hz8-pcx-faq .hz8-pcx-faq__item"); if (d[0]) d[0].open = true; if (d[1]) d[1].open = true; });
      else await p.evaluate(() => { document.querySelector(".hz8-acc--faq").open = true; });
      await p.waitForTimeout(300);
      const png = path.join(DIR, "bilder", `${k}-${TAG}-${W}.png`);
      await p.locator(sel).screenshot({ path: png });
      execFileSync("cwebp", ["-quiet", "-q", "80", png, "-o", png.replace(/\.png$/, ".webp")]); fs.unlinkSync(png);
    }
  } catch (e) { rec.error = String(e).slice(0, 200); }
  rec.errors = errors; rec.bundle = served[0] || null;
  rec.bundleHasFaq = rec.bundle ? await p.evaluate(() => !!(window.HZ8 && HZ8.pdpFaq && HZ8.pdpFaq.family(237))).catch(() => null) : null;
  out.push(rec); console.log(k, W, rec.mode, rec.items?.length, rec.error || "", errors.length ? "ERR:" + errors[0] : "");
  await ctx.close();
}
await b.close();
fs.mkdirSync(path.join(DIR, "run"), { recursive: true });
fs.writeFileSync(path.join(DIR, "run", `probe-${TAG}-${WIDTHS.join("_")}.json`), JSON.stringify(out, null, 1));
