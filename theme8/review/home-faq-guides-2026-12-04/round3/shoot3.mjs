// node shoot.mjs <tag> <before|after> [WxH,...]
// Kapitlet omdömen -> FAQ -> guider -> nyhetsbrevets början. Lokal build injiceras i den externa Theme 8-previewn (inget skrivs).
import { launch, ctxFor, openHome, sleep } from "../../home-bestsellers-row-2026-12/lib.mjs"; import fs from "node:fs"; import path from "node:path";
const DIR = path.dirname(new URL(import.meta.url).pathname);
const [tag = "after", which = "after", sz] = process.argv.slice(2);
const sizes = (sz || "393x852,1440x900,1920x1080,320x700,430x932").split(",").map(s => s.split("x").map(Number));
const HIDE = () => { for (const el of document.querySelectorAll("body *")) { const cs = getComputedStyle(el); if (cs.position === "fixed" && (/Vi använder cookies/.test(el.textContent || "") || /första ordern/.test(el.textContent || "")) && el.textContent.length < 600) el.style.setProperty("display", "none", "important"); } document.querySelectorAll(".hz8-nl-sticky").forEach(e => e.style.setProperty("display", "none", "important")); };
const b = await launch(); const out = {};
for (const [w, h] of sizes) {
  const ctx = await ctxFor(b, w, h, which); const p = await openHome(ctx); await p.evaluate(HIDE);
  for (const sel of [".hz8-rv", ".hz8-fbc", ".hz8-faq", ".hz8-gd", ".hz8-nl"]) { await p.evaluate(s => document.querySelector(s)?.scrollIntoView({ block: "center" }), sel); await sleep(1300); }
  await p.waitForFunction(() => { const f = document.querySelector(".hz8-rv__tp-box iframe"); return f && f.getBoundingClientRect().height > 10; }, null, { timeout: 20000 }).catch(() => {});
  await p.waitForFunction(() => !document.querySelector(".hz8-gd [data-hz8-loading]"), null, { timeout: 20000 }).catch(() => {});
  await p.evaluate(() => Promise.race([new Promise(r => setTimeout(r, 8000)), Promise.all([...document.querySelectorAll(".hz8-gd img, .hz8-faq img")].map(i => { i.loading = "eager"; return i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }); }))]));
  await sleep(2500); await p.evaluate(HIDE);
  await p.evaluate(() => { const hd = document.querySelector("#store-header"); if (hd) hd.style.setProperty("visibility", "hidden", "important"); document.activeElement?.blur(); });
  const R = s => p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y + scrollY), w: Math.round(r.width), h: Math.round(r.height), b: Math.round(r.bottom + scrollY) }; }, s);
  const m = { rv: await R(".hz8-rv"), fb: await R(".hz8-fbc"), faq: await R(".hz8-home .hz8-faq"), gd: await R(".hz8-gd"), nl: await R(".hz8-nl"), footer: await R(".hz8-footer"), docW: await p.evaluate(() => document.documentElement.scrollWidth) };
  m.links = await p.evaluate(() => [...document.querySelectorAll(".hz8-faq a, .hz8-gd a")].map(a => ({ t: a.textContent.trim().replace(/\s+/g, " ").slice(0, 60), href: a.getAttribute("href"), vis: a.getBoundingClientRect().width > 0 })));
  const docH = await p.evaluate(() => document.documentElement.scrollHeight);
  const nlOk = m.nl && m.nl.h > 0; const y0 = Math.max(0, (m.fb ? m.fb.y : m.rv.b) - 60), y1 = Math.min(docH, m.footer ? m.footer.y + (w < 768 ? 230 : 190) : m.gd.b + 100);
  await p.screenshot({ path: path.join(DIR, `shots/${tag}-${w}-chapter.png`), fullPage: true, clip: { x: 0, y: y0, width: w, height: y1 - y0 } });
  if (m.footer) { const ey = Math.max(0, m.footer.y - 220); await p.screenshot({ path: path.join(DIR, `shots/${tag}-${w}-edge.png`), fullPage: true, clip: { x: 0, y: ey, width: w, height: Math.min(docH - ey, 340) } }); }
  m.sticky = await p.evaluate(() => !!document.querySelector(".hz8-nl-sticky"));
  for (const [k, sel] of [["faq", ".hz8-home .hz8-faq"], ["gd", ".hz8-gd"]]) { const r = m[k]; if (!r) continue; await p.evaluate(y => window.scrollTo(0, y), Math.max(0, r.y - Math.max(40, Math.round((h - r.h) / 2)))); await sleep(900); await p.screenshot({ path: path.join(DIR, `shots/${tag}-${w}-${k}-view.png`) }); }
  m.errors = p.errors; m.assets = ctx.stats.assets.filter(a => /_built/.test(a)); out[w] = m; await ctx.close();
}
fs.writeFileSync(path.join(DIR, `shots-${tag}.json`), JSON.stringify(out, null, 1)); await b.close();
console.log(JSON.stringify(Object.fromEntries(Object.entries(out).map(([k, v]) => [k, { faq: v.faq && v.faq.h, gd: v.gd && v.gd.h, docW: v.docW, err: v.errors.length, built: v.assets }]))));
