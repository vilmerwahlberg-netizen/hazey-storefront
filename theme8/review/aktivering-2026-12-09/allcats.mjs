import { chromium } from "playwright";
const b = await chromium.launch(); const ctx = await b.newContext();
await ctx.route(/github\.io\/hazey-storefront\/theme8\//, r => r.abort());
const p = await ctx.newPage(); await p.goto("https://hazeyse.nyehandel.se/sv/categories/alla-produkter"); await p.waitForTimeout(3000);
const cats = await p.evaluate(() => [...new Set([...document.querySelectorAll("a[href*='/categories/']")].map(a => new URL(a.href).pathname.replace(/\/$/, "")))]);
await p.close();
let bad = 0;
const run = async c => { const res = {};
  for (const q of ["", "?preview=v9kzdmqz4w60l5n"]) { const pg = await ctx.newPage(); await pg.goto("https://hazeyse.nyehandel.se" + c + q, { waitUntil: "domcontentloaded" }); await pg.waitForTimeout(2500);
    res[q ? "P" : "A"] = await pg.evaluate(() => { const c = document.querySelector("#skip-to-main-content > div.container"); return c ? { cls: c.className.replace("container", "").trim(), next: !!c.nextElementSibling } : null; }); await pg.close(); }
  const want = res.P && res.P.cls, guess = res.A ? (res.A.next ? "category-content" : "designer-category") : null;
  if ((want || null) !== guess) bad++;
  console.log(c, JSON.stringify(res), (want || null) === guess ? "OK" : "MISMATCH"); };
for (let i = 0; i < cats.length; i += 4) await Promise.all(cats.slice(i, i + 4).map(run));
console.log("kategorier", cats.length, "mismatch", bad);
await b.close();
