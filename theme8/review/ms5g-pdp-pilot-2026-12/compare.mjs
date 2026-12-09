// Jämförelseblad: före (5 g i previewn) -> lokal kandidat (5 g) -> 2 ml-referensen,
// samma bredd, sida vid sida. Skalade WebP-blad i compare/.
// Kör: node compare.mjs <före-tagg> <kandidat-tagg>
import fs from "node:fs"; import path from "node:path"; import { chromium } from "playwright";
const [FORE, CAND] = process.argv.slice(2);
const DIR = path.dirname(new URL(import.meta.url).pathname);
fs.mkdirSync(path.join(DIR, "compare"), { recursive: true });
const b = await chromium.launch(); const p = await b.newPage();
for (const vp of [393, 768, 1440, 1920]) {
  const cols = [[`Före – 5 g (preview)`, `shots/${FORE}/ms5-${vp}.png`], [`Kandidat – 5 g (lokal)`, `shots/${CAND}/ms5-${vp}.png`], [`Referens – 2 ml`, `shots/${CAND}/ms2-${vp}.png`]];
  const colW = vp < 800 ? 420 : 620;
  const html = `<html><body style="margin:0;background:#2b2a26;font:600 15px system-ui;color:#f3ead9;display:flex;gap:18px;padding:18px;align-items:flex-start">` +
    cols.map(([t, f]) => `<figure style="margin:0;width:${colW}px"><figcaption style="padding:0 0 10px">${t} · ${vp} px</figcaption><img style="width:100%;display:block" src="data:image/png;base64,${fs.readFileSync(path.join(DIR, f)).toString("base64")}"></figure>`).join("") + `</body></html>`;
  await p.setViewportSize({ width: 3 * colW + 4 * 18, height: 800 });
  await p.setContent(html); await p.waitForTimeout(500);
  const h = await p.evaluate(() => document.body.scrollHeight);
  const png = path.join(DIR, "compare", `jamforelse-${vp}.png`);
  await p.setViewportSize({ width: 3 * colW + 4 * 18, height: Math.min(h, 16000) });
  await p.screenshot({ path: png });
  console.log(vp, h);
}
await b.close();
