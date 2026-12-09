import { chromium } from "playwright";
const b = await chromium.launch(); const ctx = await b.newContext();
await ctx.route(/github\.io\/hazey-storefront\/theme8\//, r => r.abort());  // utan Theme 8: ren Nyehandel-DOM efter Vue
const urls = [];
for (const r of ["alla-produkter", "ms-buds"]) for (const q of ["", "?preview=v9kzdmqz4w60l5n"]) {
  const p = await ctx.newPage(); p.on("request", x => { if (/theme8/.test(x.url())) urls.push(x.url().replace(/\?.*/, "")); });
  await p.goto("https://hazeyse.nyehandel.se/sv/categories/" + r + q); await p.waitForTimeout(5000);
  console.log(r, q ? "P" : "A", await p.evaluate(() => { const c = document.querySelector("#skip-to-main-content > div.container"); const s = document.getElementById("skip-to-main-content"); return JSON.stringify({ attrs: [...c.attributes].map(a => a.name + "=" + a.value.slice(0, 30)), kids: [...c.children].map(k => k.tagName + "." + k.className.slice(0, 40)), sibs: [...s.children].map(k => k.tagName + "." + k.className.slice(0, 30) + "[" + [...k.attributes].map(a => a.name).join(",") + "]") }); }));
  await p.close();
}
console.log([...new Set(urls)]);
await b.close();
