import { launch, ctxFor, openHome, sleep } from "../../home-bestsellers-row-2026-12/lib.mjs";
const b = await launch();
for (const which of ["before", "after"]) for (const [w, h] of [[393, 852], [1440, 900]]) {
  const ctx = await ctxFor(b, w, h, which); const p = await openHome(ctx);
  await p.evaluate(() => { for (const el of document.querySelectorAll("body *")) { if (getComputedStyle(el).position === "fixed" && /Vi använder cookies|första ordern/.test(el.textContent || "") && el.textContent.length < 600) el.style.setProperty("display", "none", "important"); } document.querySelector("#store-header").style.visibility = "hidden"; });
  for (const s of [".hz8-gd", ".hz8-nl", ".hz8-footer"]) { await p.evaluate(s => document.querySelector(s)?.scrollIntoView({ block: "center" }), s); await sleep(1000); }
  await p.waitForFunction(() => !document.querySelector(".hz8-gd [data-hz8-loading]"), null, { timeout: 20000 }).catch(() => {});
  await p.evaluate(() => Promise.all([...document.querySelectorAll(".hz8-gd img")].map(i => { i.loading = "eager"; return i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }); }))); await sleep(1200);
  const tag = which === "before" ? "r2" : "r3";
  const box = await p.evaluate(() => { const g = document.querySelector(".hz8-gd").getBoundingClientRect(), n = document.querySelector(".hz8-nl").getBoundingClientRect(), f = document.querySelector(".hz8-footer").getBoundingClientRect(); return { gy: g.top + scrollY, gb: g.bottom + scrollY, ny: n.top + scrollY, fy: f.top + scrollY }; });
  await p.screenshot({ path: `shots/close-${tag}-${w}-cards.png`, fullPage: true, clip: { x: 0, y: box.gy - 10, width: w, height: box.gb - box.gy + 20 } });
  await p.screenshot({ path: `shots/close-${tag}-${w}-nl.png`, fullPage: true, clip: { x: 0, y: box.ny - 16, width: w, height: box.fy - box.ny + 56 } });
  await ctx.close(); }
await b.close(); console.log("ok");
