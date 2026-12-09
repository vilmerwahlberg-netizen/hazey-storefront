// Sätter ihop jämförelsebilder vid identiska bredder: FÖRE (installerad Theme 8-preview) | LOKAL KANDIDAT |
// REFERENS (godkänd prototyp, renderad lokalt), samt orsaksbilden (kassaknappen utan preview vs. rätt preview).
// Bilderna är redan tagna av route-diagnosis.mjs, measure.mjs och reference.mjs. Bara lokalt.
import { chromium } from "playwright"; import fs from "node:fs"; import path from "node:path";
const DIR = path.dirname(new URL(import.meta.url).pathname); const S = f => "file://" + path.join(DIR, "shots", f);
const sets = [
  ["compare-393-fold", 393, ["before-393-fold.png", "cand-393-fold.png", "ref-393-fold.png"]],
  ["compare-393-full", 393, ["before-393-full.png", "cand-393-full.png", "ref-393-full.png"]],
  ["compare-768-full", 768, ["before-768-full.png", "cand-768-full.png", "ref-768-full.png"]],
  ["compare-1440-fold", 1440, ["before-1440-fold.png", "cand-1440-fold.png", "ref-1440-fold.png"]],
  ["compare-1920-fold", 1920, ["before-1920-fold.png", "cand-1920-fold.png", "ref-1920-fold.png"]],
  ["compare-393-purchase", 393, ["before-393-purchase.png", "cand-393-purchase.png"]],
  ["compare-393-summary", 393, ["before-393-summary.png", "cand-393-summary.png"]],
  ["compare-1440-purchase", 1440, ["before-1440-purchase.png", "cand-1440-purchase.png"]],
  ["cause-393", 393, ["diag-via-cart-393.png", "diag-direct-393.png"]],
  ["cause-1440", 1440, ["diag-via-cart-1440.png", "diag-direct-1440.png"]]];
const LBL = { before: "FÖRE – installerad i Theme 8-preview", cand: "LOKAL KANDIDAT – ej installerad", ref: "REFERENS – godkänd prototyp 2026-11-12",
  "diag-via-cart": "PDP → varukorg → Till Kassan (preview tappas)", "diag-direct": "/sv/checkout?preview=… (Theme 8)" };
const b = await chromium.launch(); fs.mkdirSync(path.join(DIR, "compare"), { recursive: true });
for (const [name, w, files] of sets) {
  const ok = files.filter(f => fs.existsSync(path.join(DIR, "shots", f))); if (!ok.length) continue;
  const col = w < 800 ? 420 : 760;
  const html = `<body style="margin:0;background:#ddd;font:600 15px -apple-system,Arial;display:flex;gap:16px;padding:16px;align-items:flex-start">` +
    ok.map(f => { const k = Object.keys(LBL).find(k => f.startsWith(k + "-")); return `<figure style="margin:0;width:${col}px"><figcaption style="padding:6px 0 8px;color:${k === "cand" ? "#b3261e" : "#222"}">${LBL[k]} · ${w} px</figcaption><img src="${S(f)}" style="width:100%;display:block;border:1px solid #999"></figure>`; }).join("") + "</body>";
  const p = await b.newPage({ viewport: { width: ok.length * (col + 16) + 16, height: 800 } }); const tmp = path.join(DIR, "compare", "_sheet.html"); fs.writeFileSync(tmp, html); await p.goto("file://" + tmp); await p.waitForTimeout(800);
  await p.screenshot({ path: path.join(DIR, "compare", name + ".png"), fullPage: true }); await p.close();
}
fs.rmSync(path.join(DIR, "compare", "_sheet.html"), { force: true }); await b.close(); console.log("ok");
