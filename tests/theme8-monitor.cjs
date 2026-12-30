/* Bevaka: panelen ovanpå Nyehandels egen bevakning. Alla anrop besvaras i
   testet; ingen riktig bevakning skickas. */
"use strict";
const { main, stock, assert } = require("./support/pdp.cjs");
const CART = "/sv/products/cart-magic-sauce-magic-farmers-1ml", box = ".hz8-panel--watch[open]";
const mon = (posts) => posts.filter((x) => /product\/monitor/.test(x.path));
const reply = (status, json, wait) => async (r, u) => { if (!/product\/monitor/.test(u.pathname)) return false; if (wait) await new Promise((d) => setTimeout(d, wait)); await r.fulfill({ status, json }); return true; };
const partly = (pr) => stock(5, (v) => pr.variants.length > 1 && ![559, 564].includes(v.id))(pr), none = (pr) => stock(0, () => true)(pr);
const send = (p, mail) => p.locator("#hz8-watch-email").fill(mail).then(() => p.locator(box + " .hz8-panel__go").click());
const flow = (w) => ({ url: CART + "/465", w, state: partly, write: reply(200, { data: { id: 77 } }, 500), async t(p, posts) {
  const b = p.locator(".monitor__button"); await b.scrollIntoViewIfNeeded(); const y = await p.evaluate(() => scrollY); await b.click(); await p.locator(box).waitFor();
  assert.equal(await p.locator(box + " h2").textContent(), "Gorilla Cookies"); assert.match(await p.locator(".hz8-watch__sub").textContent(), /^Magic Sauce.*· 1 ml$/); assert.equal((await p.locator(box + " .hz8-panel__go").textContent()).trim(), "Bevaka Gorilla Cookies");
  assert.equal(await p.locator(".monitor__form").count(), 0, "inget dubbelt formulär"); const r = await p.locator(box).boundingBox(); assert(r.y >= 0 && r.y + r.height <= (w < 1024 ? 853 : 901));
  await p.locator(box + " .hz8-panel__go").click(); assert.match(await p.locator(".hz8-watch__err").textContent(), /Fyll i/); await send(p, "fel"); assert.match(await p.locator(".hz8-watch__err").textContent(), /Kontrollera/); assert.equal(mon(posts).length, 0);
  for (let i = 0; i < 12; i++) { await p.keyboard.press("Tab"); assert(await p.evaluate(() => { const a = document.activeElement; return a === document.body || !!a.closest(".hz8-panel--watch"); }), "fokus stannar"); }
  await p.keyboard.press("Escape"); await p.waitForTimeout(250); assert.equal(await p.locator(box).count(), 0); assert(await p.evaluate(() => document.activeElement.matches(".monitor__button"))); assert.equal(await p.evaluate(() => scrollY), y);
  await b.click(); await p.locator(".hz8-watch__cancel").click(); await p.waitForTimeout(200); assert.equal(await p.locator(box).count(), 0); await b.click(); await p.locator(box + " .hz8-panel__x").click(); await p.waitForTimeout(200); await b.click();
  await p.locator("#hz8-watch-email").fill("test@example.com"); await p.locator(box + " .hz8-panel__go").dblclick(); assert.equal(await p.locator(".hz8-watch__done:visible").count(), 0, "ingen bekräftelse i förväg"); assert.match(await p.locator(box + " .hz8-panel__go").textContent(), /Skickar/);
  await p.locator(".hz8-watch__done:visible").waitFor(); assert.match(await p.locator(".hz8-watch__done").textContent(), /registrerats/); assert.equal(mon(posts).length, 1); assert.deepEqual(mon(posts)[0].body, { variant_id: 465, email: "test@example.com" });
  assert(!(await p.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }]))).includes("test@example.com"), "adressen sparas inte");
  await p.locator(".hz8-watch__cancel").click(); await p.waitForTimeout(200); assert(await p.locator(".monitor__status").isVisible());
} });
main("bevaka", {
  "mobil: hela flödet": flow(393), "dator: hela flödet": flow(1440), "liten mobil": flow(320),
  "plattformens fel visas, valen kvar": { url: CART + "/465", state: partly, write: reply(422, { message: "The given data was invalid.", errors: { email: ["E-post måste vara en giltig e-postadress."] } }), async t(p, posts) {
    await p.locator(".monitor__button").click(); await send(p, "a@b.se"); await p.locator(".hz8-watch__err:not(:empty)").waitFor(); assert.match(await p.locator(".hz8-watch__err").textContent(), /giltig e-postadress/); assert.equal(await p.locator("#hz8-watch-email").inputValue(), "a@b.se"); assert.equal(await p.locator(".hz8-watch__done:visible").count(), 0); assert.equal(mon(posts).length, 1);
  } },
  "nätfel ger besked och nytt försök": { url: CART + "/465", state: partly, async t(p, posts) {
    await p.locator(".monitor__button").click(); await send(p, "a@b.se"); await p.locator(".hz8-watch__err:not(:empty)").waitFor(); assert.match(await p.locator(".hz8-watch__err").textContent(), /Försök igen/); await p.locator(box + " .hz8-panel__go").click(); await p.waitForTimeout(400); assert.equal(mon(posts).length, 2);
  } },
  "annan strain får sitt eget namn och id": { url: CART + "/465", state: partly, write: reply(200, { data: { id: 5 } }), async t(p, posts) {
    await p.locator(".monitor__button").click(); await p.locator(".hz8-watch__cancel").click(); await p.locator("#hz8-dd-btn").click(); await p.locator(".hz8-dd__opt", { hasText: "Crazy Dog" }).click(); await p.waitForTimeout(500);
    await p.locator(".monitor__button").click(); assert.equal(await p.locator(box + " h2").textContent(), "Crazy Dog"); await send(p, "a@b.se"); await p.locator(".hz8-watch__done:visible").waitFor(); assert.equal(mon(posts)[0].body.variant_id, 466);
  } },
  "enkel produkt: produktens namn": { url: "/sv/products/blommor-cbg9-60-snow-ice", state: none, async t(p) {
    await p.locator(".monitor__button").click(); const s = await p.evaluate(() => ({ h: document.querySelector(".hz8-panel--watch h2").textContent, b: document.querySelector(".hz8-panel--watch .hz8-panel__go").textContent.trim(), empty: [...document.querySelectorAll(".hz8-panel--watch p")].filter((x) => !x.hidden && x.getClientRects().length && !x.textContent.trim() && !x.matches(".hz8-watch__err")).length })); assert(s.h); assert.match(s.b, /^Bevaka /); assert.equal(s.empty, 0);
  } }
});
