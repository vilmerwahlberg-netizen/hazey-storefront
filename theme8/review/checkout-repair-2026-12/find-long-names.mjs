// Hittar köpbara produkter med långa namn i Theme 8-previewns katalog. Bara läsning.
import { chromium } from "playwright";
const b = await chromium.launch(); const p = await b.newPage();
await p.goto("https://hazeyse.nyehandel.se/sv/categories/alla-produkter?preview=v9kzdmqz4w60l5n", { waitUntil: "domcontentloaded", timeout: 60000 });
await p.waitForTimeout(9000);
const r = await p.evaluate(async () => {
  const links = [...new Set([...document.querySelectorAll("a[href*='/products/']")].map(a => new URL(a.href).pathname))];
  return links;
});
const out = [];
for (const path of r.slice(0, 200)) {
  const j = await p.evaluate(async u => { try { const res = await fetch(u, { headers: { Accept: "text/html" } }); const t = await res.text(); const m = t.match(/<h1[^>]*>([\s\S]*?)<\/h1>/); return m ? m[1].replace(/<[^>]+>/g, "").trim() : null; } catch { return null; } }, path);
  if (j) out.push([j.length, j, path]);
}
out.sort((a, b) => b[0] - a[0]); console.log(r.length); console.log(out.slice(0, 15).map(x => x.join(" | ")).join("\n"));
await b.close();
