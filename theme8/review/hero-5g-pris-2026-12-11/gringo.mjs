// El Gringo 695 kr (2026-12-11): 1 st i en egen testkorg via köpdelens
// knapp, kontroll av varukorg (API), minikorg och kassans summa, sedan töms
// korgen. Levererad sajt utan ?preview=. Ingen order, ingen betalning.
import { chromium } from "playwright"; import fs from "node:fs"; import path from "node:path";
const DIR = path.dirname(new URL(import.meta.url).pathname), W = +(process.env.W || 1440), m = W < 768;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const api = (p, method, u) => p.evaluate(async ({ method, u }) => {
  const x = decodeURIComponent((document.cookie.match(/XSRF-TOKEN=([^;]+)/) || [])[1] || "");
  const r = await fetch("/frontend-api/" + u, { method, cache: "no-store", credentials: "same-origin", headers: { Accept: "application/json", "Content-Type": "application/json", "X-Requested-With": "XMLHttpRequest", "X-XSRF-TOKEN": x } });
  try { return await r.json(); } catch { return null; }
}, { method, u });
const b = await chromium.launch({ channel: "chrome", headless: true });
/* Samma webbläsaridentitet som projektets harness (ms5g-pdp-pilot lib/harness.mjs, ui-klart.mjs). */
const UA = m ? "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Mobile Safari/537.36" : "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36";
const ctx = await b.newContext({ viewport: { width: W, height: m ? 852 : 1000 }, isMobile: m, hasTouch: m, userAgent: UA });
const p = await ctx.newPage(); const R = { W, net: [] };
p.on("response", r => { if (/frontend-api\/cart/.test(r.url()) && r.request().method() !== "GET") r.text().then(t => R.net.push([r.request().method(), r.url().replace(/^.*frontend-api/, ""), r.status(), (r.request().postData() || "").slice(0, 200), (t.match(/"items":\[.{0,300}/) || [""])[0]])).catch(() => {}); });
await p.goto("https://hazeyse.nyehandel.se/sv/products/el-gringo-hash-strawberry-shortcake-5g", { waitUntil: "domcontentloaded", timeout: 90000 });
try { await p.getByRole("button", { name: "Godkänn alla" }).click({ timeout: 6000 }); } catch { }
await p.locator(".hz8-pp__cta").waitFor({ timeout: 60000 }); await sleep(3000);
R.pdp = await p.evaluate(() => ({ price: (document.querySelector(".hz8-pp__price") || {}).textContent, cmp: [...document.querySelectorAll(".hz8-pp__cmp")].filter(e => e.offsetParent).map(e => e.textContent), cta: (document.querySelector(".hz8-pp__cta") || {}).textContent }));
await p.locator(".hz8-pp__cta").click(); await sleep(7000);
R.ctaAfter = await p.evaluate(() => [(document.querySelector(".hz8-pp__cta") || {}).textContent, (document.querySelector(".hz8-pp__msg") || {}).textContent]);
const C = (await api(p, "GET", "cart") || {}).data;
R.cart = C ? { total: C.formatted_total, items: C.items.map(i => ({ product: i.product_id, qty: i.quantity, total: i.formatted_total })) } : null;
await p.evaluate(() => { const st = window.HZ8.store && window.HZ8.store(); if (st) return st.dispatch("cart/reload").then(() => st.dispatch("cart/open")); }); await sleep(3500);
R.minicart = await p.evaluate(() => { const a = document.getElementById("cartAside"); return a ? a.innerText.replace(/\s+/g, " ").slice(0, 400) : null; });
await p.screenshot({ path: path.join(DIR, `run/gringo-minikorg-${W}.png`) });
await p.goto("https://hazeyse.nyehandel.se/sv/checkout", { waitUntil: "domcontentloaded", timeout: 90000 }); await sleep(9000);
R.checkout = (await p.evaluate(() => document.body.innerText)).replace(/\s+/g, " ").match(/.{0,80}695.{0,80}/g);
await p.screenshot({ path: path.join(DIR, `run/gringo-kassa-${W}.png`), fullPage: true });
await p.goto("https://hazeyse.nyehandel.se/sv/products/el-gringo-hash-strawberry-shortcake-5g", { waitUntil: "domcontentloaded" }); await sleep(1500);
const now = (await api(p, "GET", "cart") || {}).data;
for (const it of (now && now.items) || []) await api(p, "DELETE", "cart/item/" + it.id);
R.cleaned = ((await api(p, "GET", "cart") || {}).data || {}).items?.length === 0;
console.log(JSON.stringify(R));
fs.writeFileSync(path.join(DIR, `run/gringo-${W}.json`), JSON.stringify(R, null, 1));
await b.close();
