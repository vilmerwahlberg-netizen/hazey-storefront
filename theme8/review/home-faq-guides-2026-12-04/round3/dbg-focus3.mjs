import { launch, ctxFor, openHome, sleep } from "../../home-bestsellers-row-2026-12/lib.mjs";
const b = await launch(); const ctx = await ctxFor(b, 393, 852, "after"); const p = await openHome(ctx);
await p.evaluate(() => { for (const el of document.querySelectorAll("body *")) { if (getComputedStyle(el).position === "fixed" && /Vi använder cookies/.test(el.textContent || "") && el.textContent.length < 600) el.style.setProperty("display", "none", "important"); } });
await p.evaluate(() => document.querySelector(".hz8-gd").scrollIntoView({ block: "center" })); await p.waitForSelector(".hz8-gd-card--article"); await sleep(800);
await p.evaluate(() => [...document.querySelectorAll(".hz8-faq__more a")].pop().focus());
for (let i = 0; i < 3; i++) { await p.keyboard.press("Tab"); await sleep(400);
  console.log(await p.evaluate(() => { const a = document.activeElement; const r = a.getBoundingClientRect(); const cc = a.closest(".hz8-gd-card"); if (!cc) return a.textContent.slice(0, 40); const c = cc.getBoundingClientRect(); return { t: a.textContent, a: [r.left, r.right, r.top, r.bottom].map(Math.round), card: [c.left, c.right, c.top, c.bottom].map(Math.round), ih: innerHeight, iw: innerWidth }; }));
  await p.screenshot({ path: `shots/focus3-${i}.png` }); }
await b.close();
