// TASK 26k – katalogkort för 5 g-baserna i Theme 8-previewn (lokal build), testfönster med aktiva baser.
// Per katalogsida: varje variantkort från basen ska ha rätt format (buds/hasch), variantens egen bild
// och länk /sv/products/<bas>/<variant-id>. Alla köpbara varianter i sidans format ska synas. Ingen korg.
// Kör: VP=393|1440|1920 node cat-klart.mjs
import fs from "node:fs"; import path from "node:path";
import { chromium, ctxFor, open, ready } from "../catalog-reconciliation-2026-11/lib/harness.mjs";
const DIR = path.join(path.dirname(new URL(import.meta.url).pathname), process.env.OUT || "run5g");
fs.mkdirSync(path.join(DIR, "shots"), { recursive: true }); fs.mkdirSync(path.join(DIR, "runs"), { recursive: true });
const BASES = { 278: "magic-sauce-50-5g", 281: "nano11-5g", 284: "d10-5g", 287: "high-life-5g" };
const PAGES = [
  ["ms-buds", "/sv/categories/ms-buds", 278, "buds"], ["ms-hash", "/sv/categories/ms-hash", 278, "hasch"],
  ["nano-buds", "/sv/categories/nano11-blommor", 281, "buds"], ["nano-hash", "/sv/categories/nano11-hash", 281, "hasch"],
  ["d10-buds", "/sv/categories/d10-buds", 284, "buds"], ["d10-hash", "/sv/categories/d10-hash", 284, "hasch"],
  ["hl-buds", "/sv/categories/high-life-buds", 287, "buds"], ["hl-hash", "/sv/categories/high-life-hash", 287, "hasch"]
];
const VP = +(process.env.VP || 1440), MOBILE = VP < 768, SUF = "-" + VP, VH = MOBILE ? 852 : VP >= 1920 ? 1080 : 1000;
const MOBILE_UA = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Mobile Safari/537.36";
const unwrap = u => { const seg = String(u || "").split("?")[0].split("/").pop(); if (/^eyJ/.test(seg)) { try { return JSON.parse(Buffer.from(seg, "base64").toString("utf8")).key; } catch { } } return u; };
const stem = u0 => { const u = unwrap(u0); return u ? decodeURIComponent(String(u).split("?")[0].split("/").pop()).replace(/\.(png|jpe?g|webp)$/i, "").replace(/(-[0-9a-f]{8})+$/, "") : ""; };
const b = await chromium.launch(); const all = {};
for (const [name, route, pid, fmt] of PAGES) {
  const R = all[name] = {};
  const ctx = await ctxFor(MOBILE ? { newContext: o => b.newContext({ ...o, userAgent: MOBILE_UA }) } : b, VP, VH, { which: process.env.WHICH || "external" });
  const p = await open(ctx, route); await ready(p, 3000);
  try { await p.getByRole("button", { name: "Godkänn alla" }).click({ timeout: 2000 }); } catch { }
  try {
    const st = await p.evaluate(async pid => { const x = decodeURIComponent((document.cookie.match(/XSRF-TOKEN=([^;]+)/) || [])[1] || ""); const r = await fetch("/frontend-api/product/state", { method: "POST", credentials: "same-origin", headers: { Accept: "application/json", "Content-Type": "application/json", "X-Requested-With": "XMLHttpRequest", "X-XSRF-TOKEN": x }, body: JSON.stringify({ product_id: pid, variant_ids: [null] }) }); return r.json(); }, pid);
    const P = st.product, imgs = st.images || P.images || [];
    const vs = P.variants.map(v => { const n = (v.option_values || [])[0].name; const im = imgs.find(i => i.id === v.image_id); return { id: v.id, name: n, format: /^Hasch/.test(n) ? "hasch" : "buds", ok: !!v.buyable, img: stem(im && (im.image_url || im.url || im.thumb_url)) }; });
    await p.waitForSelector(`[data-hz8-variant]`, { timeout: 30000 }).catch(() => { });
    await p.waitForTimeout(2500);
    const cards = await p.evaluate(slug => [...document.querySelectorAll(".product-card[data-hz8-variant]")].filter(c => (c.querySelector('a[href*="/products/"]') || {}).href?.includes("/products/" + slug + "/")).map(c => ({ variant: +c.getAttribute("data-hz8-variant"), href: c.querySelector('a[href*="/products/"]').getAttribute("href"), name: (c.querySelector(".name") || {}).textContent, img: (c.querySelector(".product-card__image img") || {}).src, instock: c.getAttribute("data-hz8-instock") })), BASES[pid]);
    R.cards = cards.map(c => ({ ...c, img: stem(c.img) }));
    const want = vs.filter(v => v.format === fmt), wantOk = want.filter(v => v.ok);
    R.checks = {
      finns: cards.length > 0,
      ratFormat: R.cards.every(c => (vs.find(v => v.id === c.variant) || {}).format === fmt),
      lank: R.cards.every(c => new RegExp("/products/" + BASES[pid] + "/" + c.variant + "$").test(c.href.split("?")[0])),
      bild: R.cards.every(c => { const v = vs.find(v => v.id === c.variant); return v && v.img && c.img === v.img; }),
      allaKopbara: wantOk.every(v => R.cards.some(c => c.variant === v.id)),
      ingaDubbletter: new Set(R.cards.map(c => c.variant)).size === R.cards.length
    };
    R.expected = { format: fmt, variants: want.length, inStock: wantOk.map(v => v.name) };
    R.pass = Object.values(R.checks).every(Boolean);
    const first = p.locator(`.product-card[data-hz8-variant="${cards[0] && cards[0].variant}"]`);
    if (cards.length) { await first.scrollIntoViewIfNeeded(); await p.evaluate(() => window.scrollBy(0, -120)); await p.waitForTimeout(800); }
    await p.screenshot({ path: path.join(DIR, "shots", "kat-" + name + SUF + ".png") });
    R.overflow = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
    if (R.overflow) R.pass = false;
  } catch (e) { R.err = String(e).slice(0, 300); R.pass = false; }
  console.log(`### kat-${name}${SUF}: ${R.pass ? "PASS" : "FAIL"} ` + JSON.stringify({ checks: R.checks, expected: R.expected, cards: (R.cards || []).map(c => c.name + (c.instock === "1" ? "" : " (slut)")), err: R.err }));
  await ctx.close();
}
fs.writeFileSync(path.join(DIR, "runs", "cat-klart" + SUF + ".json"), JSON.stringify(all, null, 1));
await b.close();
