// Mäter varuradens grid (antal, radsumma) med lokal kandidat-CSS. Bara läsning; korgen töms.
import fs from "node:fs"; import path from "node:path";
import { chromium, fillCart, toCheckout, emptyCart, stripThemeCheckout, injectCss, ROOT } from "./lib.mjs";
const CSS = fs.readFileSync(path.join(ROOT, "dist/theme8/hazey-theme8-checkout.css"), "utf8");
const b = await chromium.launch(); const w = Number(process.env.W || 393);
const { ctx, p } = await fillCart(b, w, { long: false }); await toCheckout(p); await stripThemeCheckout(p); await injectCss(p, CSS);
console.log(JSON.stringify(await p.evaluate(() => { const a = document.querySelector(".checkout-items-summary article.item"); const bx = e => { const r = e.getBoundingClientRect(); const c = getComputedStyle(e); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height), c.display, c.margin, c.padding, c.width, c.textAlign, c.justifySelf]; };
  return { row: bx(a), grid: getComputedStyle(a).gridTemplateColumns, amount: bx(a.querySelector(".item-amount")), amountInput: bx(a.querySelector(".amount-input")), btn: bx(a.querySelector(".amount-input .button")), total: bx(a.querySelector(".total")), totalHTML: a.querySelector(".total").outerHTML.slice(0, 200), totalKids: [...a.querySelector(".total").children].map(bx), ph: bx(document.querySelector(".coupon-code__row .placeholder")), phCs: (e => { const c = getComputedStyle(e); return [c.top, c.transform, c.lineHeight, c.fontSize, c.position, e.offsetParent?.className, Math.round(e.offsetParent?.getBoundingClientRect().height)]; })(document.querySelector(".coupon-code__row .placeholder")), input: bx(document.querySelector("#coupon_code")) }; }), null, 1));
console.log("tömd", await emptyCart(p)); await b.close();
