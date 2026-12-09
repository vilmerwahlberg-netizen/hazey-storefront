// Alla produkter: kartlägg raderna under rubriken på mobil (preview eller lokal build).
// Kör: WHICH=external|after VP=393 TAG=fore node probe-alla.mjs
import fs from "node:fs"; import path from "node:path";
import { chromium, ctxFor, open, ready } from "../ms5g-pdp-pilot-2026-12/lib/harness.mjs";
const DIR = path.dirname(new URL(import.meta.url).pathname);
const WHICH = process.env.WHICH || "external", VP = +(process.env.VP || 393), TAG = process.env.TAG || WHICH, M = VP < 768;
const b = await chromium.launch();
const ctx = await ctxFor(M ? { newContext: o => b.newContext({ ...o, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1" }) } : b, VP, M ? 852 : 1000, { which: WHICH });
const p = await open(ctx, "/sv/categories/alla-produkter"); await ready(p, 4500);
try { await p.getByRole("button", { name: "Godkänn alla" }).click({ timeout: 1500 }); } catch { }
await p.waitForTimeout(800);
const info = await p.evaluate(() => {
  const vis = e => e && e.offsetParent !== null && e.getBoundingClientRect().height > 0;
  const h1 = document.querySelector("h1"); const y0 = h1 ? h1.getBoundingClientRect().top : 0;
  const rows = [...document.querySelectorAll("#store-main *")].filter(e => vis(e) && e.children.length >= 3 && e.getBoundingClientRect().top < y0 + 600 && e.getBoundingClientRect().top >= y0 - 10 && [...e.children].every(c => /^(A|BUTTON|LI|LABEL)$/.test(c.tagName) || c.querySelector("a,button")))
    .map(e => ({ sel: e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + "." + [...e.classList].join("."), parent: e.parentElement.className, top: Math.round(e.getBoundingClientRect().top), h: Math.round(e.getBoundingClientRect().height), items: [...e.children].map(c => c.textContent.replace(/\s+/g, " ").trim()).slice(0, 14) }));
  const txt = [...document.querySelectorAll("body *")].filter(e => vis(e) && e.children.length === 0 && /produkter/i.test(e.textContent) && e.textContent.length < 80).map(e => ({ t: e.textContent.trim(), cls: e.className, ph: "" }));
  const inputs = [...document.querySelectorAll("input")].filter(vis).map(i => ({ ph: i.placeholder, cls: i.className, name: i.name }));
  return { url: location.href, h1: h1 && h1.textContent.trim(), rows, txt, inputs, cards: document.querySelectorAll(".product-card, .product-item, [class*=product-card]").length };
});
fs.mkdirSync(path.join(DIR, "shots", TAG), { recursive: true });
await p.screenshot({ path: path.join(DIR, "shots", TAG, `alla-${VP}-top.png`) });
fs.writeFileSync(path.join(DIR, "run", `alla-${TAG}-${VP}.json`), JSON.stringify(info, null, 1));
console.log(JSON.stringify(info, null, 1).slice(0, 5000));
await b.close();
