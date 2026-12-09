// Funktionstest av LOKAL KANDIDAT i den riktiga fyllda kassan (Theme 8-preview, fältets kassaregler
// bortplockade i webbläsaren + dist/theme8/hazey-theme8-checkout.css). Antal +/-, borttagning, totaler
// (egen summering + Kustoms Totalbelopp), ogiltig rabattkod via tangentbord, fokusring, tryckytor,
// sidledsscroll. Ingen order, inget "Betala köp". Korgen töms efter varje bredd.
import fs from "node:fs"; import path from "node:path";
import { chromium, fillCart, toCheckout, emptyCart, stripThemeCheckout, injectCss, ROOT } from "./lib.mjs";
const DIR = path.dirname(new URL(import.meta.url).pathname);
const CSS = fs.readFileSync(path.join(ROOT, "dist/theme8/hazey-theme8-checkout.css"), "utf8");
const MODE = process.env.MODE || "cand"; // live = installerad preview, ingen injektion
const WIDTHS = (process.env.WIDTHS || "393,768,1440,1920").split(",").map(Number);
const kr = t => Number(String(t || "").replace(/[^\d,]/g, "").replace(",", "."));
const state = p => p.evaluate(() => ({
  rows: [...document.querySelectorAll(".checkout-items-summary article.item")].map(a => ({ qty: a.querySelector(".amount-input .input")?.value, total: a.querySelector(".total")?.innerText.trim() })),
  sums: [...document.querySelectorAll(".checkout-items-summary .totals .row")].map(r => r.innerText.replace(/\s+/g, " ").trim()),
  total: document.querySelector(".checkout-total")?.innerText.trim() }));
const kustomTotal = async p => { const f = await (await p.$("#klarna-checkout-iframe"))?.contentFrame(); if (!f) return null;
  const t = (await f.evaluate(() => document.body.innerText).catch(() => "")).replace(/\s+/g, " "); const m = t.match(/Totalbelopp\s*([\d  ]+(?:,\d+)?)\s*kr/); return m ? m[1].replace(/\s/g, " ") : null; };
const settle = async p => { await p.waitForTimeout(2500); await p.waitForFunction(() => !document.querySelector("#checkout-overlay:not([style*='none'])") || getComputedStyle(document.querySelector("#checkout-overlay")).display === "none", null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(3500); };
const b = await chromium.launch(); const out = {};
for (const w of WIDTHS) {
  const { ctx, p, cart, h } = await fillCart(b, w, { which: MODE === "live" ? "external" : "external" }); await toCheckout(p); const R = out[w] = { cart };
  try {
    if (MODE !== "live") { await stripThemeCheckout(p); await injectCss(p, CSS); await p.waitForTimeout(800); } R.injected = await p.evaluate(() => !!document.getElementById("hz8-candidate")); R.newsletter = await p.evaluate(() => [...document.querySelectorAll("main.checkout input[type=checkbox]")].map(c => c.checked));
    const check = s => { const lines = s.rows.reduce((a, r) => a + kr(r.total), 0); const sub = kr((s.sums.find(x => /Delsumma/.test(x)) || "").replace(/Delsumma/, "")); const ship = kr((s.sums.find(x => /Frakt/.test(x)) || "").replace(/Frakt/, ""));
      return { lines, sub, ship, total: kr(s.total), subOk: Math.abs(lines - sub) < 1, totalOk: Math.abs(sub + ship - kr(s.total)) < 1 }; };
    R.start = await state(p); R.startCheck = check(R.start); R.startKustom = await kustomTotal(p);
    // Fokus från toppen; Kustoms ram hoppas förbi (dess innehåll äger Kustom).
    await p.evaluate(() => { scrollTo(0, 0); const t = document.createElement("span"); t.tabIndex = -1; document.body.prepend(t); t.focus(); t.remove(); }); const seq = [];
    for (let i = 0; i < 18; i++) {
      await p.keyboard.press("Tab"); await p.waitForTimeout(450);
      const a = await p.evaluate(() => { const e = document.activeElement; const r = e.getBoundingClientRect(); const cs = getComputedStyle(e);
        return { t: (e.getAttribute("aria-label") || e.innerText || e.id || e.tagName).replace(/\s+/g, " ").trim().slice(0, 24), tag: e.tagName,
          inView: r.bottom > 0 && r.top < innerHeight, ring: cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) >= 2, ringColor: cs.outlineColor }; });
      seq.push(a);
      if (a.tag === "IFRAME") { await p.evaluate(() => { const f = document.querySelector("#kustom-checkout"); const all = [...document.querySelectorAll("a[href],button:not([disabled]),input,select,[tabindex]:not([tabindex='-1'])")].filter(x => !f.contains(x) && (f.compareDocumentPosition(x) & 4) && x.getClientRects().length && x.tabIndex >= 0); (all[0] || document.body).focus({ focusVisible: true }); }); a.t += " (Kustom)"; }
      if (a.tag === "BODY") break;
    }
    R.tab = seq.map(a => a.t + (a.tag === "IFRAME" ? "" : (a.inView ? "" : "[UTANFÖR]") + (a.ring ? "" : "[INGEN RING]")));
    // Antal +1 på andra raden (vanlig vara), sedan -1.
    const row = p.locator(".checkout-items-summary article.item").nth(1);
    await row.getByRole("button", { name: "Öka antalet" }).click(); await settle(p);
    R.plus = await state(p); R.plusCheck = check(R.plus); R.plusKustom = await kustomTotal(p);
    await row.getByRole("button", { name: "Minska antalet" }).click(); await settle(p);
    R.minus = await state(p); R.minusCheck = check(R.minus);
    // Ta bort sista raden (långt namn).
    await p.locator(".checkout-items-summary article.item").last().getByRole("button", { name: "Ta bort varan" }).click(); await settle(p);
    R.removed = await state(p); R.removedCheck = check(R.removed); R.removedKustom = await kustomTotal(p);
    // Tryckytor (stegknappar) och sidledsscroll.
    R.targets = await p.evaluate(() => [...document.querySelectorAll(".checkout-items-summary .amount-input .button")].map(e => { const r = e.getBoundingClientRect(); return Math.round(r.width) + "x" + Math.round(r.height); }));
    R.overflowX = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    // Ogiltig rabattkod via tangentbord.
    await p.locator("#coupon_code").focus(); await p.keyboard.type("HZTEST"); await p.keyboard.press("Tab"); await p.keyboard.press("Enter"); await p.waitForTimeout(3500);
    R.coupon = await p.evaluate(() => document.querySelector(".coupon-code")?.innerText.replace(/\s+/g, " ").trim());
    R.couponTotal = (await state(p)).total;
    const box = await p.locator(".checkout-items-summary").boundingBox();
    await p.screenshot({ path: path.join(DIR, `shots/${MODE}-${w}-coupon-invalid.png`), fullPage: true, clip: { x: box.x, y: box.y, width: box.width, height: Math.min(box.height + 8, 1200) } });
  } catch (e) { R.error = String(e).slice(0, 300); console.error(w, e); }
  R.cleaned = await emptyCart(p); await ctx.close();
  console.log(`\n== ${w} tömd:${R.cleaned} ${R.error || ""}`);
  for (const k of ["start", "plus", "minus", "removed"]) if (R[k]) console.log(` ${k}:`, R[k].rows.map(r => r.qty + "×" + r.total).join(" | "), "→", R[k].total, JSON.stringify(R[k + "Check"]), R[k + "Kustom"] ? "Kustom " + R[k + "Kustom"] : "");
  console.log(" tryckytor:", (R.targets || []).join(" "), "overflowX:", R.overflowX);
  console.log(" tab:", (R.tab || []).join(" → ")); console.log(" rabattkod:", R.coupon, "| total:", R.couponTotal);
}
fs.writeFileSync(path.join(DIR, `runs/functional-${MODE}-${WIDTHS.join("-")}.json`), JSON.stringify(out, null, 1)); await b.close();
