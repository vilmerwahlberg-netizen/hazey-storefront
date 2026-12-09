// Läser computed styles och vinnande regler för radio, select-pil, flagga och etikett i kassan (en vara). Bara läsning.
import { chromium, fillCart, toCheckout, emptyCart } from "./lib.mjs";
const b = await chromium.launch(); const w = Number(process.env.W || 393);
const { ctx, p } = await fillCart(b, w, { long: false }); await toCheckout(p);
console.log(JSON.stringify(await p.evaluate(() => {
  const c = (e, pe) => { const s = getComputedStyle(e, pe || null); return { app: s.appearance, w: s.width, h: s.height, border: s.border, bw: s.borderWidth, bg: s.backgroundColor, transform: s.transform, top: s.top, left: s.left, right: s.right, bottom: s.bottom, pos: s.position, pad: s.padding, fs: s.fontSize, lh: s.lineHeight }; };
  const r = document.querySelector(".shipping input[type=radio]"); const lab = r.closest("label");
  const rules = (el, prop) => { const out = []; for (const sh of document.styleSheets) { let rs; try { rs = sh.cssRules; } catch { continue; } const walk = l => { for (const x of l) { if (x.cssRules && !x.selectorText) { walk(x.cssRules); continue; } try { if (x.selectorText && el.matches(x.selectorText.replace(/::?(before|after)/g, "")) && x.style.getPropertyValue(prop)) out.push((sh.ownerNode?.id || sh.href?.slice(-40)) + " :: " + x.selectorText.slice(0, 90) + " => " + x.style.getPropertyValue(prop) + (x.style.getPropertyPriority(prop) ? " !" : "")); } catch {} } }; walk(rs); } return out; };
  const ph = document.querySelector(".checkout-information > .columns .placeholder");
  return { radio: c(r), radioBefore: c(r, "::before"), labelHTML: lab?.outerHTML.slice(0, 300), radioWrap: r.parentElement.outerHTML.slice(0, 300),
    selectAfter: c(document.querySelectorAll(".checkout-information .select")[1], "::after"), flag: c(document.querySelector(".checkout-information .flag")), flagHTML: document.querySelector(".checkout-information .flag")?.outerHTML.slice(0, 200),
    ph: c(ph), phRules: rules(ph, "padding"), selectFs: rules(document.querySelector(".country-select select"), "font-size"), colHTML: document.querySelector(".checkout-information > .columns .column").outerHTML.slice(0, 700),
    removeBtn: document.querySelector(".amount-input .control:last-child")?.outerHTML.slice(0, 300) };
}), null, 1));
console.log("tömd", await emptyCart(p)); await b.close();
