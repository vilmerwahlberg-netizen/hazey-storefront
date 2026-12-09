// Kassareparation 2026-12: gemensam testkorg i Theme 8-previewn (riktiga varor och priser).
// Korg: Magic Sauce 3.0 2 ml 3-pack blandat (2 × Gorilla Cookies, 1 × Tinky Winky) via Theme 8-PDP:ns
// paketval, 1 st Magic Sauce 3.0 2 ml Gorilla Cookies, 1 st CBD 56% Cereal Milk + London P.C. 1+1 ml
// (längsta köpbara namnet). Ingen order. Ingenting skrivs till Nyehandel. emptyCart() tömmer korgen.
import { chromium } from "playwright";
import { ctxFor, open, ready, url, ROOT } from "../catalog-reconciliation-2026-11/lib/harness.mjs";
export { chromium, url, ROOT };
export const H = { 393: 852, 768: 1024, 1440: 900, 1920: 1080 };
export const MUA = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";
export const PDP = "/sv/products/vape-magic-sauce-magic-farmers-2ml";
export const LONG = "/sv/products/cookies-dual-chamber-cbd-vape-cereal-milk-london-pound-cake";
export const api = (p, method, u, body) => p.evaluate(async ({ method, u, body }) => {
  const x = decodeURIComponent((document.cookie.match(/XSRF-TOKEN=([^;]+)/) || [])[1] || "");
  const r = await fetch("/frontend-api/" + u, { method, credentials: "same-origin", headers: { Accept: "application/json", "Content-Type": "application/json", "X-Requested-With": "XMLHttpRequest", "X-XSRF-TOKEN": x }, body: body ? JSON.stringify(body) : undefined });
  let j = null; try { j = await r.json(); } catch { } return { status: r.status, json: j };
}, { method, u, body });
export const go = async (p, u) => { for (let i = 0; ; i++) { try { return await p.goto(u, { waitUntil: "domcontentloaded", timeout: 60000 }); } catch (e) { if (i >= 3) throw e; await p.waitForTimeout(6000 * (i + 1)); } } };
export const closeCart = async p => { await p.keyboard.press("Escape").catch(() => { }); await p.evaluate(() => { const b = document.querySelector("#cartAside .close-cart"); if (b && document.querySelector("#cart-side-wrap.is-active")) b.click(); }); await p.waitForTimeout(600); };
/* which: "external" = Nyehandels riktiga sidor och den publicerade dev-bundlen; "after" = PDP:n kör
   den här arbetskopians build (dist/theme8). Kassan kör aldrig temats JS, så valet påverkar bara PDP/varukorg. */
export async function fillCart(b, w, { which = "external", long = true } = {}) {
  const h = H[w] || 900;
  const ctx = await ctxFor(w < 768 ? { newContext: o => b.newContext({ ...o, userAgent: MUA }) } : b, w, h, { which });
  const p = await open(ctx, PDP); await ready(p, 3000);
  try { await p.getByRole("button", { name: "Godkänn alla" }).click({ timeout: 2000 }); } catch { }
  await p.locator(".hz8-pp__choice:not([hidden])").waitFor({ timeout: 30000 });
  await p.locator('.hz8-pc[data-qty="3"]').click(); await p.waitForTimeout(400);
  for (const [i, n] of ["Gorilla Cookies", "Gorilla Cookies", "Tinky Winky"].entries()) { await p.locator(`.hz8-up select[data-upslot="${i}"]`).selectOption({ label: n }); await p.waitForTimeout(150); }
  await p.locator(".hz8-pp__cta").click(); await p.waitForTimeout(4500); await closeCart(p);
  await p.locator('.hz8-pc[data-qty="0"]').click(); await p.waitForTimeout(400); await p.locator(".hz8-pp__cta").click(); await p.waitForTimeout(4500); await closeCart(p);
  if (long) {
    const r = await p.evaluate(async u => { const st = await window.HZ8.productState(u); if (!st || !st.buyable || !st.variantId) return { skipped: st }; await window.HZ8.addVariant(st.variantId, 1); return { ok: st.variantId }; }, LONG);
    if (!r.ok) console.error("långt namn ej köpbart:", JSON.stringify(r)); await p.waitForTimeout(2500); await closeCart(p);
  }
  const cart = ((await api(p, "GET", "cart")).json?.data?.items || []).map(i => i.name + " " + i.formatted_total);
  return { ctx, p, cart, h };
}
export async function toCheckout(p) {
  await go(p, url("/sv/checkout")); await p.waitForSelector("main.checkout", { timeout: 40000 });
  await p.frameLocator("#klarna-checkout-iframe").getByText("Betala köp").first().waitFor({ state: "visible", timeout: 60000 }).catch(() => console.error("Kustom ej redo"));
  await p.waitForTimeout(3000);
}
export async function emptyCart(p) {
  await go(p, url(PDP)); await p.waitForTimeout(1500);
  for (const it of ((await api(p, "GET", "cart")).json?.data?.items || [])) await api(p, "DELETE", "cart/item/" + it.id);
  return ((await api(p, "GET", "cart")).json?.data?.items || []).length === 0;
}
export async function injectCss(p, text) {
  await p.evaluate(t => { let s = document.getElementById("hz8-candidate"); if (!s) { s = document.createElement("style"); s.id = "hz8-candidate"; document.head.appendChild(s); } s.textContent = t; }, text);
  await p.waitForTimeout(900);
}
/* Simulerar att kassablocket i Theme 8:s CSS-fält (<style id="nyts">) ersätts: tar bort alla
   kassaregler i webbläsaren, behåller övrigt. Inget ändras i admin. */
export async function stripThemeCheckout(p) {
  return p.evaluate(() => {
    const s = document.getElementById("nyts"); if (!s || !s.sheet) return 0; let n = 0;
    const strip = list => { for (let i = list.cssRules.length - 1; i >= 0; i--) { const r = list.cssRules[i];
      if (r.cssRules && !r.selectorText) { strip(r); if (!r.cssRules.length) list.deleteRule(i); continue; }
      if (/checkout/.test(r.cssText) && !/^:root/.test(r.cssText)) { list.deleteRule(i); n++; } } };
    strip(s.sheet); return n;
  });
}
/* Märkning i skärmbilden (bara i bilden, inte i sidan för kund). */
export async function badge(p, text) {
  await p.evaluate(t => { let d = document.getElementById("hz8-review-badge"); if (!t) { d?.remove(); return; } if (!d) { d = document.createElement("div"); d.id = "hz8-review-badge"; document.body.appendChild(d); }
    d.textContent = t; d.style.cssText = "position:fixed;right:8px;bottom:8px;z-index:2147483647;padding:5px 9px;background:#b3261e;color:#fff;font:700 11px/1.2 -apple-system,Arial,sans-serif;letter-spacing:.04em;pointer-events:none"; }, text);
}
