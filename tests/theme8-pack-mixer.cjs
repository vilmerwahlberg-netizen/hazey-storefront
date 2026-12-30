/* Kör efter npm run build:theme8. Paketväljaren: egen blandning, slump,
   ångra, storleksbyte, lagergränser och ett köp per klick. Butiken läses
   bara; lager, paketregister och varukorgssvar ändras enbart i testets
   egen webbläsare och når aldrig servern eller byggd butik.
   Välj motor eller fall: node … webkit | node … "del av namnet" */
"use strict";
const { chromium, webkit } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path");
const base = "https://hazeyse.nyehandel.se", out = path.resolve("dist/theme8");
const pages = "https://vilmerwahlberg-netizen.github.io/hazey-storefront/theme8/";
const MS = "/sv/products/magic-sauce-50-5g", MS5 = "/sv/products/magic-sauce-vape-5ml", D10 = "/sv/products/d10-vape-magic-farmers", CART = "/sv/products/cart-magic-sauce-magic-farmers-1ml";

/* ---- Ren logik ---- */
function logic() {
  const w = { HZ8: {} };
  new Function("window", "HZ8", fs.readFileSync("theme8/js/85j-pdp-mixer.js", "utf8"))(w, w.HZ8);
  const D = w.HZ8.packDraft, two = () => 2;
  const d = D.make();
  assert(D.add(d, 5, "a", two) && D.add(d, 5, "a", two));
  assert.equal(D.add(d, 5, "a", two), false, "lagret räcker inte till en tredje");
  D.add(d, 5, "b", two);
  assert(D.shuffle(d, 5, ["a", "b", "c", "d"], two, () => 0));
  assert.deepEqual(d.mix, ["a", "a", "b", "c", "d"], "egna val ligger kvar, bara lediga platser fylls");
  assert(D.revert(d)); assert.deepEqual(d.mix, ["a", "a", "b"]); assert.equal(D.revert(d), false);
  D.shuffle(d, 5, ["a", "b"], two, () => 0);
  assert.deepEqual(d.mix, ["a", "a", "b", "b"], "aldrig fler än lagret");
  D.remove(d, "a"); assert.equal(D.revert(d), false, "eget val efter slumpen gör slumpen till kundens");
  d.mode = "same"; assert.deepEqual(D.slots(d, 3), ["", "", ""]);
  d.same = "b"; assert.deepEqual(D.slots(d, 3), ["b", "b", "b"]);
  d.mode = "mix"; assert.deepEqual(D.slots(d, 5), ["a", "b", "b", "", ""], "blandningen finns kvar efter flikbyte");
}

async function run(browser, o, check) {
  const ctx = await browser.newContext({ viewport: { width: o.w || 393, height: 852 }, hasTouch: (o.w || 393) < 1024, reducedMotion: "reduce", serviceWorkers: "block" });
  const posts = [], errors = [];
  try {
    await ctx.route("**/*", async (r) => {
      const q = r.request(), u = new URL(q.url()), state = u.origin === base && u.pathname === "/frontend-api/product/state";
      try {
        if (u.href.startsWith(pages)) {
          const f = path.join(out, u.pathname.slice(new URL(pages).pathname.length));
          if (fs.existsSync(f) && fs.statSync(f).isFile()) return await r.fulfill({ path: f, headers: { "access-control-allow-origin": "*" } });
        }
        if (u.origin !== base && !u.href.startsWith(pages) && q.resourceType() === "script") return await r.abort();
        if (q.method() !== "GET" && !state) {
          if (/cart/.test(u.pathname)) posts.push({ path: u.pathname, body: q.postDataJSON() });
          return o.accept ? await r.fulfill({ json: {} }) : await r.abort();
        }
        if (o.noImages && q.resourceType() === "image") return await r.abort();
        /* Köpstationen räknar köpet som klart först när korgens antal ökat. */
        if (o.accept && u.pathname === "/frontend-api/cart" && posts.length) {
          const res = await r.fetch(), d = await res.json(), c = d.data;
          c.quantity_count = (+c.quantity_count || 0) + 1;
          return await r.fulfill({ response: res, json: d });
        }
        if (o.page && u.pathname + u.search === o.page.url) {
          const res = await r.fetch({ url: base + u.pathname });
          return await r.fulfill({ response: res, body: o.page.edit(await res.text()) });
        }
        if (!state || !o.stock) return await r.continue();
        const res = await r.fetch(), d = await res.json();
        if (d.product) o.stock(d.product);
        return await r.fulfill({ response: res, json: d });
      } catch (e) { return r.abort().catch(() => {}); }
    });
    if (o.registry) await ctx.addInitScript(o.registry);
    const p = await ctx.newPage();
    /* Testet stoppar själv samtyckesanropet; WebKit skriver det som sidfel. */
    p.on("pageerror", (e) => { if (!/approve-gdpr/.test(e.message)) errors.push(e.message); });
    await p.goto(base + o.url, { waitUntil: "domcontentloaded", timeout: 60000 });
    await p.waitForSelector("html.hz8-pp-ready .hz8-pp");
    await p.waitForFunction(() => HZ8.pdpProfile && HZ8.pdpProfile().loaded);
    const no = p.locator("button.cc-secondary:visible").first();
    if (o.cookie !== "kvar") await no.waitFor({ timeout: 8000 }).then(() => no.click(), () => {});
    await p.waitForTimeout(600);
    await check(p, posts);
    assert.deepEqual(errors, []);
  } finally { await ctx.close(); }
}
const S = {
  pack: (p, n) => p.locator(`.hz8-pc[data-qty="${n}"]`).click(),
  row: (p, i) => p.locator(".hz8-mix__row").nth(i),
  add: async (p, ...rows) => { for (const i of rows) await S.row(p, i).locator('[data-step="1"]').click(); },
  count: (p) => p.locator(".hz8-mix__count").textContent().then((t) => t.trim()),
  picked: (p, scope) => p.locator((scope || ".hz8-mix") + " .hz8-mix__slots .is-set").evaluateAll((e) => e.map((x) => x.dataset.go)),
  sheet: ".hz8-mix-sheet[open]"
};
const stock = (n) => (pr) => pr.variants.forEach((v) => Object.assign(v, { buyable: true, available_stock: n, track_inventory: true, always_orderable: false }));

const cases = {
  "mobil: panel, slump, ångra, halvt paket, omladdning": { url: MS, async t(p, posts) {
    assert.equal(await p.locator(S.sheet).count(), 0, "öppnas aldrig av sig själv");
    await S.pack(p, 5); await p.locator(S.sheet).waitFor();
    assert.equal(await S.count(p), "0 av 5 valda", "sidans förval räknas inte som kundens");
    assert.deepEqual(await p.locator(".hz8-mix__tabs button").allTextContents(), ["Blanda själv", "Samma strain"]);
    await S.add(p, 0, 2, 2);
    const own = await S.picked(p), order = await p.locator(".hz8-mix__row").evaluateAll((e) => e.map((x) => x.dataset.id));
    assert.equal(own.length, 3); assert.equal(own[1], own[2]);
    await p.locator(".hz8-mix__rnd").click();
    assert.deepEqual((await S.picked(p)).slice(0, 3), own); assert.equal(await S.count(p), "5 av 5 valda");
    await p.locator(".hz8-mix__rnd").click();
    assert.deepEqual(await S.picked(p), own, "Ångra återställer exakt");
    assert.deepEqual(await p.locator(".hz8-mix__row").evaluateAll((e) => e.map((x) => x.dataset.id)), order, "raderna ligger still");
    const buy = p.locator(S.sheet + " .hz8-mix__buy");
    assert.equal(await buy.textContent(), "Välj 2 till"); await buy.click({ force: true });
    await p.locator('[data-mode="same"]').click(); await S.row(p, 1).click(); assert.equal(await S.count(p), "5 av 5 valda");
    await p.locator('[data-mode="mix"]').click(); assert.deepEqual(await S.picked(p), own, "flikbyte tappar inget");
    await p.keyboard.press("Escape"); await p.locator(S.sheet).waitFor({ state: "detached" }).catch(() => {});
    assert.equal(await p.locator(S.sheet).count(), 0);
    const cta = p.locator(".hz8-pp__cta"); assert.match(await cta.textContent(), /Fortsätt välja/);
    await cta.click(); await p.locator(S.sheet).waitFor(); await p.locator(".hz8-mix-sheet__top button").click();
    assert.equal(posts.length, 0, "ett halvt paket blir aldrig ett köp");
    await p.evaluate(() => scrollTo({ top: 1600, behavior: "instant" }));
    const bar = p.locator(".hz8-pp-sticky.is-on"); await bar.waitFor();
    assert.match(await bar.textContent(), /3 av 5 valda/); assert.match(await bar.locator("button").textContent(), /Fortsätt välja/);
    const up = p.locator(".hz8-totop.is-on"); await up.waitFor(); await p.waitForTimeout(400);
    const a = await up.boundingBox(), b = await bar.boundingBox();
    assert(a.width >= 44 && a.width <= 46 && Math.abs(b.y - a.y - a.height - 10) <= 3, "pilen ska ligga cirka 10 px ovanför baren: " + JSON.stringify([a, b]));
    await up.click(); await p.waitForFunction(() => scrollY < 400);
    await p.reload(); await p.waitForSelector("html.hz8-pp-ready .hz8-pp"); await p.waitForFunction(() => HZ8.pdpProfile().loaded); await p.waitForTimeout(1200);
    assert.equal(await p.locator(S.sheet).count(), 0);
    assert.deepEqual(await S.picked(p, ".hz8-mixsum"), own, "blandningen finns kvar efter omladdning");
  } },
  "mobil: eget val följer med, storlek byts, tillbaka från FAQ": { url: MS, async t(p) {
    await p.locator("#hz8-dd-btn").click();
    const o = p.locator(".hz8-dd__opt").nth(3), id = await o.getAttribute("data-value"); await o.click(); await p.waitForTimeout(500);
    await S.pack(p, 3); await p.locator(S.sheet).waitFor();
    assert.deepEqual(await S.picked(p), [id], "kundens eget val blir första valet");
    await S.add(p, 0); const two = await S.picked(p);
    await p.keyboard.press("Escape"); await S.pack(p, 5); await p.waitForTimeout(400);
    assert.deepEqual(await S.picked(p), two, "större storlek behåller valen"); assert.equal(await S.count(p), "2 av 5 valda");
    await p.keyboard.press("Escape"); await S.pack(p, 0); await S.pack(p, 3); await p.waitForTimeout(400);
    assert.deepEqual(await S.picked(p), two);
    await p.goto(base + "/sv/page/kontakt", { waitUntil: "domcontentloaded" }); await p.goBack({ waitUntil: "domcontentloaded" });
    await p.waitForSelector("html.hz8-pp-ready .hz8-mixsum .is-set");
    assert.deepEqual(await S.picked(p, ".hz8-mixsum"), two, "valen finns kvar när kunden kommer tillbaka");
  } },
  "mobil: ett klick ger ett köp, sedan tomt utkast": { url: MS, accept: true, async t(p, posts) {
    await S.pack(p, 3); await S.add(p, 0, 1, 1); const ids = await S.picked(p);
    await p.locator(S.sheet + " .hz8-mix__buy").dblclick(); await p.waitForFunction(() => !document.querySelector("dialog[open].hz8-mix-sheet"), null, { timeout: 15000 }); await p.waitForTimeout(700);
    const buys = posts.filter((x) => /cart\/item$/.test(x.path));
    assert.equal(buys.length, 1, JSON.stringify(posts));
    const v = buys[0].body.meta.data.packageProductVariants; assert.equal(v.length, 3);
    assert.equal(new Set(v.map((x) => x.pivot_id)).size, 3); assert.equal(v[1].id, v[2].id); assert.notEqual(v[0].id, v[1].id);
    assert.equal(ids.length, 3); assert.equal(await p.locator(S.sheet).count(), 0);
    assert.equal(await p.evaluate(() => Object.values(JSON.parse(sessionStorage.getItem(Object.keys(sessionStorage).find((k) => k.startsWith("hz8-mix:")))).d).filter((d) => d.mix.length).length), 0, "utkastet töms efter köpet");
  } },
  "mobil: köpfel behåller valen": { url: MS, async t(p, posts) {
    await S.pack(p, 3); await S.add(p, 0, 1, 2); const ids = await S.picked(p);
    await p.locator(S.sheet + " .hz8-mix__buy").click(); await p.locator(".hz8-mix__msg:not(:empty)").waitFor();
    assert.deepEqual(await S.picked(p), ids); assert.equal(posts.filter((x) => /cart\/item$/.test(x.path)).length, 1);
  } },
  "dator: samma logik i köpspalten, lagergräns": { url: MS, w: 1440, stock: stock(2), accept: true, async t(p, posts) {
    await S.pack(p, 5); assert.equal(await p.locator("dialog[open].hz8-mix-sheet").count(), 0); assert(await p.locator(".hz8-pack .hz8-mix__list").isVisible());
    await S.add(p, 0, 0); assert.equal(await S.row(p, 0).locator('[data-step="1"]').getAttribute("aria-disabled"), "true");
    await S.row(p, 0).locator('[data-step="1"]').click({ force: true }); assert.equal(await S.count(p), "2 av 5 valda");
    await p.locator('[data-mode="same"]').click();
    assert.equal(await p.locator('.hz8-mix__row[aria-disabled="false"]').count(), 0, "fem lika kräver fem i lager");
    await p.locator('[data-mode="mix"]').click();
    await p.locator(".hz8-mix__rnd").click(); assert.equal(await S.count(p), "5 av 5 valda");
    const cta = p.locator(".hz8-pp__cta"); assert.equal(await cta.getAttribute("data-state"), "ready"); await cta.click(); await p.waitForTimeout(2000);
    assert.equal(posts.filter((x) => /cart\/item$/.test(x.path)).length, 1);
  } },
  "dator: varan i korgen räknas av": { url: MS, w: 1440, stock: stock(3), async t(p) {
    await S.pack(p, 3); const id = await S.row(p, 0).getAttribute("data-id");
    const variant = await p.evaluate(async (id) => { const s = await fetch("/frontend-api/product/state", { method: "POST", credentials: "same-origin", headers: HZ8.apiHeaders(), body: JSON.stringify({ product_id: 278 }) }).then((r) => r.json()); return s.product.variants.find((v) => v.option_values.some((o) => String(o.id) === id)).id; }, id);
    await p.evaluate((variant) => { const c = HZ8.store().state.cart; c.cart = Object.assign({}, c.cart, { items: [{ id: 1, quantity: 2, variant_id: variant, meta: {} }] }); }, variant);
    await S.add(p, 1); await S.add(p, 0);
    assert.equal(await S.row(p, 0).locator('[data-step="1"]').getAttribute("aria-disabled"), "true", "tre i lager, två i korgen");
    assert.match(await S.row(p, 0).locator("em").textContent(), /varukorg/);
  } },
  "gammal paketadress öppnar rätt storlek": { url: MS + "?hz8-pack=5", async t(p) {
    assert.equal(await p.locator('.hz8-pc[data-qty="5"]').getAttribute("aria-checked"), "true"); assert.equal(await p.locator(S.sheet).count(), 0);
  } },
  "cookierutan och bildfel stör inte valen": { url: MS, cookie: "kvar", noImages: true, async t(p) {
    const no = p.locator("button.cc-secondary:visible").first(); await no.waitFor({ timeout: 10000 }).then(() => no.click(), () => {});
    await p.waitForTimeout(500); await S.pack(p, 3); await S.add(p, 0, 1); assert.equal(await S.count(p), "2 av 3 valda");
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  } },
  "simulerat lager: 260": { url: MS5, stock: stock(4), accept: true, t: restock },
  "simulerat lager: 254": { url: D10, stock: stock(4), accept: true, t: restock },
  /* Gemensamma registret räcker för nya storlekar. 5-packets sida lånas
     som tiopack bara i testet, för att prova ytan. */
  "simulerat register: fyra storlekar": { url: MS, async t(p) {
    await p.locator('.hz8-pc[data-qty="10"]').waitFor(); await S.pack(p, 10); await S.add(p, 0, 0, 1);
    assert.equal(await S.count(p), "3 av 10 valda"); assert.equal(await p.locator(".hz8-mix .hz8-mix__slots button").count(), 3, "tio platser ritas aldrig som tio knappar");
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }, page: { url: "/sv/products/magic-sauce-50-5g-5-pack-blandbart?tio", edit: (h) => { const m = h.match(/<package-product-variants[\s\S]*?<\/package-product-variants>/g); return "<body>" + m.concat(m).join("") + "</body>"; } },
  registry: () => {
    let core, table;
    Object.defineProperty(window, "HZ8", { configurable: true, get: () => core, set: (h) => {
      core = h;
      Object.defineProperty(h, "packageTable", { configurable: true, get: () => table, set: (t) => {
        table = t; const five = t[278].packs.find((x) => x.qty === 5);
        t[278].packs.push(Object.assign({}, five, { qty: 10, route: five.route + "?tio" }));
      } });
    } });
  } },
};
async function restock(p, posts) {
  await p.locator('.hz8-pc[data-qty="3"]').waitFor(); await S.pack(p, 3); await S.add(p, 0, 1, 2);
  await p.locator(S.sheet + " .hz8-mix__buy").click(); await p.waitForTimeout(2000);
  const b = posts.filter((x) => /cart\/item$/.test(x.path)); assert.equal(b.length, 1); assert.equal(b[0].body.meta.data.packageProductVariants.length, 3);
}
(async () => {
  logic();
  const arg = process.argv[2] || "", engines = arg === "webkit" ? [webkit] : arg === "chromium" ? [chromium] : [chromium, webkit];
  const names = Object.keys(cases).filter((n) => (/^(webkit|chromium)?$/.test(arg) || n.includes(arg)));
  let bad = 0;
  await Promise.all(engines.map(async (e) => {
    const b = await e.launch(); let i = 0;
    try {
      await Promise.all(Array.from({ length: 3 }, async () => {
        while (i < names.length) {
          const n = names[i++];
          try { await run(b, cases[n], cases[n].t); console.log("OK ", e.name(), n); }
          catch (x) { bad++; console.log("FEL", e.name(), n, "\n   ", String(x.stack || x).slice(0, 700)); }
        }
      }));
    } finally { await b.close(); }
  }));
  if (bad) process.exitCode = 1; else console.log("OK · paketväljaren");
})();
