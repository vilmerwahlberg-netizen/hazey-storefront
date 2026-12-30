/* Volymval 1/2 ml: låset följer alla varianters lager i den andra
   produkten. Okänt lager är aldrig slutsålt. */
"use strict";
const { main, stock, assert } = require("./support/pdp.cjs");
const ONE = "/sv/products/thcba-47-faraoh-1ml-cart", TWO = "/sv/products/thcba-47-faraoh-2ml-cart", id = { [ONE]: 296, [TWO]: 295 };
const vol = (p) => p.locator(".hz8-vol").evaluateAll((e) => e.map((x) => [x.tagName, x.textContent.trim(), x.getAttribute("aria-current"), x.classList.contains("is-locked")]));
const settled = (p) => p.waitForFunction(() => document.querySelectorAll(".hz8-vol").length === 2 && !document.querySelector(".hz8-vol[aria-busy]"), null, { timeout: 20000 });
/* av: {produkt-id: true = helt slut, "första" = bara förvald strain slut} */
const set = (off) => (pr) => stock(5, (v, i) => off[pr.id] === true || off[pr.id] === "första" && i === 0)(pr);
const cases = {};
for (const [here, there, w] of [[ONE, TWO, 393], [TWO, ONE, 1440]]) {
  const a = here === ONE ? "1 ml" : "2 ml", b = here === ONE ? "2 ml" : "1 ml", cur = ["SPAN", a, "true", false], order = (x) => here === ONE ? [cur, x] : [x, cur];
  cases[`från ${a}: båda köpbara`] = { url: here, w, state: set({}), async t(p) {
    await settled(p); assert.deepEqual(await vol(p), order(["A", b, null, false]));
    await p.locator("a.hz8-vol").click(); await p.waitForURL("**" + there + "*"); await p.waitForSelector("html.hz8-pp-ready .hz8-pp__cta:not([hidden])"); } };
  cases[`från ${a}: andra helt slut`] = { url: here, w, state: set({ [id[there]]: true }), async t(p) {
    await settled(p); assert.deepEqual(await vol(p), order(["SPAN", b + " · Slutsåld", null, true]));
    const u = p.url(); await p.locator(".hz8-vol.is-locked").click(); await p.waitForTimeout(300); assert.equal(p.url(), u); assert.equal(await p.locator(".is-locked a, .is-locked button").count(), 0);
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); } };
  cases[`från ${a}: bara förvald strain slut låser inte`] = { url: here, w, state: set({ [id[there]]: "första" }), async t(p) {
    await settled(p); assert.deepEqual(await vol(p), order(["A", b, null, false]));
    await p.locator("a.hz8-vol").click(); await p.waitForURL("**" + there + "*"); await p.locator(".hz8-pp__cta[data-state=ready]").waitFor(); } };
  cases[`från ${a}: denna slut, andra köpbar`] = { url: here, w, state: set({ [id[here]]: true }), async t(p) {
    await settled(p); assert.deepEqual(await vol(p), order(["A", b, null, false])); assert(await p.locator(".monitor__button:visible").count()); assert(new URL(p.url()).pathname.startsWith(here)); } };
}
cases["båda slut 320"] = { url: ONE, w: 320, state: set({ 295: true, 296: true }), async t(p) { await settled(p); assert.equal((await vol(p))[1][3], true); assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); assert.equal(await p.locator(".hz8-pp__stock").textContent(), "Slutsåld"); } };
let broken = true;
cases["okänt lager: neutralt, sedan nytt försök"] = { url: ONE, state: (pr) => pr.id === 295 && broken ? "fel" : set({})(pr), async t(p) {
  broken = true; await settled(p); let v = (await vol(p))[1]; assert.equal(v[0], "SPAN"); assert.equal(v[3], false); assert.doesNotMatch(v[1], /Slutsåld/); assert.equal(await p.locator("a.hz8-vol").count(), 0);
  broken = false; await p.locator(".hz8-vol button").click(); await p.locator("a.hz8-vol").waitFor(); broken = true; } };
main("volymval", cases);
