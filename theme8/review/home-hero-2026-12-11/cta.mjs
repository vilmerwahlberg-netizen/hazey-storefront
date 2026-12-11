// Klickar heroknapparna på den aktiva sajten och kontrollerar målsidan.
import { chromium } from "playwright";
const b = await chromium.launch({ channel: "chrome", headless: true });
for (const [W, H] of [[1440, 1080], [393, 852]]) for (const sel of [".hz8-hero__primary", ".hz8-hero__secondary"]) {
  const m = W < 768; const p = await (await b.newContext({ viewport: { width: W, height: H }, isMobile: m, hasTouch: m })).newPage();
  await p.goto("https://hazeyse.nyehandel.se/"); await p.waitForSelector(sel);
  await p.locator("button.cc-secondary").first().click({ timeout: 6000 }).catch(() => {});
  const [res] = await Promise.all([p.waitForNavigation(), p.locator(sel).click()]);
  await p.waitForTimeout(2500);
  console.log(W, sel, res && res.status(), new URL(p.url()).pathname, "|", (await p.title()).slice(0, 50), "| produkter:", await p.locator(".product-card, .hz8-card, [data-hz8-card], .products .product").count());
  await p.context().close();
}
await b.close();
