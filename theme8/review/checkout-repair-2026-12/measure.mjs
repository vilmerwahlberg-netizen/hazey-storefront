// Mäter den riktiga fyllda kassan i Theme 8-previewn: "before" = det som ligger i Theme 8:s CSS-fält,
// "cand" = fältets kassaregler bortplockade i webbläsaren + lokal dist/theme8/hazey-theme8-checkout.css
// (LOKAL KANDIDAT). Skärmbilder + computed styles. Ingen order; korgen töms efter varje bredd.
import fs from "node:fs"; import path from "node:path";
import { chromium, fillCart, toCheckout, emptyCart, stripThemeCheckout, injectCss, badge, ROOT, H } from "./lib.mjs";
const DIR = path.dirname(new URL(import.meta.url).pathname);
const CSS = fs.readFileSync(path.join(ROOT, "dist/theme8/hazey-theme8-checkout.css"), "utf8");
const WIDTHS = (process.env.WIDTHS || "393,768,1440,1920").split(",").map(Number);
const MODES = (process.env.MODES || "before,cand").split(",");
export const MEASURE = () => {
  const vis = e => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden";
  const box = e => { const r = e.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top + scrollY), w: Math.round(r.width), h: Math.round(r.height) }; };
  const st = (e, pe) => { if (!e) return null; const c = getComputedStyle(e, pe || null); return { font: `${c.fontWeight} ${c.fontSize}/${c.lineHeight} ${c.fontFamily.split(",")[0]}`, color: c.color, pad: c.padding, ...(pe ? { content: c.content.slice(0, 40) } : box(e)) }; };
  const q = s => document.querySelector(s); const qa = s => [...document.querySelectorAll(s)];
  const items = qa(".checkout-items-summary article.item").map(a => {
    const nameEl = a.querySelector(".content a > strong"); const after = getComputedStyle(nameEl, "::after").content;
    return { name: (after && after !== "none" ? after.replace(/^"|"$/g, "") : nameEl.innerText).replace(/\s+/g, " ").trim(),
      nameStyle: st(a.querySelector(".content > div:first-child > a")), nameBox: box(a.querySelector(".content > div:first-child")),
      option: a.querySelector(".content > div > .option")?.innerText.replace(/\s+/g, " ").trim() || null, optionStyle: st(a.querySelector(".content > div > .option")),
      parts: qa.call ? [...a.querySelectorAll(".item__package__items > div")].map(d => ({ t: d.innerText.replace(/\s+/g, " ").trim(), font: getComputedStyle(d).fontSize })) : [],
      qty: a.querySelector(".amount-input .input")?.value, qtyBox: vis(a.querySelector(".amount-input")) ? box(a.querySelector(".amount-input")) : null,
      remove: vis(a.querySelector(".amount-input .control:last-child .button")),
      total: a.querySelector(".total")?.innerText.trim(), totalStyle: st(a.querySelector(".total")), media: box(a.querySelector(".media")), row: box(a) };
  });
  const sel = qa(".checkout-information > .columns .column").map(c => ({ label: st(c.querySelector(".placeholder")), labelText: c.querySelector(".placeholder")?.innerText.trim(),
    select: st(c.querySelector("select")), value: c.querySelector("select")?.selectedOptions[0]?.text.trim(), flag: vis(c.querySelector(".flag")) ? box(c.querySelector(".flag")) : null,
    arrow: (() => { const s = c.querySelector(".select"); if (!s) return null; const a = getComputedStyle(s, "::after"); return { display: a.display, right: a.right, top: a.top, w: a.width, h: a.height, border: a.borderColor, mt: a.marginTop }; })() }));
  const ship = qa(".shipping .options li").map(li => ({ row: box(li), border: getComputedStyle(li).border, title: st(li.querySelector("h4")), titleText: li.querySelector("h4")?.innerText.trim(),
    desc: st(li.querySelector(".description p")), descText: li.querySelector(".description p")?.innerText.trim(), descBefore: st(li.querySelector(".description p"), "::before"),
    price: st(li.querySelector(".price")), priceText: li.querySelector(".price")?.innerText.trim(), radio: box(li.querySelector("input[type=radio]")), radioVisible: vis(li.querySelector("input[type=radio]")),
    nested: qa.call ? [...li.querySelectorAll("*")].filter(e => { const c = getComputedStyle(e); return parseFloat(c.borderTopWidth) > 0 && c.borderTopStyle !== "none" && e.getBoundingClientRect().width > 60; }).map(e => e.tagName + "." + e.className).slice(0, 4) : [] }));
  const totals = qa(".checkout-items-summary .totals .row").map(r => ({ t: r.innerText.replace(/\s+/g, " ").trim(), label: st(r.firstElementChild), value: st(r.lastElementChild) }));
  return { url: location.href,
    headings: { kassa: st(q(".checkout-information"), "::before"), ordersumma: st(q(".checkout-items-summary"), "::before"), leverans: st(q(".checkout-information > .columns"), "::before"), sub: st(q(".checkout-information > .columns"), "::after"), betalning: st(q(".payment > h2")) },
    sel, ship, items, totals, total: st(q(".checkout-total")), totalText: q(".checkout-total")?.innerText.trim(), totalSumLabel: st(q(".totals .total-sum > span:first-child")), incVat: st(q(".totals .inc-vat")),
    coupon: { label: st(q(".coupon-code__form h4")), input: st(q("#coupon_code")), btn: st(q(".coupon-code__row .button")) },
    newsletter: { label: st(q(".newsletter-subscription .checkbox")), checked: q(".newsletter-subscription input")?.checked, text: q(".newsletter-subscription")?.innerText.trim() },
    kustom: q("#kustom-checkout") ? box(q("#kustom-checkout")) : null, payHelp: st(q(".payment"), "::before"),
    overflowX: document.documentElement.scrollWidth - innerWidth, docH: document.documentElement.scrollHeight };
};
const b = await chromium.launch(); const out = {};
for (const w of WIDTHS) {
  const { ctx, p, cart, h } = await fillCart(b, w); await toCheckout(p); await p.setViewportSize({ width: w, height: h });
  const R = out[w] = { cart };
  try {
    for (const mode of MODES) {
      if (mode === "cand") { R.stripped = await stripThemeCheckout(p); await injectCss(p, CSS); await badge(p, "LOKAL KANDIDAT – ej installerad"); await p.waitForTimeout(1500); }
      R[mode] = await p.evaluate(MEASURE);
      await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(400);
      await p.screenshot({ path: path.join(DIR, `shots/${mode}-${w}-fold.png`) });
      await p.setViewportSize({ width: w, height: Math.min(R[mode].docH, 3600) }); await p.waitForTimeout(2500);
      await p.screenshot({ path: path.join(DIR, `shots/${mode}-${w}-full.png`) });
      const sb = await p.locator(".checkout-items-summary").boundingBox();
      await p.screenshot({ path: path.join(DIR, `shots/${mode}-${w}-summary.png`), clip: { x: sb.x, y: sb.y, width: sb.width, height: Math.min(sb.height, 1400) } });
      const ib = await p.locator(".checkout-information").boundingBox(); const kb = await p.locator(".payment").boundingBox();
      await p.screenshot({ path: path.join(DIR, `shots/${mode}-${w}-purchase.png`), clip: { x: ib.x, y: ib.y, width: ib.width, height: Math.min(kb.y - ib.y + 140, 1400) } });
      await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(600);
    }
  } catch (e) { R.error = String(e); console.error(w, e); }
  R.cleaned = await emptyCart(p); await ctx.close();
  console.log(w, "korg:", cart.join(" | "), "tömd:", R.cleaned, R.error || "");
}
fs.writeFileSync(path.join(DIR, `runs/measure-${MODES.join("-")}-${WIDTHS.join("-")}.json`), JSON.stringify(out, null, 1));
await b.close();
