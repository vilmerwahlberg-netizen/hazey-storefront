/* Varumärkessidor: ett kort per strain. Facit räknas ur butikens produktdata
   (product/state) för varje produkt på sidan, inte ur temats egen lista. */
"use strict";
const { main, assert } = require("./support/pdp.cjs");
const MF = "/sv/brand/magic-farmers", grid = ".hz8-inv-grid .product-card", ready = grid;
const seen = (p) => p.locator(grid).evaluateAll((e) => e.map((c) => ({ v: c.dataset.hz8Variant || null, href: new URL(c.querySelector('a[href*="/products/"]').href).pathname, name: c.querySelector(".name").textContent.trim(), stock: c.dataset.hz8Instock })));
const truth = (p, path) => p.evaluate(async (path) => {
  const cards = (await HZ8.categoryInventory.load(path)).filter((c) => !HZ8.variantCards.isPackageCard(c.html)), out = [];
  for (const c of cards) {
    const url = HZ8.variantCards.path(c.html), html = await (await fetch(url)).text(), id = +html.match(/viewProduct\('(\d+)'/)[1];
    const s = (await (await fetch("/frontend-api/product/state", { method: "POST", credentials: "same-origin", headers: HZ8.apiHeaders(), body: JSON.stringify({ product_id: id, variant_ids: [null] }) })).json()).product;
    const strain = !s.is_package && s.options.some((o) => /^(strain|smak|doft|sort|variant)/i.test(o.name)), list = s.variants.filter((v) => v.active !== false);
    if (strain && list.length > 1) list.forEach((v) => out.push({ href: url + "/" + v.id, v: String(v.id), ok: HZ8.variantOrderable(v), name: v.option_values.map((o) => o.name).join(" ") })); else out.push({ href: url, v: null, name: s.name });
  }
  return out;
}, path);
const same = (a, b) => assert.deepEqual([...a].sort(), [...b].sort());
const check = (path, w) => ({ url: path, w, ready, async t(p) {
  const got = await seen(p), want = await truth(p, path); same(got.map((c) => c.href), want.map((c) => c.href)); assert.equal(new Set(got.map((c) => c.href)).size, got.length, "inga dubbletter");
  for (const c of got.filter((x) => x.v)) assert.equal(c.stock === "1", want.find((x) => x.v === c.v).ok, "lager " + c.href);
  assert.match(await p.locator(".hz8-inv-count").textContent(), new RegExp("^" + got.length + " ")); assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
} });
main("varumärkessidor", {
  "magic farmers mot produktdata, mobil": check(MF, 393), "magic farmers mot produktdata, dator": check(MF, 1440), "faraoh mot produktdata": check("/sv/brand/faraoh", 393), "enkla produkter": check("/sv/brand/cookies", 393),
  "format, lager, bakåt och framåt": { url: MF + "?hz-format=hasch", w: 393, ready, async t(p) {
    const want = await truth(p, MF), names = new Map(want.map((x) => [x.href, x.name])); let c = await seen(p), hasch = c.length;
    assert(c.every((x) => !/^buds/i.test(names.get(x.href)))); let reads = 0; p.on("request", (r) => { if (/product\/state|\/products\//.test(r.url()) && r.resourceType() === "fetch") reads++; });
    await p.locator(".hz8-inv-rail").getByRole("button", { name: "Buds", exact: true }).click(); const buds = await seen(p); assert(buds.length && buds.every((x) => !/^hasch/i.test(names.get(x.href))));
    await p.goBack(); assert.equal((await seen(p)).length, hasch); await p.goForward(); same((await seen(p)).map((x) => x.href), buds.map((x) => x.href)); assert.equal(reads, 0, "filterbyte hämtar inte om produkterna");
    await p.locator(".hz8-inv-open").click(); await p.locator(".hz8-inv-dialog input[name=stock]:enabled").check(); await p.locator(".hz8-inv-dialog [type=submit]").click();
    c = await seen(p); same(c.map((x) => x.href), buds.filter((x) => x.stock === "1").map((x) => x.href));
  } },
  "slutsåld variant öppnar rätt val": { url: MF, ready, async t(p) { const c = (await seen(p)).find((x) => x.stock === "0"); await p.goto(new URL(c.href, p.url()).href, { waitUntil: "domcontentloaded" }); await p.waitForFunction(() => window.HZ8 && HZ8.pdpProfile && HZ8.pdpProfile().loaded); await p.waitForFunction((n) => document.querySelector(".hz8-pp").innerText.includes(n), c.name.split(" - ")[0], { timeout: 10000 }); } },
  "ett produktfel ger produktens vanliga kort": { url: "/sv/brand/faraoh", ready, state: (pr) => pr.id === 236 ? "fel" : undefined, async t(p) { const c = await seen(p); assert.equal(c.filter((x) => /thcba-vape-faraoh-2ml/.test(x.href)).length, 1); assert(c.length > 4); } }
});
