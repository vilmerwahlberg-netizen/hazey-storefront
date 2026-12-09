import { chromium } from "playwright";
const b = await chromium.launch();
for (const q of ["", "?preview=v9kzdmqz4w60l5n"]) {
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  await p.goto("https://hazeyse.nyehandel.se/sv/categories/ms-buds" + q); await p.waitForTimeout(8000);
  const info = await p.evaluate(async () => {
    const r = {}; const H = window.HZ8; r.hz8 = !!H; if (!H) return r;
    r.keys = ["fetchPage", "categoryInfo", "categoryPageCards", "variantCards", "link", "path"].map(k => k + ":" + typeof H[k]).join(",");
    try { const ci = await H.fetchPage("/sv/categories/ms-buds", H.categoryInfo); r.count = ci && ci.count; } catch (e) { r.e1 = String(e); }
    try { const cards = await H.fetchPage("/sv/categories/ms-buds", H.categoryPageCards); r.cards = cards.length; r.hasVar = cards.filter(c => /class="has-variants"/.test(c.html)).length; r.pkg = cards.filter(c => H.variantCards.isPackageCard(c.html)).length;
      try { const ex = await H.variantCards.expand(cards, {}); r.exp = ex.length; } catch (e) { r.e3 = String(e).slice(0, 300); } } catch (e) { r.e2 = String(e); }
    return r; });
  console.log(q ? "PREVIEW" : "AKTIV", JSON.stringify(info)); await p.close();
}
await b.close();
