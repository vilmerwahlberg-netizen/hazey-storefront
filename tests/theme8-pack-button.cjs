/* Köpknappen i färdigt flerpack: hela radens bredd, text och pris i
   mitten, rätt lagerrad och ett anrop per klick. */
"use strict";
const { main, stock, assert } = require("./support/pdp.cjs");
const URL = "/sv/products/vape-magic-sauce-magic-farmers-2ml";
const box = (p) => p.evaluate(() => {
  const c = document.querySelector(".hz8-pp__cta"), b = c.parentElement, s = getComputedStyle(b), r = c.getBoundingClientRect(), t = document.createRange();
  t.selectNodeContents(c); const q = t.getBoundingClientRect(), total = parseFloat(getComputedStyle(c, "::after").width) || 0;
  const mid = (y) => document.elementFromPoint(y, r.top + r.height / 2) === c;
  c.scrollIntoView({ block: "center", behavior: "instant" }); const z = c.getBoundingClientRect();
  return { w: r.width, inner: b.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight), fits: c.scrollWidth <= c.clientWidth, lead: q.left - r.left, tail: r.right - q.right - total,
    hit: [z.left + 12, z.right - 12].every((x) => document.elementFromPoint(x, z.top + z.height / 2) === c), page: document.documentElement.scrollWidth <= innerWidth, total: c.dataset.total || "" };
});
async function fill(p, n) {
  await p.locator(`.hz8-pc[data-qty="${n}"]`).click(); await p.waitForTimeout(300);
  await p.locator(".hz8-mix__rnd:visible").click();
  const x = p.locator(".hz8-mix-sheet[open] .hz8-mix-sheet__top button"); if (await x.count()) await x.click();
  await p.waitForTimeout(250);
}
const full = (n, extra) => Object.assign({ url: URL, state: stock(20), async t(p) {
  const one = await box(p); assert.equal(one.total, "");
  await fill(p, n); const b = await box(p);
  assert(b.total, "priset står i knappen"); assert(Math.abs(b.w - b.inner) <= 1, "hela bredden: " + JSON.stringify(b));
  assert(b.fits && b.hit && b.page, JSON.stringify(b)); assert(Math.abs(b.lead - b.tail) <= 14, "texten i mitten: " + JSON.stringify(b));
  assert.match(await p.locator(".hz8-pp__stock").textContent(), /^I lager/);
} }, extra);
const cases = {};
for (const w of [320, 360, 375, 393, 430, 1440]) cases["färdigt 3-pack " + w] = full(3, { w });
cases["färdigt 5-pack 320"] = full(5, { w: 320 });
cases["slutsåld enstaka variant stör inte giltigt paket"] = { url: URL, state: (pr) => stock(20, (v, i) => pr.variants.length > 1 && i === 0)(pr), async t(p) {
  const out = await p.evaluate(() => { const o = [...document.querySelectorAll(".hz8-dd__opt")].find((x) => x.querySelector(".is-out")); return o.dataset.value; });
  await p.locator("#hz8-dd-btn").click(); await p.locator(`.hz8-dd__opt[data-value="${out}"]`).click(); await p.waitForTimeout(500);
  assert.match(await p.locator(".hz8-pp__stock").textContent(), /är slut i lager/, "enstaka köp visar bristen");
  await fill(p, 3); assert.match(await p.locator(".hz8-pp__stock").textContent(), /^I lager/); assert(!(await p.locator(".hz8-pp__stock").evaluate((e) => e.classList.contains("is-out"))));
  await p.locator('.hz8-pc[data-qty="0"]').click(); await p.waitForTimeout(300);
  assert.match(await p.locator(".hz8-pp__stock").textContent(), /är slut i lager/, "bristen är kvar för enstaka köp");
} };
let low = false;
cases["riktig brist i paketet visas"] = { url: URL, state: (pr) => stock(low ? 1 : 20)(pr), async t(p) {
  low = false; await p.locator('.hz8-pc[data-qty="3"]').click(); const add = p.locator('.hz8-mix__row').first().locator('[data-step="1"]'); await add.click(); await add.click(); await add.click();
  low = true; await p.evaluate(() => HZ8.pdpRefresh()); await p.locator(".hz8-mix-sheet__top button").click(); await p.waitForTimeout(400);
  assert.match(await p.locator(".hz8-pp__stock").textContent(), /bara 1 kvar i lager/); assert(await p.locator(".hz8-pp__stock").evaluate((e) => e.classList.contains("is-out"))); low = false;
} };
cases["ett klick, rätt paket, en gång"] = { url: URL, state: stock(20), write: async (r, u) => { await r.fulfill({ status: 422, json: {} }); return true; }, async t(p, posts) {
  await fill(p, 3); const ids = await p.evaluate(() => HZ8.packageUpsells().slots); await p.locator(".hz8-pp__cta").dblclick(); await p.waitForTimeout(1500);
  const b = posts.filter((x) => /cart\/item$/.test(x.path)); assert.equal(b.length, 1, JSON.stringify(b));
  const v = b[0].body.meta.data.packageProductVariants; assert.equal(v.length, 3); assert.equal(new Set(v.map((x) => x.pivot_id)).size, 3); assert.equal(ids.length, 3);
  assert(await p.locator(".hz8-pp__cta").getAttribute("data-total"), "valen ligger kvar efter felet");
} };
main("köpknappen", cases);
