// 5 g-paket i den riktiga kassan: blandade buds/hasch-paket från de aktiverade familjebaserna
// (278 Magic Sauce, 281 Nano-11, 284 D10, 287 High Life) läggs via Theme 8-PDP:ns paketval.
// Läser radnamn (det kunden ser), bildruta, paketdelarnas strains, radsummor och totaler mot
// Kustoms Totalbelopp; antal +1/−1 och borttagning. Ingen order, inget "Betala köp". Korgen töms.
// MODE=cand: fältets kassaregler bortplockade i webbläsaren + lokal dist (bilder märks LOKAL KANDIDAT).
// MODE=live: den installerade previewn utan injicerad CSS; PDP:n kör den publicerade dev-bundlen.
import fs from "node:fs"; import path from "node:path";
import { chromium, MUA, H, api, closeCart, toCheckout, emptyCart, stripThemeCheckout, injectCss, badge, ROOT } from "./lib.mjs";
import { ctxFor, open, ready } from "../catalog-reconciliation-2026-11/lib/harness.mjs";
const DIR = path.dirname(new URL(import.meta.url).pathname);
const MODE = process.env.MODE || "cand";
const WIDTHS = (process.env.WIDTHS || "393,768,1440,1920").split(",").map(Number);
const CSS = fs.readFileSync(path.join(ROOT, "dist/theme8/hazey-theme8-checkout.css"), "utf8");
export const BASKET = [
  { pdp: "/sv/products/d10-5g", qty: 5, strains: ["Buds – Porn Star OG", "Buds – Porn Star OG", "Hasch – Purple Storm", "Hasch – Rosinella", "Hasch – Purple Storm"] },
  { pdp: "/sv/products/magic-sauce-50-5g", qty: 3, strains: ["Buds – Gorilla Cookies", "Hasch – KitKat", "Hasch – Dubai Chocolate"] },
  { pdp: "/sv/products/nano11-5g", qty: 3, strains: ["Buds – Bubba Kush", "Hasch – Zkittlez Mousse", "Buds – Royal OG"] },
  { pdp: "/sv/products/high-life-5g", qty: 3, strains: ["Hasch – Malaga Magic", "Hasch – Northern Lights", "Hasch – Malaga Magic"] },
];
const kr = t => Number(String(t || "").replace(/[^\d,]/g, "").replace(",", "."));
const rows = p => p.evaluate(() => [...document.querySelectorAll(".checkout-items-summary article.item")].map(a => {
  const s = a.querySelector(":scope a > strong, .item__name strong, strong"); const m = a.querySelector(".media"); const img = m?.querySelector("img");
  const after = s ? getComputedStyle(s, "::after").content : ""; const vis = s ? getComputedStyle(s).visibility : "";
  return { href: a.querySelector("a[href]")?.getAttribute("href"), shown: vis === "hidden" && after && after !== "none" ? after.replace(/^"|"$/g, "") : s?.innerText.trim(),
    native: s?.textContent.trim(), img: img ? img.getAttribute("src").replace(/^.*\/\/[^/]+/, "").slice(0, 80) + (getComputedStyle(img).visibility === "hidden" ? " [dold]" : "") : null,
    tile: m ? getComputedStyle(m, "::after").content + " " + getComputedStyle(m, "::before").content : null,
    parts: [...a.querySelectorAll(".item__package__items > div")].map(d => d.innerText.replace(/\s+/g, " ").trim()),
    qty: a.querySelector(".amount-input .input")?.value, total: a.querySelector(".total")?.innerText.trim() }; }));
const sums = p => p.evaluate(() => ({ sums: [...document.querySelectorAll(".checkout-items-summary .totals .row")].map(r => r.innerText.replace(/\s+/g, " ").trim()), total: document.querySelector(".checkout-total")?.innerText.trim() }));
const kustomTotal = async p => { const f = await (await p.$("#klarna-checkout-iframe"))?.contentFrame(); if (!f) return null;
  const t = (await f.evaluate(() => document.body.innerText).catch(() => "")).replace(/\s+/g, " "); const m = t.match(/Totalbelopp\s*([\d  ]+(?:,\d+)?)\s*kr/); return m ? kr(m[1]) : null; };
const settle = async p => { await p.waitForTimeout(2500); await p.waitForFunction(() => { const o = document.querySelector("#checkout-overlay"); return !o || getComputedStyle(o).display === "none"; }, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(3500); };
const check = async p => { const r = await rows(p); const s = await sums(p); const lines = r.reduce((a, x) => a + kr(x.total), 0);
  const sub = kr((s.sums.find(x => /Delsumma/.test(x)) || "").replace(/Delsumma/, "")); const ship = kr((s.sums.find(x => /Frakt/.test(x)) || "").replace(/Frakt/, "")); const k = await kustomTotal(p);
  return { rows: r, ...s, lines, sub, ship, total: kr(s.total), kustom: k, ok: Math.abs(lines - sub) < 1 && Math.abs(sub + ship - kr(s.total)) < 1 && (k == null || Math.abs(k - kr(s.total)) < 1) }; };
const prep = async p => { if (MODE === "cand") { await stripThemeCheckout(p); await injectCss(p, CSS); await badge(p, "LOKAL KANDIDAT – ej installerad"); } else await badge(p, "INSTALLERAD PREVIEW – ingen injicerad CSS"); };
const b = await chromium.launch(); const out = {};
for (const w of WIDTHS) {
  const R = out[w] = { added: [] };
  const ctx = await ctxFor(w < 768 ? { newContext: o => b.newContext({ ...o, userAgent: MUA }) } : b, w, H[w], { which: MODE === "cand" ? "after" : "external" });
  let p;
  try {
    for (const it of BASKET) {
      p = p || await open(ctx, it.pdp); if (p.url().indexOf(it.pdp) < 0) await p.goto(p.url().replace(/\/sv\/.*?(\?|$)/, it.pdp + "$1"), { waitUntil: "domcontentloaded" });
      await ready(p, 2500); try { await p.getByRole("button", { name: "Godkänn alla" }).click({ timeout: 1500 }); } catch { }
      await p.locator(`.hz8-pc[data-qty="${it.qty}"]`).click(); await p.waitForTimeout(400);
      for (const [i, n] of it.strains.entries()) { await p.locator(`.hz8-up select[data-upslot="${i}"]`).selectOption({ label: n }); await p.waitForTimeout(150); }
      await p.locator(".hz8-pp__cta").click(); await p.waitForTimeout(4500);
      R.added.push({ pdp: it.pdp, drawer: await p.evaluate(() => [...document.querySelectorAll("#cartAside .item, #cartAside article")].map(e => e.innerText.replace(/\s+/g, " ").trim().slice(0, 140)).slice(-1)[0]) });
      await closeCart(p);
    }
    R.cartApi = ((await api(p, "GET", "cart")).json?.data?.items || []).map(i => i.name + " | " + i.formatted_total);
    await toCheckout(p); await prep(p);
    R.start = await check(p);
    const box = await p.locator(".checkout-items-summary").boundingBox();
    await p.screenshot({ path: path.join(DIR, `shots/${MODE}-5g-${w}-summary.png`), clip: { x: box.x, y: box.y, width: box.width, height: Math.min(box.height + 8, 2400) }, fullPage: true });
    await p.screenshot({ path: path.join(DIR, `shots/${MODE}-5g-${w}-full.png`), fullPage: true });
    const row = p.locator(".checkout-items-summary article.item").first();
    await row.getByRole("button", { name: "Öka antalet" }).click(); await settle(p); await prep(p); R.plus = await check(p);
    await row.getByRole("button", { name: "Minska antalet" }).click(); await settle(p); await prep(p); R.minus = await check(p);
    await p.locator(".checkout-items-summary article.item").last().getByRole("button", { name: "Ta bort varan" }).click(); await settle(p); await prep(p); R.removed = await check(p);
    R.overflowX = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  } catch (e) { R.error = String(e).slice(0, 300); console.error(w, e); }
  try { R.cleaned = await emptyCart(p); } catch (e) { R.cleaned = String(e).slice(0, 120); } await ctx.close();
  console.log(`\n== ${MODE} ${w} tömd:${R.cleaned} ${R.error || ""} overflowX:${R.overflowX}`);
  console.log(" korg-API:", (R.cartApi || []).join(" ; "));
  for (const k of ["start", "plus", "minus", "removed"]) if (R[k]) console.log(` ${k}: ok=${R[k].ok} rader=${R[k].lines} delsumma=${R[k].sub} frakt=${R[k].ship} total=${R[k].total} kustom=${R[k].kustom}`);
  for (const r of R.start?.rows || []) console.log("  ·", r.shown, "|", r.qty, "×", r.total, "| bild:", r.img, "| ruta:", r.tile, "|", r.parts.join(" / "));
}
fs.writeFileSync(path.join(DIR, `runs/packs-5g-${MODE}-${WIDTHS.join("-")}.json`), JSON.stringify(out, null, 1)); await b.close();
