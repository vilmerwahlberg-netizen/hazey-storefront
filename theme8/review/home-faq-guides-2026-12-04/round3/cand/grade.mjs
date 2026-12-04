// Gör kortbilderna: utsnitt 2,5:1 ur godkända, produktfria Theme 8-bilder + mild gradering (canvas), WebP.
import { chromium } from "playwright"; import fs from "node:fs";
const A = process.cwd() + "/theme8/assets/"; const OUT = A + "home-guides-2026-12/";
const jobs = [
  { name: "guide-botanical-860", src: "knowledge-thcb/umbel-coast-1774.webp", sx: 0, sy: 0, sw: 1774, sh: 710, filter: "contrast(1.1) saturate(1.14) sepia(.1) brightness(.85)" },
  { name: "guide-coast-860", src: "category-vapes-hero-2026-10/category-vapes-sunset-v4-1920.webp", sx: 220, sy: 0, sw: 1600, sh: 640, filter: "saturate(.86) contrast(.94) sepia(.1) brightness(1.13)" },
];
const b = await chromium.launch(); const p = await b.newPage();
for (const j of jobs) {
  const data = "data:image/webp;base64," + fs.readFileSync(A + j.src).toString("base64");
  const res = await p.evaluate(async ({ data, j }) => { const img = new Image(); img.src = data; await img.decode();
    const c = document.createElement("canvas"); c.width = 860; c.height = 344; const g = c.getContext("2d"); g.filter = j.filter; g.imageSmoothingQuality = "high";
    g.drawImage(img, j.sx, j.sy, j.sw, j.sh, 0, 0, 860, 344);
    const d = g.getImageData(0, 0, 860, 344).data; let L = 0, r = 0, bl = 0, n = 0; for (let i = 0; i < d.length; i += 16) { L += .2126 * d[i] + .7152 * d[i + 1] + .0722 * d[i + 2]; r += d[i]; bl += d[i + 2]; n++; }
    return { url: c.toDataURL("image/webp", .84), meanL: Math.round(L / n), warmth: Math.round((r - bl) / n) }; }, { data, j });
  fs.writeFileSync(OUT + j.name + ".webp", Buffer.from(res.url.split(",")[1], "base64")); console.log(j.name, "meanL", res.meanL, "R-B", res.warmth, fs.statSync(OUT + j.name + ".webp").size, "B");
}
// referensbilderna i facit för jämförelse (desktopkortens bildytor)
await b.close();
