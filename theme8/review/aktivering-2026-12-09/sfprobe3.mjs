import fs from "node:fs"; import { chromium } from "playwright";
let js = fs.readFileSync("/Users/wahlberg/.codex/worktrees/hazey-ms5g-pdp/dist/theme8/hazey-theme8.js", "utf8");
const rep = (a, b) => { if (!js.includes(a)) console.log("MISS", a.slice(0, 50)); js = js.replace(a, b); };
rep("function sfOff() {", "function sfOff() { console.log('SFOFF', new Error().stack.split('\\n').slice(1,4).join('|'));");
rep("html.classList.add(\"hz8-series-union\");\n          syncSf();", "html.classList.add(\"hz8-series-union\"); console.log('RENDERED', !!designer, document.contains(sfResults), sfResults.querySelectorAll('.product-card').length);\n          syncSf();");
rep("if (!needs) { if (mine === sfTok)", "console.log('NEEDS', needs, prods.length, foreign); if (!needs) { if (mine === sfTok)");
rep("if (!out) { sfOff(); return; }", "console.log('OUT', out && out.length, mine, sfTok); if (!out) { sfOff(); return; }");
rep("}).catch(function () { if (mine === sfTok) sfOff(); });", "}).catch(function (e) { console.log('CATCH', String(e), e && e.stack && e.stack.slice(0,300)); if (mine === sfTok) sfOff(); });");
const b = await chromium.launch();
for (const q of ["", "?preview=v9kzdmqz4w60l5n"]) {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 1000 } });
  await ctx.route(/theme8\/hazey-theme8\.min\.js/, r => r.fulfill({ contentType: "application/javascript", body: js }));
  const p = await ctx.newPage(); const logs = [];
  p.on("console", m => { const t = m.text(); if (/^(SFOFF|RENDERED|NEEDS|OUT|CATCH)/.test(t)) logs.push(t.slice(0, 400)); });
  await p.goto("https://hazeyse.nyehandel.se/sv/categories/ms-buds" + q); await p.waitForTimeout(10000);
  console.log(q ? "PREVIEW" : "AKTIV", await p.evaluate(() => document.querySelectorAll(".hz8-sf-variants .product-card").length), JSON.stringify(logs.slice(0, 12), null, 1));
  await ctx.close();
}
await b.close();
