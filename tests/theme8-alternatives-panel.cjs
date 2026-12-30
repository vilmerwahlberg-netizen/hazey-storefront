/* "Visa N färger i lager": en tydlig väljare med bara köpbara val. Kundens
   val och Bevaka ligger kvar tills ett annat val görs. */
"use strict";
const { main, stock, assert } = require("./support/pdp.cjs");
const STYLO = "/sv/products/ccell-stylo-vape-batteri-510", PALM = "/sv/products/ccell-palm-pro-vape-batteri-510-ganga", VIKT = "/sv/products/blommor-cbg9-60-snow-ice", CART = "/sv/products/cart-magic-sauce-magic-farmers-1ml";
const go = ".hz8-pp-altgo:visible", panel = ".hz8-panel--alt[open]";
/* Slut på alla utom de sista n; det första valet öppnas direkt. */
const last = (n) => (pr) => stock(5, (v, i) => i < pr.variants.length - n)(pr);
const choose = async (p) => { await p.locator(".hz8-pp__tile.is-out").first().click(); await p.waitForTimeout(500); };
const now = (p) => p.evaluate(() => ({ pick: HZ8.pdpProfile().selected, url: location.pathname, watch: (document.querySelector(".monitor__button") || { dataset: {} }).dataset.hz8Variant, y: scrollY, img: (document.querySelector("#product-slides .slide.active") || { dataset: {} }).dataset.imageId }));
const flow = (url, w, n, word) => ({ url, w, state: last(n), async t(p, posts) {
  await choose(p); const a = await now(p);
  assert.match(await p.locator(go).textContent(), new RegExp("^Visa " + n + " " + word + " i lager"));
  await p.locator(go).click(); await p.locator(panel).waitFor(); assert.equal(await p.locator(panel + " [data-pick]").count(), n);
  const r = await p.locator(panel).boundingBox(); assert(r.y >= 0 && r.y + r.height <= (w < 1024 ? 853 : 901) && r.x >= 0, "hela väljaren syns");
  assert.deepEqual(await now(p), a, "öppna ändrar ingenting");
  await p.keyboard.press("Escape"); await p.waitForTimeout(250); assert.equal(await p.locator(panel).count(), 0); assert.deepEqual(await now(p), a);
  assert(await p.evaluate(() => document.activeElement.matches(".hz8-pp-altgo")));
  await p.locator(go).click(); await p.locator(panel + " .hz8-panel__x").click(); await p.waitForTimeout(250); assert.deepEqual(await now(p), a, "X ändrar ingenting");
  await p.locator(go).click(); const b = p.locator(panel + " [data-pick]").first(), name = (await b.locator("strong").textContent()).trim(); await b.click(); await p.locator(".hz8-pp__cta").waitFor(); await p.waitForTimeout(500);
  const c = await now(p); assert.equal(c.pick, name); assert.equal(await p.locator(go).count(), 0);
  assert.match(await p.locator(".hz8-pp__stock").textContent(), /^I lager/); assert.equal(await p.locator(".hz8-pp__cta").getAttribute("data-state"), "ready");
  assert.equal(await p.locator(".hz8-pp__tile[aria-pressed=true] .hz8-pp__tile-name").textContent(), name);
  if (url === STYLO) assert.notEqual(c.img, a.img, "bilden följer färgen");
  assert.equal(posts.filter((x) => /cart|monitor/.test(x.path)).length, 0);
} });
main("val i lager", {
  "Stylo mobil, två färger": flow(STYLO, 393, 2, "färger"), "Stylo dator, två färger": flow(STYLO, 1440, 2, "färger"),
  "Stylo mobil 320, en färg": flow(STYLO, 320, 1, "färg"), "Palm Pro mobil, fyra färger": flow(PALM, 393, 4, "färger"),
  "vikt, dator, två": flow(VIKT, 1440, 2, "vikter"),
  "inga köpbara: ingen knapp": { url: STYLO, state: last(0), async t(p) { assert.equal(await p.locator(go).count(), 0); assert(await p.locator(".monitor__button:visible").count()); } },
  "strainlistan öppnas som förut": { url: CART + "/465", state: (pr) => stock(5, (v) => ![559, 564].includes(v.id) && pr.variants.length > 1)(pr), async t(p) {
    assert.match(await p.locator(go).textContent(), /^Visa 2 strains i lager/); await p.locator(go).click();
    assert(await p.locator(".hz8-dd.is-open").count()); assert.equal(await p.locator(panel).count(), 0); assert(p.url().endsWith("/465"));
    const r = await p.locator(".hz8-dd__opt:focus").boundingBox(); assert(r.y > 0 && r.y + r.height < 852, "listan syns på skärmen");
  } }
});
