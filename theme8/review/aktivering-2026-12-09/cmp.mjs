// Jämför klass-/strukturavtryck: preview (publicerad build) mot aktivt tema + lokal build.
import fs from "node:fs"; import { chromium } from "playwright";
const D = "/Users/wahlberg/.codex/worktrees/hazey-ms5g-pdp/dist/theme8/";
const b = await chromium.launch();
const routes = (process.env.ROUTES || "/,/sv/categories/alla-produkter,/sv/categories/ms-buds,/sv/categories/magic-sauce,/sv/categories/m-s-vapes,/sv/products/magic-sauce-50-5g,/sv/products/vape-magic-sauce-magic-farmers-2ml,/sv/page/thcx,/sv/bestsellers,/sv/posts,/sv/search?q=magic").split(",");
const VPS = (process.env.VPS || "393,1440").split(",").map(Number);
let diffs = 0;
for (const vp of VPS) for (const r of routes) {
  const fp = {};
  for (const mode of ["P", "L"]) {
    const ctx = await b.newContext({ viewport: { width: vp, height: 900 }, isMobile: vp < 768, hasTouch: vp < 768 });
    if (mode === "L") await ctx.route(/theme8\/(assets\/_built\/)?hazey-theme8(-home)?(\.[0-9a-f]+)?\.min\.js/, r2 => r2.fulfill({ contentType: "application/javascript", body: fs.readFileSync(D + (/home/.test(r2.request().url()) ? "hazey-theme8-home.min.js" : "hazey-theme8.min.js")) }));
    const p = await ctx.newPage(); const errs = []; p.on("pageerror", e => errs.push(String(e).slice(0, 120)));
    const u = "https://hazeyse.nyehandel.se" + r + (mode === "P" ? (r.includes("?") ? "&" : "?") + "preview=v9kzdmqz4w60l5n" : "");
    await p.goto(u); await p.waitForTimeout(9000);
    try { await p.getByRole("button", { name: "Godkänn alla" }).click({ timeout: 1000 }); await p.waitForTimeout(500); } catch { }
    fp[mode] = await p.evaluate(() => {
      const vis = e => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden";
      const hz = [...document.querySelectorAll("[class*='hz8-']")].filter(vis).map(e => [...e.classList].filter(c => c.startsWith("hz8-"))[0]);
      const cnt = {}; hz.forEach(c => cnt[c] = (cnt[c] || 0) + 1);
      return { html: document.documentElement.className.replace(/\bhz8-(settling|boot|ready)\b/g, "").trim().split(/\s+/).sort().join(" "),
        h1: [...document.querySelectorAll("h1")].filter(vis).map(h => h.textContent.trim().replace(/\s+/g, " ")).join("|"),
        cards: [...document.querySelectorAll(".product-card")].filter(vis).length, ovf: document.documentElement.scrollWidth - innerWidth,
        H: Math.round(document.documentElement.scrollHeight / 50) * 50, hz: cnt };
    });
    fp[mode].errs = errs.length;
    await p.screenshot({ path: `shots/cmp-${mode}-${vp}${r.replace(/[\/?=]/g, "_")}.png` });
    await ctx.close();
  }
  const P = fp.P, L = fp.L, d = [];
  for (const k of ["html", "h1", "cards", "ovf", "errs"]) if (JSON.stringify(P[k]) !== JSON.stringify(L[k])) d.push(`${k}: P=${JSON.stringify(P[k])} L=${JSON.stringify(L[k])}`);
  if (Math.abs(P.H - L.H) > Math.max(300, P.H * 0.08)) d.push(`höjd P=${P.H} L=${L.H}`);
  const keys = new Set([...Object.keys(P.hz), ...Object.keys(L.hz)]); const hd = [...keys].filter(k => (P.hz[k] || 0) !== (L.hz[k] || 0)).map(k => `${k} ${P.hz[k] || 0}->${L.hz[k] || 0}`);
  if (hd.length) d.push("hz8: " + hd.slice(0, 12).join(", "));
  if (d.length) diffs++;
  console.log(vp, r, d.length ? "DIFF\n   " + d.join("\n   ") : "SAMMA");
}
console.log("rutter med skillnad:", diffs);
await b.close();
