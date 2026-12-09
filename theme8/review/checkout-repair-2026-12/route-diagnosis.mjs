// Diagnos: följer den verkliga vägen Theme 8-PDP -> köpknapp -> varukorg -> "Till kassan"
// i Nyehandels riktiga preview, UTAN injektion eller interception. Jämför med direktlänken.
// Läser bara. Ingen order. Korgen töms efteråt.
import { chromium } from "playwright"; import fs from "node:fs"; import path from "node:path";
const DIR = path.dirname(new URL(import.meta.url).pathname);
const PV = "v9kzdmqz4w60l5n", BASE = "https://hazeyse.nyehandel.se";
const PDP = "/sv/products/vape-magic-sauce-magic-farmers-2ml";
const W = Number(process.env.W || 393), H = W < 768 ? 852 : 900, M = W < 768;
const UA = M ? "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1"
             : "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36";
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: M ? 2 : 1, isMobile: M, hasTouch: M, userAgent: UA });
const p = await ctx.newPage(); const nav = [];
p.on("framenavigated", f => { if (f === p.mainFrame()) nav.push(f.url()); });
const probe = () => p.evaluate(() => {
  const nyts = document.getElementById("nyts")?.textContent || "";
  const q = s => document.querySelector(s); const cs = (s, pe) => { const e = q(s); if (!e) return null; const c = getComputedStyle(e, pe || null);
    return { ff: c.fontFamily.slice(0, 40), fs: c.fontSize, fw: c.fontWeight, content: pe ? c.content : undefined, pad: c.padding, h: Math.round(e.getBoundingClientRect().height) }; };
  return { url: location.href, previewInUrl: location.search.includes("preview="),
    cookies: document.cookie.split(";").map(s => s.trim().split("=")[0]),
    themeLinks: [...document.querySelectorAll("link[rel=stylesheet]")].map(l => l.href).filter(h => /theme|hazey|nyts|custom/i.test(h)).slice(0, 8),
    nytsLen: nyts.length, johnHenric: nyts.includes("John Henrics öppna struktur"), oldTask18: nyts.includes("Trygg kassa"), pkgBlock: nyts.includes("GENERERAD av build-theme8.js"),
    hz8Tokens: !!getComputedStyle(document.documentElement).getPropertyValue("--hz8-font-display"),
    bodyClass: document.body.className,
    infoBefore: cs(".checkout-information", "::before"), summaryBefore: cs(".checkout-items-summary", "::before"),
    payH2: cs(".payment > h2"), shipH2: cs(".shipping > h2"), shipH4: cs(".shipping .options .description h4"), shipPrice: cs(".shipping .options .price"),
    countrySelect: cs(".country-select select"), countryLabel: cs(".checkout-information > .columns .placeholder"),
    total: cs(".checkout-total") };
});
const out = { width: W };
try {
  await p.goto(`${BASE}${PDP}?preview=${PV}`, { waitUntil: "domcontentloaded", timeout: 60000 }); await p.waitForTimeout(6000);
  try { await p.getByRole("button", { name: "Godkänn alla" }).click({ timeout: 3000 }); } catch {}
  out.pdp = await p.evaluate(() => ({ url: location.href, hz8: !!window.HZ8, cta: !!document.querySelector(".hz8-pp__cta") }));
  await p.locator(".hz8-pp__choice:not([hidden])").waitFor({ timeout: 30000 }).catch(() => {});
  if (await p.locator('.hz8-pc[data-qty="0"]').count()) await p.locator('.hz8-pc[data-qty="0"]').click();
  await p.waitForTimeout(400); await p.locator(".hz8-pp__cta").click(); await p.waitForTimeout(5000);
  // Varukorgens kassaknapp (den kunden faktiskt trycker på).
  const btn = p.locator("#cartAside").locator("a, button").filter({ hasText: /kassa/i }).first();
  out.cartButton = await btn.evaluate(e => ({ tag: e.tagName, text: e.innerText.trim(), href: e.getAttribute("href"), cls: e.className })).catch(e => String(e));
  await btn.click(); await p.waitForURL(/checkout/, { timeout: 30000 }); await p.waitForSelector("main.checkout", { timeout: 40000 }); await p.waitForTimeout(5000);
  out.viaCart = await probe(); out.navChain = [...nav];
  await p.screenshot({ path: path.join(DIR, `shots/diag-via-cart-${W}.png`) });
  // Samma session, direktlänken med preview.
  await p.goto(`${BASE}/sv/checkout?preview=${PV}`, { waitUntil: "domcontentloaded", timeout: 60000 }); await p.waitForSelector("main.checkout"); await p.waitForTimeout(5000);
  out.direct = await probe();
  await p.screenshot({ path: path.join(DIR, `shots/diag-direct-${W}.png`) });
  // Och tillbaka till /sv/checkout utan parameter, efter att preview besökts direkt (sessionsbunden preview?).
  await p.goto(`${BASE}/sv/checkout`, { waitUntil: "domcontentloaded", timeout: 60000 }); await p.waitForSelector("main.checkout"); await p.waitForTimeout(4000);
  out.plainAfterDirect = await probe();
} catch (e) { out.error = String(e); console.error(e); }
// Töm korgen.
out.cleaned = await p.evaluate(async () => {
  const x = decodeURIComponent((document.cookie.match(/XSRF-TOKEN=([^;]+)/) || [])[1] || "");
  const h = { Accept: "application/json", "Content-Type": "application/json", "X-Requested-With": "XMLHttpRequest", "X-XSRF-TOKEN": x };
  const items = (await (await fetch("/frontend-api/cart", { headers: h, credentials: "same-origin" })).json())?.data?.items || [];
  for (const it of items) await fetch("/frontend-api/cart/item/" + it.id, { method: "DELETE", headers: h, credentials: "same-origin" });
  return ((await (await fetch("/frontend-api/cart", { headers: h, credentials: "same-origin" })).json())?.data?.items || []).length === 0;
}).catch(e => String(e));
fs.writeFileSync(path.join(DIR, `runs/route-diagnosis-${W}.json`), JSON.stringify(out, null, 1));
console.log(JSON.stringify(out, null, 1));
await b.close();
