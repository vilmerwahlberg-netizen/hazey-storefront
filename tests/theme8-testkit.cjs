/* Testkit från kategoriernas gröna ruta. 301 mot butikens riktiga data med
   stoppad korg, 338 helt simulerat. Inget når varukorgen i butiken. */
"use strict";
const { main, stock, assert } = require("./support/pdp.cjs");
const K = require("./support/kit338.cjs");
const VAPES = "/sv/categories/alla-vapes", BUDS = "/sv/categories/blommor-buds", HASCH = "/sv/categories/hasch";
const box = ".hz8-panel--kit[open]", cta = ".hz8-pguide__cta", ready = ".hz8-pguide", go = box + " .hz8-panel__go";
const text = (p) => p.evaluate(() => [".hz8-pguide__title", ".hz8-pguide__cta span", ".hz8-pguide__steps"].map((s) => document.querySelector(s).textContent));
const items = (posts) => posts.filter((x) => /cart\/item$/.test(x.path));
const open = async (p) => { await p.locator(cta).click(); await p.locator(box).waitFor(); await p.waitForFunction(() => !document.querySelector(".hz8-panel--kit select:disabled")); };
const pick = async (p, i, n = 1) => { const s = p.locator(box + " select").nth(i), v = await s.locator("option:not([disabled])").nth(n).getAttribute("value"); await s.selectOption(v); return v; };
/* Korgens antal ökar först när köpet är godkänt. */
let sold = 0;
const cart = (o = {}) => ({
  write: async (r, u, body, posts) => { if (!/cart\/item$/.test(u.pathname)) return false; if (o.wait) await new Promise((d) => setTimeout(d, o.wait)); if (o.fail && items(posts).length <= o.fail) { await r.fulfill({ status: o.status || 406, json: { cart_item_data_is_invalid: true } }); return true; } await r.fulfill({ json: {} }); return true; },
  get: async (r, u, posts) => {
    if (u.pathname === K.route) { await r.fulfill({ contentType: "text/html", body: K.html }); return true; }
    if (u.pathname !== "/frontend-api/cart") return false;
    const x = await r.fetch(), d = await x.json(), c = d.data; if (c && items(posts).length > (o.fail || 0)) c.quantity_count = (+c.quantity_count || 0) + 1; await r.fulfill({ response: x, json: d }); return true;
  }
});
const buyFlow = (url, w, n, price, extra) => Object.assign({ url, w, ready, state: stock(9) }, cart({ wait: 300 }), extra, { async t(p, posts) {
  await p.locator(cta).scrollIntoViewIfNeeded(); const y = await p.evaluate(() => scrollY); await open(p);
  assert.equal((await p.locator(box + " .hz8-kit__sum strong").textContent()).replace(/\s/g, " "), price, "priset syns direkt"); assert.equal(await p.locator(box + " .hz8-kit__sum svg").count(), 0);
  assert.match(await p.locator(go).textContent(), new RegExp("Välj " + n + " till")); await p.locator(go).click({ force: true }); assert(await p.evaluate(() => document.activeElement.tagName === "SELECT")); assert.equal(items(posts).length, 0);
  const ids = []; for (let i = 0; i < n - 1; i++) ids.push(await pick(p, i)); assert.match(await p.locator(go).textContent(), /Välj 1 till/); assert.match(await p.locator(box + " .hz8-kit__sum p").textContent(), new RegExp(`${n - 1} av ${n} valda`));
  await p.keyboard.press("Escape"); await p.waitForTimeout(200); assert.equal(await p.locator(box).count(), 0); assert.equal(await p.evaluate(() => scrollY), y, "scroll kvar"); assert(await p.evaluate(() => document.activeElement.matches(".hz8-pguide__cta")));
  await open(p); assert.deepEqual(await p.locator(box + " select").evaluateAll((e) => e.map((x) => x.value).filter(Boolean)), ids, "påbörjade val kvar");
  await pick(p, 0, 2); ids[0] = await pick(p, 0, 3); ids.push(await pick(p, n - 1)); assert.equal(await p.locator(box + " .hz8-kit__sum svg").count(), 1); assert(await p.locator(go).isVisible());
  assert.equal(await p.locator(box).evaluate((e) => e.scrollWidth <= e.clientWidth), true); assert.equal(await p.locator(box + " a").count(), 1);
  await p.locator(go).dblclick(); await p.waitForFunction(() => !document.querySelector(".hz8-panel--kit[open]"), null, { timeout: 15000 });
  const b = items(posts); assert.equal(b.length, 1, "ett anrop"); const v = b[0].body.meta.data.packageProductVariants; assert.equal(v.length, n); assert.equal(b[0].body.quantity, 1);
  assert.equal(b[0].body.product_variant_id, n === 3 ? 555 : 602); assert.deepEqual(v.map((x) => String(x.id)), ids);
  const pivot = await p.evaluate(async ({ n }) => { const kit = HZ8.testkits[n === 3 ? 0 : 1], h = await (await fetch(kit.route)).text(), d = new DOMParser().parseFromString(h, "text/html"); return kit.series.map((s) => +d.querySelector(`package-product-variants[product-id="${s.id}"]`).getAttribute("pivot-id")); }, { n });
  assert.deepEqual(v.map((x) => x.pivot_id), pivot, "rad-id per serie");
  if (n === 3) assert.deepEqual(pivot, [247, 246, 245]); else assert.deepEqual(pivot, [397, 394, 395, 396]);
  await p.evaluate(() => { const x = document.querySelector("#cart-side-wrap.is-active .close, #cart-side-wrap.is-active button[aria-label*=täng]"); if (x) x.click(); });
} });
const sim = { init: K.live, states: { 338: K.state } };
main("testkit", {
  "vapes 301, mobil": buyFlow(VAPES, 393, 3, "1 995 kr"), "vapes 301, dator": buyFlow(VAPES, 1440, 3, "1 995 kr"), "vapes 301, 320": buyFlow(VAPES, 320, 3, "1 995 kr"),
  "338 simulerat: buds, mobil": buyFlow(BUDS, 393, 4, "2 330 kr", sim), "338 simulerat: hasch, dator": buyFlow(HASCH, 1440, 4, "2 330 kr", sim),
  "texterna: vapes ny, buds och hasch kvar": { url: VAPES, ready, async t(p) {
    assert.deepEqual(await text(p), ["Svårt att välja serie?", "Bygg ditt testkit", "3 favoritserier · 3 × 2 ml"]);
    for (const [u, w] of [[BUDS, "buds"], [HASCH, "hasch"]]) { await p.goto(new URL(u, p.url()).href, { waitUntil: "domcontentloaded" }); await p.waitForSelector(ready); const t = await text(p); assert.equal(t[0], "Osäker på vad som passar?"); assert.equal(t[1], "Hitta rätt " + w); assert(!(await p.content()).includes('href="' + K.route), "ingen länk till utkastet"); await p.locator(cta).click(); await p.waitForSelector(".hz8-pquiz[open], .hz8-pquiz.is-open, .hz8-psheet.is-open"); assert.equal(await p.locator(box).count(), 0); }
  } },
  "338 simulerat: texterna": Object.assign({ url: BUDS, ready }, sim, { async t(p) { assert.deepEqual(await text(p), ["Svårt att välja serie?", "Bygg ditt testkit", "4 favoritserier · 4 × 5 g"]); } }),
  "slutsålt kan inte väljas, hela serien slut ger guiden": { url: VAPES, ready, state: (pr) => stock(9, () => pr.id === 261)(pr), async t(p, posts) { await p.locator(cta).click(); await p.waitForSelector(".hz8-pquiz[open], .hz8-pquiz.is-open, .hz8-psheet.is-open"); assert.equal(await p.locator(box).count(), 0); assert.equal(items(posts).length, 0); } },
  "enstaka slutsålda val är spärrade": { url: VAPES, ready, state: stock(9, (v, i) => i % 2 === 1), async t(p) { await open(p); const o = await p.locator(box + " select").first().locator("option").evaluateAll((e) => e.slice(1).map((x) => [x.disabled, /Slutsåld/.test(x.textContent)])); assert(o.some((x) => x[0]) && o.some((x) => !x[0])); assert(o.every((x) => x[0] === x[1])); } },
  "inaktivt paket ger guiden": { url: VAPES, ready, state: (pr) => { if (pr.id === 301) pr.variants[0].active = false; }, async t(p) { await p.locator(cta).click(); await p.waitForSelector(".hz8-pquiz[open], .hz8-pquiz.is-open, .hz8-psheet.is-open"); await p.waitForTimeout(400); assert.equal(await p.locator(box).count(), 0); } },
  "lagret ändras före köpet": (() => { let low = false; return Object.assign({ url: VAPES, ready, state: (pr) => stock(9, () => low && pr.id === 255)(pr) }, cart(), { async t(p, posts) { low = false; await open(p); const ids = []; for (const i of [0, 1, 2]) ids.push(await pick(p, i)); low = true; await p.locator(go).click(); await p.locator(".hz8-kit__msg:not(:empty)").waitFor(); assert.match(await p.locator(".hz8-kit__msg").textContent(), /slut i lager.*oförändrad/); assert.equal(items(posts).length, 0); assert.deepEqual(await p.locator(box + " select").evaluateAll((e) => e.map((x) => x.value)), ids); low = false; } }); })(),
  "406 behåller valen, nytt försök går": Object.assign({ url: VAPES, ready, state: stock(9) }, cart({ fail: 1 }), { async t(p, posts) { await open(p); const ids = []; for (const i of [0, 1, 2]) ids.push(await pick(p, i)); await p.locator(go).click(); await p.locator(".hz8-kit__msg:not(:empty)").waitFor(); assert.deepEqual(await p.locator(box + " select").evaluateAll((e) => e.map((x) => x.value)), ids); assert(await p.locator(box).count()); await p.locator(go).click(); await p.waitForFunction(() => !document.querySelector(".hz8-panel--kit[open]")); assert.equal(items(posts).length, 2); } }),
  "vara i korgen räknas av": { url: VAPES, ready, state: stock(1), async t(p) { const id = await p.evaluate(async () => { const r = await fetch("/frontend-api/product/state", { method: "POST", credentials: "same-origin", headers: HZ8.apiHeaders(), body: JSON.stringify({ product_id: 255, variant_ids: [null] }) }); return (await r.json()).product.variants[0].id; }); await p.evaluate((id) => { const c = HZ8.store().state.cart; c.cart = Object.assign({}, c.cart, { items: [{ id: 1, quantity: 1, variant_id: id, meta: {} }] }); }, id); await open(p); const o = p.locator(`${box} option[value="${id}"]`); assert(await o.evaluate((e) => e.disabled)); assert.match(await o.textContent(), /varukorg/); } },
  "ingen kitdata laddas i förväg": (() => { let n = 0; return { url: VAPES, ready, get: async (r, u) => { if (/bygg-ditt/.test(u.pathname)) n++; return false; }, async t(p) { await p.waitForTimeout(1500); assert.equal(n, 0); } }; })()
});
