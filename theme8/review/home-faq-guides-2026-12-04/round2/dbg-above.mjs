import { launch, ctxFor, openHome, sleep } from "../../home-bestsellers-row-2026-12/lib.mjs";
const b = await launch(); const res = {};
for (const which of ["before", "after"]) { const ctx = await ctxFor(b, 393, 852, which); const p = await openHome(ctx);
  for (const s of [".hz8-rv", ".hz8-faq", ".hz8-gd"]) { await p.evaluate(s => document.querySelector(s)?.scrollIntoView({ block: "center" }), s); await sleep(900); }
  res[which] = await p.evaluate(() => { const kids = [...document.querySelector(".hz8-home").children]; const fi = kids.findIndex(k => k.classList.contains("hz8-faq")); return kids.slice(0, fi).map(k => k.className.toString().slice(0, 50) + " h" + Math.round(k.getBoundingClientRect().height) + " t" + k.textContent.replace(/\s+/g, " ").trim().length); });
  await ctx.close(); }
res.before.forEach((x, i) => { if (x !== res.after[i]) console.log("DIFF", i, x, "|", res.after[i]); }); console.log(res.before.length, res.after.length); await b.close();
