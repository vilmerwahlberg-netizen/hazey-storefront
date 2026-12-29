/* Kör efter npm run build:theme8. Bara publika läsningar; lagret ändras
   enbart i svaret till testwebbläsaren. Varukorg och bevakning stoppas. */
"use strict";
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path");
const base = "https://hazeyse.nyehandel.se", home = "/sv/products/cart-magic-sauce-magic-farmers-1ml";
const pages = "https://vilmerwahlberg-netizen.github.io/hazey-storefront/theme8/", out = path.resolve("dist/theme8");
const MAIN = 465; // huvudvarianten: adressen skrivs om till den av Nyehandel
async function scenario(browser, width, target, inStock, check) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, serviceWorkers: "block" });
  try {
    await ctx.route("**/*", async (r) => {
      const q = r.request(), u = new URL(q.url()), state = u.origin === base && u.pathname === "/frontend-api/product/state";
      if (u.href.startsWith(pages)) {
        const f = path.join(out, u.pathname.slice(new URL(pages).pathname.length));
        if (fs.existsSync(f) && fs.statSync(f).isFile()) return r.fulfill({ path: f, headers: { "access-control-allow-origin": "*" } });
      }
      if (q.method() !== "GET" && !state) return r.abort();
      if (!state) return r.continue();
      const res = await r.fetch(), d = await res.json();
      if (d.product && d.product.variants.some((v) => v.id === MAIN)) d.product.variants.forEach((v) => {
        const on = inStock.includes(v.id);
        Object.assign(v, { buyable: on, available_stock: on ? 5 : 0, track_inventory: true, always_orderable: false });
      });
      return r.fulfill({ response: res, json: d });
    });
    const p = await ctx.newPage();
    await p.goto(base + target, { waitUntil: "domcontentloaded" });
    await p.waitForSelector("html.hz8-pp-ready .hz8-pp");
    await p.waitForFunction(() => HZ8.pdpProfile && HZ8.pdpProfile().loaded);
    await p.waitForTimeout(800);
    await check(p);
  } finally { await ctx.close(); }
}
const go = ".hz8-pp-altgo", items = ".hz8-pp-alts__item", buy = ".hz8-pp__cta", watch = ".monitor__button";
const top = async (p, s) => (await p.locator(s).first().boundingBox()).y;
(async () => {
  const b = await chromium.launch();
  try {
    await Promise.all([
      scenario(b, 1372, home, [558, 564], async (p) => {
        assert(await p.locator(buy).isVisible(), "öppnas på ett val i lager");
        assert.equal(await p.locator(go + ":visible").count(), 0);
      }),
      scenario(b, 1372, home + "/" + MAIN, [559, 564], async (p) => {
        assert.match(await p.locator(go).textContent(), /^Visa Samurai Jack/);
        assert.deepEqual(await p.locator(items).allInnerTexts(), ["Samurai Jack", "Kowa Bunga"]);
        assert(await top(p, items) < await top(p, go) && await top(p, go) < await top(p, watch));
        await p.locator(go).click();
        await p.locator(buy).waitFor();
        assert(p.url().endsWith("/559"));
        await p.locator('.hz8-pp__tile[aria-label^="Crazy Dog"]').click();
        await p.locator(go).waitFor();
        assert.equal(await p.locator(watch).getAttribute("data-hz8-variant"), "Crazy Dog");
      }),
      scenario(b, 393, home + "/" + MAIN, [559, 564], async (p) => {
        assert(await top(p, go) < await top(p, watch) && await top(p, watch) < await top(p, items));
        assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      }),
      scenario(b, 393, home + "/" + MAIN, [564], async (p) => {
        assert.match(await p.locator(go).textContent(), /^Visa Kowa Bunga/);
        assert.equal(await p.locator(items + ":visible").count(), 0);
      }),
      scenario(b, 393, home + "/" + MAIN, [], async (p) => {
        assert.equal(await p.locator(go + ":visible").count(), 0);
        assert(await p.locator(watch).isVisible());
      })
    ]);
    console.log("OK · slutsålt val visar det som finns i lager");
  } finally { await b.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
