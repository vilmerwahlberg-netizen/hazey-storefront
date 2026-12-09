// Aktivt Theme 8 utan ?preview=: startsida, kassans stil och vägen PDP -> minikorg -> kassa.
// Kör: VP=393|1440 node hem-kassa.mjs   (alltid ny webbläsarsession, ingen preview, ingen order)
import fs from "node:fs"; import path from "node:path";
import { chromium } from "playwright";
const DIR = path.dirname(new URL(import.meta.url).pathname), VP = +(process.env.VP || 1440), M = VP < 768;
const UA = M ? "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1" : "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36";
fs.mkdirSync(path.join(DIR, "shots"), { recursive: true }); fs.mkdirSync(path.join(DIR, "run"), { recursive: true });
const B = "https://hazeyse.nyehandel.se";
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: VP, height: M ? 852 : 900 }, deviceScaleFactor: M ? 2 : 1, isMobile: M, hasTouch: M, userAgent: UA });
const p = await ctx.newPage(); const errors = [];
p.on("pageerror", e => errors.push(String(e))); p.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
const R = { vp: VP, checks: {}, urls: [] };
const theme = () => p.evaluate(() => ({ url: location.href, hz8: document.documentElement.classList.contains("hz8"), boot: document.documentElement.classList.contains("hz8-boot"), loader: !!document.querySelector("[data-hz8-dev-js]"), legacy: !!document.querySelector('script[src*="hazey-storefront@"]'), overflow: document.documentElement.scrollWidth - innerWidth, h1: (document.querySelector("h1") || {}).textContent }));
// 1. Startsidan
await p.goto(B + "/", { waitUntil: "domcontentloaded" }); await p.waitForTimeout(6000);
try { await p.getByRole("button", { name: "Godkänn alla" }).click({ timeout: 2000 }); } catch { }
R.home = await theme();
R.home.sections = await p.evaluate(() => [...document.querySelectorAll("#store-main h2")].filter(e => e.offsetParent).map(e => e.textContent.trim().replace(/\s+/g, " ")).slice(0, 14));
R.home.shippingPromise = await p.evaluate(() => /Fri frakt från 499/.test(document.body.innerText));
R.checks.hemTheme8 = R.home.hz8 && !R.home.boot && R.home.loader && !R.home.legacy && !/preview=/.test(R.home.url) && R.home.overflow <= 0;
await p.screenshot({ path: path.join(DIR, "shots", `hem-${VP}.png`) });
// 2. PDP -> 1 st i korgen -> minikorg -> Till kassan
await p.goto(B + "/sv/products/magic-sauce-50-5g", { waitUntil: "domcontentloaded" }); await p.waitForTimeout(6000);
R.pdp = await theme();
R.pdp.packs = await p.evaluate(() => [...document.querySelectorAll("[class*=hz8-pkg], [class*=pkg-] button, [data-pkg], [class*=package]")].filter(e => e.offsetParent).map(e => e.textContent.replace(/\s+/g, " ").trim()).filter(t => /3-pack|5-pack|1 st/i.test(t)).slice(0, 4));
const add = p.locator("button:visible").filter({ hasText: /^\s*(Lägg i varukorg|Köp|Lägg till)/i }).first();
await add.click(); await p.waitForTimeout(3500);
R.minicart = await p.evaluate(() => { const a = document.querySelector("#cartAside, .cart-aside, [class*=minicart]"); return a ? a.innerText.replace(/\s+/g, " ").slice(0, 300) : null; });
const toCheckout = p.locator("a:visible, button:visible").filter({ hasText: /Till kassan/i }).first();
if (await toCheckout.count()) { await toCheckout.click(); } else { await p.goto(B + "/sv/checkout"); }
await p.waitForURL(/checkout/, { timeout: 20000 }); await p.waitForTimeout(7000);
R.checkout = await p.evaluate(() => {
  const root = getComputedStyle(document.documentElement);
  const h = [...document.querySelectorAll("h1,h2,h3")].filter(e => e.offsetParent).slice(0, 6).map(e => e.textContent.trim().replace(/\s+/g, " ") + " | " + getComputedStyle(e).fontFamily.split(",")[0]);
  return { url: location.href, coVar: getComputedStyle(document.body).getPropertyValue("--co-sel-top").trim(), bodyCls: document.body.className, headings: h, kustom: !!document.querySelector("iframe[src*=kustom], iframe[src*=klarna], #kco-iframe, [id*=kustom]"), testMode: null, newsletterChecked: [...document.querySelectorAll("input[type=checkbox]")].filter(i => /nyhetsbrev/i.test((i.closest("label, div") || {}).innerText || "")).map(i => i.checked), overflow: document.documentElement.scrollWidth - innerWidth, rows: document.body.innerText.match(/Magic Sauce[^\n]{0,60}/g) };
});
R.checks.kassaUtanPreview = /\/sv\/checkout/.test(R.checkout.url) && !/preview=/.test(R.checkout.url) && !!R.checkout.coVar && R.checkout.overflow <= 0;
R.checks.kassaHarVaran = !!(R.checkout.rows && R.checkout.rows.length);
await p.screenshot({ path: path.join(DIR, "shots", `kassa-${VP}.png`) });
// 3. Töm korgen (ingen order)
R.cleaned = await p.evaluate(async () => { const x = decodeURIComponent((document.cookie.match(/XSRF-TOKEN=([^;]+)/) || [])[1] || ""); const H = { Accept: "application/json", "Content-Type": "application/json", "X-Requested-With": "XMLHttpRequest", "X-XSRF-TOKEN": x }; const c = await (await fetch("/frontend-api/cart", { headers: H, credentials: "same-origin" })).json(); const items = (c.data || c).items || (c.cart || {}).items || []; for (const it of items) await fetch("/frontend-api/cart/item/" + (it.id || it.cart_item_id), { method: "DELETE", headers: H, credentials: "same-origin" }); const c2 = await (await fetch("/frontend-api/cart", { headers: H, credentials: "same-origin" })).json(); return ((c2.data || c2).items || (c2.cart || {}).items || []).length; });
R.errors = errors.filter(e => !/trustpilot|gtm|google|Failed to load resource|klaviyo|kustom|klarna|recaptcha/i.test(e)).slice(0, 10);
R.pass = Object.values(R.checks).every(Boolean) && R.cleaned === 0;
fs.writeFileSync(path.join(DIR, "run", `hem-kassa-${VP}.json`), JSON.stringify(R, null, 1));
console.log(`### hem-kassa ${VP}: ${R.pass ? "PASS" : "FAIL"} ` + JSON.stringify({ checks: R.checks, cleaned: R.cleaned, errors: R.errors.length, testMode: R.checkout.testMode, ship: R.home.shippingPromise, packs: R.pdp.packs, nl: R.checkout.newsletterChecked }));
await b.close();
