/* Ramen efter paketval: tryck ger ingen extra ram, tangentbordet behåller sin. */
"use strict";
const { main, stock, assert } = require("./support/pdp.cjs");
const now = (p) => p.evaluate(() => { const a = document.activeElement, c = document.querySelector('.hz8-pc[aria-checked="true"]'); return { qty: a.dataset.qty, ring: getComputedStyle(c).outlineStyle, y: scrollY, price: c.querySelector(".hz8-pc__p").textContent, slots: HZ8.packageUpsells().slots.join() }; });
const openWith = async (p, q, n) => {
  await p.locator(`.hz8-pc[data-qty="${q}"]`).tap(); await p.locator(".hz8-mix-sheet[open]").waitFor();
  const add = p.locator('.hz8-mix__row:not(.is-out) [data-step="1"][aria-disabled="false"]'); for (let i = await p.locator(".hz8-mix .hz8-mix__slots .is-set").count(); i < n; i++) await add.first().tap();
};
const shut = {
  X: (p) => p.locator(".hz8-mix-sheet__top button").tap(),
  utanför: async (p) => { await p.touchscreen.tap(190, 12); },
  "svep ned": (p) => p.evaluate(() => {
    const t = document.querySelector(".hz8-mix-sheet__top"), ev = (n, y) => { const e = new Event(n, { bubbles: true }); e.touches = [{ clientY: y }]; t.dispatchEvent(e); };
    t.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })); ev("touchstart", 300); ev("touchmove", 390);
  })
};
const touch = (url) => ({ url, state: stock(20), async t(p) {
  let i = 0;
  for (const [name, close] of Object.entries(shut)) {
    const q = i % 2 ? 3 : 5; await openWith(p, q, q === 5 ? 1 : 3); const before = await now(p); await close(p); await p.waitForTimeout(350); i++;
    assert.equal(await p.locator(".hz8-mix-sheet[open]").count(), 0, name); const a = await now(p);
    assert.equal(a.ring, "none", name + " gav extra ram"); assert.equal(a.qty, String(q), name + ": fokus tillbaka på kortet");
    assert.deepEqual([a.price, a.slots, a.y], [before.price, before.slots, before.y], name);
  }
  await p.keyboard.press("ArrowRight"); await p.waitForTimeout(250);
  assert.equal((await now(p)).ring, "solid", "piltangent efter tryck visar fokus igen");
} });
const keys = (w) => ({ url: "/sv/products/thc-x-vape-hero-core-2ml", w, touch: false, state: stock(20), async t(p) {
  await p.locator('.hz8-pc[data-qty="0"]').focus(); await p.keyboard.press("ArrowRight"); await p.waitForTimeout(200);
  assert.equal((await now(p)).ring, "solid"); await p.keyboard.press("Enter"); await p.waitForTimeout(300);
  if (w < 1024) { await p.locator(".hz8-mix-sheet[open]").waitFor(); await p.keyboard.press("Escape"); await p.waitForTimeout(300); }
  const a = await now(p); assert.equal(a.ring, "solid", "Escape lämnar synligt fokus på öppnaren"); assert.equal(a.qty, "3");
} });
main("ramen efter paketval", {
  "tryck: Hero's Core": touch("/sv/products/thc-x-vape-hero-core-2ml"),
  "tryck: Magic Sauce": touch("/sv/products/vape-magic-sauce-magic-farmers-2ml"),
  "tangentbord 393": keys(393), "tangentbord 1440": keys(1440)
});
