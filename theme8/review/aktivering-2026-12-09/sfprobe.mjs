import { chromium } from "playwright";
const b = await chromium.launch();
for (const q of ["", "?preview=v9kzdmqz4w60l5n"]) {
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } }); const errs = [], fails = [];
  p.on("pageerror", e => errs.push(String(e).slice(0, 200))); p.on("console", m => { if (m.type() === "error") errs.push(m.text().slice(0, 200)); });
  p.on("response", r => { if (r.status() >= 400 && /nyehandel/.test(r.url())) fails.push(r.status() + " " + r.url().slice(0, 140)); });
  await p.goto("https://hazeyse.nyehandel.se/sv/categories/ms-buds" + q); await p.waitForTimeout(12000);
  const info = await p.evaluate(() => ({ cls: document.documentElement.className, h1: [...document.querySelectorAll("h1")].map(h => h.textContent.trim() + (h.getClientRects().length ? "" : "(dold)")), sf: !!document.querySelector(".hz8-sf-variants"), sfCards: document.querySelectorAll(".hz8-sf-variants .product-card").length, nativeCards: document.querySelectorAll("#category-products .product-card").length, visCards: [...document.querySelectorAll(".product-card")].filter(c => c.getClientRects().length).length, bodyCls: document.body.className.slice(0, 200), sfAttr: [...document.querySelectorAll("[class*=hz8-sf]")].slice(0, 8).map(e => e.className.slice(0, 60) + (e.hidden ? "[hidden]" : "")) }));
  console.log(q ? "PREVIEW" : "AKTIV", JSON.stringify(info), "\nerr", JSON.stringify(errs.slice(0, 6)), "\nfail", JSON.stringify(fails.slice(0, 6)));
  await p.close();
}
await b.close();
