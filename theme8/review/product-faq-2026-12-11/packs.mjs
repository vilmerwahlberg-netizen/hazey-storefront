// Paket- och navigeringstest (2026-12-11, omgång 2). Aktiva sajten med den
// lokala temabundlen. Läser bara: inget läggs i varukorgen, ingen order.
//  A. Växla 1 st / 3-pack / 5-pack: valt paket, antal val, pris, köpknapp.
//  B. Paket + strain väljs direkt när köpdelen visas, innan FAQ-mallen
//     byggts om efter loadState -- valen ska finnas kvar efteråt.
//  C. Bakåt/framåt mellan två familjer: rätt FAQ efter varje steg.
import { chromium } from "playwright"; import fs from "node:fs"; import path from "node:path";
const DIR = path.dirname(new URL(import.meta.url).pathname), BUILD = path.resolve(DIR, "../../../dist/theme8");
const BASE = "https://hazeyse.nyehandel.se";
const PACK_PAGES = { "ms-2ml": "/sv/products/vape-magic-sauce-magic-farmers-2ml", "thcba": "/sv/products/thcba-vape-faraoh-2ml", "hero-core": "/sv/products/thc-x-vape-hero-core-2ml",
  "ms-5g": "/sv/products/magic-sauce-50-5g", "nano11": "/sv/products/nano11-5g", "high-life": "/sv/products/high-life-5g" };
const W = +(process.argv[2] || 1440), m = W < 768;
const b = await chromium.launch({ channel: "chrome", headless: true });
async function ctxPage() {
  const ctx = await b.newContext({ viewport: { width: W, height: m ? 852 : 1000 }, isMobile: m, hasTouch: m, deviceScaleFactor: m ? 2 : 1, locale: "sv-SE" });
  if (process.env.BUILD !== "external") {
    await ctx.route(/theme8\/hazey-theme8\.css/, r => r.fulfill({ path: path.join(BUILD, "hazey-theme8.css"), contentType: "text/css" }));
    await ctx.route(/theme8\/hazey-theme8\.min\.js/, r => r.fulfill({ path: path.join(BUILD, "hazey-theme8.min.js"), contentType: "application/javascript" }));
  }
  await ctx.route(/google-analytics|googletagmanager|facebook|hotjar|clarity\.ms|tiktok/, r => r.abort());
  // Skydd: inga varukorgsanrop släpps igenom.
  await ctx.route(/frontend-api\/cart/, r => r.request().method() === "GET" ? r.continue() : r.abort());
  const p = await ctx.newPage(); return { ctx, p };
}
async function open(p, route) {
  await p.goto(BASE + route, { waitUntil: "domcontentloaded", timeout: 90000 });
  try { await p.getByRole("button", { name: "Godkänn alla" }).click({ timeout: 5000 }); } catch { }
  await p.locator(".hz8-pp").first().waitFor({ timeout: 60000 });
}
const state = p => p.evaluate(() => {
  const t = s => (document.querySelector(s)?.textContent || "").replace(/\s+/g, " ").trim();
  const cta = document.querySelector(".hz8-pp__cta");
  const on = document.querySelector('.hz8-pc[aria-checked="true"]');
  return { pack: on ? on.dataset.qty : null, packLabel: on ? on.textContent.replace(/\s+/g, " ").trim() : null,
    packs: [...document.querySelectorAll(".hz8-pc")].map(x => x.dataset.qty + (x.getAttribute("aria-disabled") === "true" ? "(av)" : "")),
    strain: t('.hz8-pp__tile[aria-pressed="true"] .hz8-pp__tile-name') || null,
    slots: document.querySelectorAll(".hz8-up:not([hidden]) .hz8-up__slot").length,
    slotsSet: document.querySelectorAll(".hz8-up:not([hidden]) .hz8-up__slot.is-set").length,
    slotVals: [...document.querySelectorAll(".hz8-up:not([hidden]) select[data-upslot]")].map(x => x.value),
    sum: t(".hz8-up:not([hidden]) .hz8-up__sum"), price: t(".hz8-pp__price"), unit: t(".hz8-pp__unit"),
    cta: cta ? { text: cta.textContent.trim(), disabled: cta.disabled || cta.getAttribute("aria-disabled") === "true" } : null,
    faq: document.querySelectorAll("#hz8-pcx-faq, .hz8-acc--faq").length,
    faqFirst: t("#hz8-pcx-faq .hz8-pcx-faq__item h3, .hz8-acc--faq .hz8-acc__faq h3"),
    faqN: document.querySelectorAll("#hz8-pcx-faq .hz8-pcx-faq__item, .hz8-acc--faq .hz8-acc__faq li").length };
});
const out = { W, packs: {}, early: {}, history: null };
for (const [k, route] of Object.entries(PACK_PAGES)) {
  const { ctx, p } = await ctxPage();
  try {
    // B: välj direkt, innan FAQ:n byggts om.
    await open(p, route);
    const packs = p.locator(".hz8-pc");
    await packs.first().waitFor({ timeout: 30000 }).catch(() => {});
    let early = null;
    if (await packs.count() > 1) {
      const tile = p.locator('.hz8-pp__tile[aria-pressed="false"]:not([aria-disabled="true"]):not(.is-out)');
      if (await tile.count()) await tile.first().click().catch(() => {});
      const avail = p.locator('.hz8-pc:not([aria-disabled="true"])');
      if (await avail.count() > 1) { try { await avail.nth(1).click({ timeout: 5000 }); } catch { await avail.nth(1).click({ force: true }); } }
      const sel = p.locator(".hz8-up:not([hidden]) select[data-upslot]");
      await p.waitForTimeout(300);
      await p.evaluate(() => { const s = document.querySelector(".hz8-up:not([hidden]) select[data-upslot]"); if (!s) return; const o = [...s.options].filter(x => x.value && !x.disabled); if (o.length > 1) { s.value = o[o.length - 1].value; s.dispatchEvent(new Event("change", { bubbles: true })); } });
      early = await state(p);
      await p.waitForTimeout(5000);
      out.early[k] = { before: early, after: await state(p) };
    }
    // A: växla mellan alla paket.
    const seq = [];
    for (let i = 0; i < await packs.count(); i++) { const x = packs.nth(i); if (await x.getAttribute("aria-disabled") === "true") { seq.push({ pack: await x.getAttribute("data-qty"), disabled: true }); continue; } await x.scrollIntoViewIfNeeded(); try { await x.click({ timeout: 5000 }); } catch { await x.click({ force: true }); } await p.waitForTimeout(700); seq.push(await state(p)); }
    out.packs[k] = seq;
    console.log(k, seq.map(s => s.disabled ? `${s.pack}:ej i lager` : `${s.pack}:${s.price}|slots ${s.slotsSet}/${s.slots}|${s.sum}|${s.cta && s.cta.text}${s.cta && s.cta.disabled ? "(av)" : ""}|faq${s.faq}`).join(" || "), early ? "early " + JSON.stringify([out.early[k].before.pack, out.early[k].after.pack, out.early[k].before.strain, out.early[k].after.strain, out.early[k].before.slotVals.join("+"), out.early[k].after.slotVals.join("+")]) : "");
  } catch (e) { out.packs[k] = { error: String(e).slice(0, 160) }; console.log(k, "ERR", String(e).slice(0, 120)); }
  await ctx.close();
}
// C: bakåt/framåt.
{
  const { ctx, p } = await ctxPage(), h = [];
  await open(p, PACK_PAGES["ms-2ml"]); await p.waitForTimeout(4500); h.push(["ms-2ml", await state(p)]);
  await open(p, "/sv/products/ccell-m3b-vape-batteri-510"); await p.waitForTimeout(4500); h.push(["bat-m3b", await state(p)]);
  await p.goBack({ waitUntil: "domcontentloaded" }); await p.locator(".hz8-pp").first().waitFor(); await p.waitForTimeout(4500); h.push(["back→ms-2ml", await state(p)]);
  await p.goForward({ waitUntil: "domcontentloaded" }); await p.locator(".hz8-pp").first().waitFor(); await p.waitForTimeout(4500); h.push(["forward→bat-m3b", await state(p)]);
  out.history = h.map(([n, s]) => ({ n, faq: s.faq, first: s.faqFirst, items: s.faqN }));
  console.log(JSON.stringify(out.history));
  await ctx.close();
}
await b.close();
fs.mkdirSync(path.join(DIR, "run"), { recursive: true });
fs.writeFileSync(path.join(DIR, "run", `packs-${process.env.BUILD === "external" ? "extern-" : ""}${W}.json`), JSON.stringify(out, null, 1));
