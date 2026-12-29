/* Kör efter npm run build:theme8. Bara publika läsningar; lagret ändras
   enbart i svaret till testwebbläsaren. Varukorg och bevakning stoppas. */
"use strict";
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path");
const base = "https://hazeyse.nyehandel.se", home = "/sv/products/cart-magic-sauce-magic-farmers-1ml";
const pages = "https://vilmerwahlberg-netizen.github.io/hazey-storefront/theme8/", out = path.resolve("dist/theme8");
const MAIN = 465; // huvudvarianten: adressen skrivs om till den av Nyehandel
async function scenario(browser, width, target, inStock, check, early, platformLate) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, serviceWorkers: "block" });
  let release; const gate = new Promise((done) => { release = done; });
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
      /* Håll kvar temats eller Nyehandels eget lagersvar tills testet valt. */
      if (early && /variant_ids/.test(q.postData()) !== !!platformLate) await gate;
      if (d.product && d.product.variants.some((v) => v.id === MAIN)) d.product.variants.forEach((v) => {
        const on = inStock.includes(v.id);
        Object.assign(v, { buyable: on, available_stock: on ? 5 : 0, track_inventory: true, always_orderable: false });
      });
      return r.fulfill({ response: res, json: d });
    });
    const p = await ctx.newPage();
    await p.goto(base + target, { waitUntil: "domcontentloaded" });
    await p.waitForSelector("html.hz8-pp-ready .hz8-pp");
    if (early) { await early(p); release(); }
    await p.waitForFunction(() => HZ8.pdpProfile && HZ8.pdpProfile().loaded);
    await p.waitForTimeout(800);
    await check(p);
  } finally { release(); await ctx.close(); }
}
const go = ".hz8-pp-altgo", buy = ".hz8-pp__cta", watch = ".monitor__button";
/* Strainvalet är en rullista (85i); övriga varianter är kort. */
const pick = async (p, name) => {
  await p.locator("#hz8-dd-btn").click();
  await p.locator(".hz8-dd__opt", { hasText: name }).click();
};
/* Kör i sidan så fort rullistan finns, innan lagersvaret är inläst. */
const whenListed = (p, choose) => p.evaluate((choose) => new Promise((done) => {
  (function wait() {
    const rows = [...document.querySelectorAll(".hz8-dd__opt")];
    if (!rows.length) return requestAnimationFrame(wait);
    const early = !HZ8.pdpProfile().loaded;
    document.querySelector("#hz8-dd-btn").click();
    if (choose) rows.find((x) => x.textContent.includes(choose)).click();
    done({ early, order: rows.map((x) => x.dataset.value) });
  })();
}), choose);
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
        /* EN knapp som öppnar samma rullista; det länkade valet står kvar. */
        assert.match(await p.locator(go).textContent(), /^Visa 2 strains i lager/);
        assert(await top(p, go) < await top(p, watch));
        await p.locator(go).click();
        assert(p.url().endsWith("/" + MAIN), "knappen byter inte val åt kunden");
        assert.match(await p.evaluate(() => document.activeElement.textContent), /Samurai Jack/);
        await p.locator(".hz8-dd__opt", { hasText: "Samurai Jack" }).click();
        await p.locator(buy).waitFor();
        assert(p.url().endsWith("/559"));
        await pick(p, "Crazy Dog");
        await p.locator(go).waitFor();
        await p.locator(watch + '[data-hz8-variant="Crazy Dog"]').waitFor();
      }),
      scenario(b, 393, home + "/" + MAIN, [559, 564], async (p) => {
        assert(await top(p, go) < await top(p, watch));
        assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      }),
      scenario(b, 393, home + "/" + MAIN, [564], async (p) => {
        assert.match(await p.locator(go).textContent(), /^Visa 1 strain i lager/);
      }),
      /* Kundens eget val före lagersvaret får inte skrivas över. */
      scenario(b, 1372, home, [558], async (p) => {
        assert.equal(await p.locator(watch).getAttribute("data-hz8-variant"), "Crazy Dog");
        assert.match(await p.locator(go).textContent(), /^Visa 1 strain i lager/);
      }, async (p) => assert((await whenListed(p, "Crazy Dog")).early)),
      /* En öppen rullista får inte sorteras om under kundens finger. */
      scenario(b, 1372, home, [558], async (p) => {
        const now = await p.evaluate(() => ({ order: [...document.querySelectorAll(".hz8-dd__opt")].map((x) => x.dataset.value),
          focus: !!document.activeElement.closest(".hz8-dd__opt") }));
        assert.deepEqual(now, { order: p.before.order, focus: true });
        await p.locator(".hz8-dd__opt", { hasText: "Crazy Dog" }).click();
        await p.locator(watch + '[data-hz8-variant="Crazy Dog"]').waitFor();
        await p.waitForTimeout(500);
        assert(p.url().endsWith("/466"), "förvalet får inte ersätta kundens val");
      }, async (p) => { p.before = await whenListed(p); assert(p.before.early); }),
      /* Stängs listan utan val görs förvalet då. */
      scenario(b, 393, home, [558], async (p) => {
        assert(!p.url().endsWith("/558"));
        await p.keyboard.press("Escape");
        await p.locator(buy).waitFor();
        assert(p.url().endsWith("/558"));
      }, async (p) => assert((await whenListed(p)).early)),
      /* Nyehandels väljare kommer efter temats lagersvar. */
      scenario(b, 1372, home, [558], async (p) => {
        await p.locator(buy).waitFor();
        assert(p.url().endsWith("/558"));
      }, async (p) => p.waitForFunction(() => HZ8.pdpProfile().loaded && !document.querySelector("#product-variants select")), true),
      scenario(b, 393, home, [558, 564], async (p) => {
        await p.waitForURL("**/564");
        await p.locator(buy).waitFor();
      }, async (p) => {
        await p.waitForFunction(() => HZ8.pdpProfile().loaded && !document.querySelector("#product-variants select"));
        await whenListed(p, "Kowa Bunga");
      }, true),
      scenario(b, 393, home + "/" + MAIN, [], async (p) => {
        assert.equal(await p.locator(go + ":visible").count(), 0);
        assert(await p.locator(watch).isVisible());
      })
    ]);
    console.log("OK · slutsålt val visar det som finns i lager");
  } finally { await b.close(); }
})().catch((e) => { console.error(e); process.exit(1); });
