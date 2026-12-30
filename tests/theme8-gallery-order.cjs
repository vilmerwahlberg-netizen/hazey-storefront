/* Bilderna följer raden: ett tryck är ett steg, nästa kommer från höger,
   raden ligger still när rutan syns och ett svep skriver aldrig över nästa val. */
"use strict";
const { main, stock, assert } = require("./support/pdp.cjs");
const H = "/sv/products/thc-x-vape-hero-core-2ml", MS = "/sv/products/magic-sauce-50-5g";
const st = (p) => p.evaluate(() => {
  const s = document.querySelector(".hz8-strain-thumbs") || document.querySelector("#product-thumbnails"), t = [...s.querySelectorAll(".thumb")], a = t.find((x) => x.classList.contains("active"));
  const r = a.getBoundingClientRect(), b = s.getBoundingClientRect(), file = (x) => x && decodeURIComponent(x.getAttribute("src").split(/[?#]/)[0].split("/").pop());
  return { i: t.indexOf(a), n: t.length, y: scrollY, x: Math.round(s.scrollLeft), all: t.map((x) => { const q = x.getBoundingClientRect(); return q.left >= b.left - 1 && q.right <= b.right + 1; }), seen: r.left >= b.left - 1 && r.right <= b.right + 1, tile: file(a.querySelector("img")), main: file(document.querySelector("#product-slides .slide.active img")), pick: HZ8.pdpProfile().selected, name: a.title };
});
const step = (p, d) => p.locator(d > 0 ? ".hz8-gallery-step.is-next" : ".hz8-gallery-step.is-back").click();
const settle = (p) => p.waitForTimeout(450);
/* Vilka bilder som syns under rörelsen, och från vilket håll den nya kommer. */
const film = (p, d) => p.evaluate((d) => new Promise((done) => {
  const main = document.querySelector("#product-image-slider-main").getBoundingClientRect(), seen = new Set(), xs = [];
  const now = () => [...document.querySelectorAll("#product-slides .slide")].map((s) => [s, s.getBoundingClientRect()]).filter(([, r]) => r.right > main.left + 2 && r.left < main.right - 2);
  const from = now().map(([s]) => s)[0];
  document.querySelector(d > 0 ? ".hz8-gallery-step.is-next" : ".hz8-gallery-step.is-back").click();
  const t0 = performance.now(); (function f() { now().forEach(([s, r]) => { seen.add(s); if (s !== from) xs.push(r.left - main.left); }); performance.now() - t0 < 420 ? requestAnimationFrame(f) : done({ seen: seen.size, first: xs[0], last: xs[xs.length - 1] }); })();
}), d);
const walk = (url, w) => ({ url, w, motion: true, state: stock(9), async t(p) {
  const mid = 2, y = (await st(p)).y; const tiles = p.locator(".hz8-strain-thumbs .thumb");
  await tiles.nth(mid).click(); await settle(p); let a = await st(p); assert.equal(a.i, mid); assert.equal(a.main, a.tile);
  for (const [d, want] of [[1, mid + 1], [1, mid + 2], [-1, mid + 1]]) {
    const before = await st(p), f = await film(p, d); await settle(p); a = await st(p);
    assert.equal(a.i, want); if (a.tile) assert.equal(a.main, a.tile);
    if (before.main !== a.main) { assert.equal(f.seen, 2, "ingen annan bild passerar: " + JSON.stringify(f)); assert(d > 0 ? f.first > 0 : f.first < 0, "fel håll: " + JSON.stringify([d, f])); }
    if (before.all[want] && a.x !== before.x) assert.fail("raden flyttades fast rutan syntes: " + before.x + "→" + a.x);
    assert(a.seen && a.y === before.y);
  }
  /* Tre snabba tryck och direkt tillbaka. */
  await p.evaluate(() => { const n = document.querySelector(".hz8-gallery-step.is-next"), b = document.querySelector(".hz8-gallery-step.is-back"); n.click(); n.click(); n.click(); b.click(); });
  await settle(p); a = await st(p); assert.equal(a.i, (mid + 3) % a.n); assert.equal(a.i < a.n && a.pick.includes(a.name), true, JSON.stringify(a));
  /* Runt i båda ändar. */
  await tiles.nth(0).click(); await settle(p); let f = await film(p, -1); await settle(p); a = await st(p); assert.equal(a.i, a.n - 1); assert(f.seen === 1 || f.first < 0);
  f = await film(p, 1); await settle(p); a = await st(p); assert.equal(a.i, 0); assert(f.seen === 1 || f.first > 0);
  /* Långt hopp efter att ha gått runt: fortfarande från höger. */
  await tiles.nth(3).click(); await settle(p); assert.equal((await st(p)).i, 3); assert.equal((await st(p)).y, y);
} });
/* Dragning direkt på bildspelet: samma väg för mus och finger, utan det
   klick som annars öppnar förstoringen. */
const swipe = (p, dir) => p.evaluate((dir) => {
  const el = document.querySelector("#product-slides .slide.active img"), r = document.querySelector("#product-image-slider-main").getBoundingClientRect(), y = r.top + 80, x = r.left + r.width / 2;
  el.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
  for (const [n, at] of [["mousedown", x], ["mousemove", x - dir * 60], ["mousemove", x - dir * r.width * .6], ["mouseup", x - dir * r.width * .6]]) el.dispatchEvent(new MouseEvent(n, { bubbles: true, cancelable: true, clientX: at, clientY: y }));
}, dir);
main("bildernas ordning", {
  "Hero's Core 393": walk(H, 393), "Hero's Core 1440": walk(H, 1440), "Magic Sauce 5 g 393": walk(MS, 393), "Magic Sauce 5 g 1440": walk(MS, 1440),
  "svep, sedan pil direkt": { url: MS, w: 1440, motion: true, state: stock(9), async t(p) {
    await p.locator(".hz8-strain-thumbs .thumb").nth(4).click(); await settle(p);
    await swipe(p, 1); await settle(p); let a = await st(p); assert.equal(a.i, 5, "svep går samma väg som pilen"); assert(a.pick.includes(a.name));
    await swipe(p, 1); await step(p, 1); await p.waitForTimeout(1200); a = await st(p); assert.equal(a.i, 7, "svepet skriver inte över pilen"); assert(a.pick.includes(a.name)); assert.equal(a.main, a.tile);
  } },
  "rullista och påbörjat paket": { url: H, state: stock(9), async t(p) {
    await p.locator('.hz8-pc[data-qty="3"]').click(); await p.locator('.hz8-mix__row [data-step="1"]').first().click(); await p.locator(".hz8-mix-sheet__top button").click();
    const slots = await p.evaluate(() => HZ8.packageUpsells().slots.join()); await step(p, 1); await step(p, 1); await settle(p);
    assert.equal(await p.evaluate(() => HZ8.packageUpsells().slots.join()), slots);
    await p.locator('.hz8-pc[data-qty="0"]').click();
    await p.locator("#hz8-dd-btn").click(); await p.locator(".hz8-dd__opt").nth(3).click(); await settle(p); const a = await st(p); assert.equal(a.i, 3); assert(a.pick.includes(a.name));
  } },
  "tangentbord": { url: MS, w: 1440, state: stock(9), async t(p) {
    await p.locator(".hz8-strain-thumbs .thumb").nth(2).focus(); await p.keyboard.press("Enter"); await settle(p);
    await p.keyboard.press("ArrowRight"); await p.keyboard.press("ArrowRight"); await p.keyboard.press("ArrowLeft"); await settle(p); const a = await st(p); assert.equal(a.i, 3); assert.equal(a.main, a.tile);
  } },
  "vanligt bildgalleri och färgval": { url: "/sv/products/ccell-stylo-vape-batteri-510", motion: true, state: stock(9), async t(p) {
    const t = p.locator("#product-thumbnails .thumb"); await t.nth(1).click(); await settle(p); assert.equal((await st(p)).i, 1);
    let f = await film(p, 1); await settle(p); assert.equal((await st(p)).i, 2); assert(f.first > 0 && f.seen === 2);
    await p.evaluate(() => { const n = document.querySelector(".hz8-gallery-step.is-next"); n.click(); n.click(); }); await settle(p); assert.equal((await st(p)).i, 4);
    f = await film(p, 1); await settle(p); assert.equal((await st(p)).i, 0); assert(f.first > 0); const a = await st(p); assert.equal(a.main, a.tile);
  } }
});
