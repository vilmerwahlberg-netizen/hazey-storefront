/* Kör efter npm run build:theme8. Publika läsningar med lokal CSS/JS.
   Framkalla en misslyckad hämtning och prova omval utan att köpa något. */
"use strict";
const { chromium, webkit } = require("playwright");
const assert = require("node:assert/strict");
const path = require("node:path");
const site = "https://hazeyse.nyehandel.se";
const assets = new URL("https://vilmerwahlberg-netizen.github.io/hazey-storefront/theme8/");

async function check(engine, width) {
  const browser = await engine.launch();
  try {
    const page = await browser.newPage({ viewport: { width, height: 852 }, serviceWorkers: "block", reducedMotion: "reduce" });
    const errors = [];
    let offline = true, localScripts = 0;
    page.on("pageerror", e => { if (!/approve-gdpr/.test(e.message)) errors.push(e.message); }); // samtyckesanropet stoppas av testet
    await page.route("**/*", route => {
      const req = route.request(), url = new URL(req.url());
      const stock = url.origin === site && url.pathname === "/frontend-api/product/state";
      if (req.method() !== "GET" && !(stock && req.method() === "POST")) return route.abort();
      if (url.href.startsWith(assets.href)) {
        const name = url.pathname.slice(assets.pathname.length);
        if (/^(?:assets\/_built\/)?(?:build\.json|hazey-theme8(?:-home)?\.(?:min\.js|css))$/.test(name)) {
          if (name.endsWith(".js")) localScripts++;
          return route.fulfill({ path: path.resolve("dist/theme8", name), headers: { "access-control-allow-origin": "*" } });
        }
      }
      if (url.origin === site && offline && url.searchParams.get("sort") === "popular") return route.fulfill({ status: 502 });
      if (url.origin !== site && !url.href.startsWith(assets.href) && !["font", "stylesheet", "image"].includes(req.resourceType())) return route.abort();
      return route.continue();
    });

    await page.goto(site + "/sv", { waitUntil: "domcontentloaded" });
    const retry = page.locator(".hz8-products__retry");
    await retry.waitFor();
    /* Samtyckesrutan dyker upp med fördröjning. En omedelbar isVisible()
       missade den ibland; då låg den (aria-modal) kvar på produktsidan och
       temat döljer medvetet köpbaren under modala lager. Vänta på den. */
    const deny = page.locator("button.cc-secondary:visible").first();
    await deny.waitFor({ timeout: 10000 }).then(() => deny.click(), () => {});
    await page.waitForFunction(() => !document.documentElement.classList.contains("show--consent"), null, { timeout: 5000 }).catch(() => {});
    assert.ok(localScripts > 0);
    assert.ok(await page.locator(".hz8-products__all:visible").isVisible());
    offline = false;
    await retry.click();
    const cards = page.locator('.hz8-products__grid[aria-busy="false"] .hz8-pcard[data-src]');
    await cards.first().waitFor();
    const urls = await cards.evaluateAll(els => els.map(el => el.dataset.src));
    assert.equal(urls.length, width < 1024 ? 4 : 5);
    assert.equal(new Set(urls).size, urls.length);
    await page.locator('[data-hz8-shelf="vapes"]').click();
    await cards.first().waitFor();
    assert.match(await page.locator(".hz8-products__all:visible").getAttribute("href"), /alla-vapes/);

    localScripts = 0;
    await page.goto(site + "/sv/products/magic-sauce-50-5g", { waitUntil: "domcontentloaded" });
    await page.setViewportSize({ width: 393, height: 852 });
    await page.waitForFunction(() => window.__HZ8_DIAGNOSTICS__?.readyReason);
    await page.locator('.hz8-pc[data-qty="5"]').click();
    assert.ok(localScripts > 0);
    const sheet = page.locator(".hz8-mix-sheet[open]"), add = sheet.locator('[data-step="1"]');
    await sheet.waitFor();
    assert.equal(await sheet.locator(".hz8-mix__slots button").count(), 5);
    for (let i = 0; i < 5; i++) await add.nth(i % await add.count()).click();
    assert.match(await sheet.locator(".hz8-mix__count").textContent(), /5 av 5 valda/);
    await sheet.locator(".hz8-mix-sheet__top button").click();
    await page.evaluate(() => document.fonts.ready);
    for (const w of [320, 393, 430]) {
      await page.setViewportSize({ width: w, height: 852 });
      await page.locator(".hz8-pp__cta").evaluate(el => scrollBy({ top: el.getBoundingClientRect().bottom + 140, behavior: "instant" }));
      const bar = page.locator(".hz8-pp-sticky.is-on");
      await bar.waitFor();
      assert.match(await bar.locator(".hz8-pp-sticky__sel").textContent(), /5[-‑]pack/);
      assert.equal(await bar.locator("button").textContent(), "Lägg i varukorgen");
      assert.ok(await bar.locator("button").evaluate(el => {
        const range = document.createRange();
        range.selectNodeContents(el);
        const box = el.getBoundingClientRect(), text = range.getBoundingClientRect();
        return box.height >= 50 && text.left >= box.left + 6 && text.right <= box.right - 6 &&
          text.top >= box.top && text.bottom <= box.bottom && box.right <= innerWidth && el.scrollWidth <= el.clientWidth;
      }), "Köpknappens innehåll måste rymmas vid " + w + " px");
    }
    assert.deepEqual(errors, []);
    console.log(engine.name(), width, "OK");
  } finally { await browser.close(); }
}

(async () => { await check(webkit, 393); await check(chromium, 1440); })().catch(e => { console.error(e); process.exitCode = 1; });
