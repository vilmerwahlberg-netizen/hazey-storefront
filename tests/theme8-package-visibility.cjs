/* node --test tests/theme8-package-visibility.cjs · enbart lokala data */
"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const HZ8 = { path: href => new URL(href, "https://example.test/").pathname.replace(/\/+$/, "") };
const context = { window: { HZ8, setTimeout } };
for (const file of ["03c-package-table.js", "04-variant-cards.js"]) {
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../theme8/js/", file), "utf8"), context);
}
const cards = HZ8.variantCards;
const card = (name, href = "/sv/products/vara") => ({
  html: '<a href="' + href + '"><span class="name">' + name + '</span></a>'
});

test("Kollektioner och nya flerpack döljs även före koppling i pakettabellen", () => {
  for (const name of ["Hero's Core 2ml – Kollektion", "Faraoh THCbA Vape 2ml - Hela kollektionen",
    "MS 3.0 – 2ml – Kollektion", "Pre Rolls 1g – 10-pack", "MS 3.0 – 10ml – 2-pack",
    "Faraoh 1 ml – 3‑pack (blandbart)", "Bud 5g – 5-pack", "Nano11 5g – 10-pack (blandbart)"]) {
    assert.ok(cards.isPackageEntry("", name), name);
    assert.ok(cards.isPackageCard(card(name).html), name);
  }
  assert.ok(cards.isPackageEntry("/sv/products/heros-core-2ml-kollektion/123?preview=1", ""));
  assert.ok(cards.isPackageEntry("/sv/products/test-3-pack-blandbart", ""));
});

test("Kopplade paket göms genom adressen, basen med valt paket finns kvar", () => {
  for (const product of Object.values(HZ8.packageTable)) {
    assert.equal(cards.isPackageEntry(product.home + "?hz8-pack=3", product.label), false, product.home);
    for (const pack of product.packs) {
      assert.equal(cards.isPackageEntry(pack.route + "/123?preview=1", "Kampanj"), true, pack.route);
    }
  }
});

test("Samma urval i antal och lista, även med enbart paket eller tom lista", async () => {
  const normal = ["Bygg ditt 2 ml-paket", "Startpaket – Batteri + 2× Magic Sauce", "Adios M.F. + Miami Mint - 1+1ml",
    "Magic Sauce 50% – 5g", "Hero's Core - 2ml"].map(n => card(n));
  const packs = [card("Pre Rolls 1g – 10-pack"), card("MS 3.0 – 2ml – Kollektion")];
  for (const list of [[], packs, [normal[0]], [...normal, ...packs]]) {
    const expected = list.filter(product => normal.includes(product));
    assert.equal(await cards.count(list), expected.length);
    assert.deepEqual(Array.from(await cards.expand(list)), expected);
  }
});
