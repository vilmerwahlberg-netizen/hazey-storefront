/* Gemensam provmiljö för Theme 8:s webbläsartester. Butiken läses bara:
   temat kommer ur dist/theme8, och allt som inte är läsning besvaras i
   testet eller stoppas. Inget når Nyehandel.
   node <test> [chromium|webkit|del av namnet] */
"use strict";
const { chromium, webkit } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path");
const base = "https://hazeyse.nyehandel.se", out = path.resolve("dist/theme8");
const pages = "https://vilmerwahlberg-netizen.github.io/hazey-storefront/theme8/";

/* o: url, w, h, touch, motion, state(produkt, svar) -> "fel" | "vänta",
   states {id: svar}, write(route, url, body) -> true när besvarad,
   get(route, url) -> true när besvarad, ready (väljare att vänta på). */
const files = new Map();
function once(key, r) {
  if (!files.has(key)) files.set(key, (async () => {
    for (let i = 0; ; i++) try { const x = await r.fetch({ timeout: 12000 }), h = { ...x.headers() }; for (const n of ["content-encoding", "content-length", "transfer-encoding", "set-cookie"]) delete h[n]; return { status: x.status(), headers: h, body: await x.body() }; }
    catch (e) { if (i > 1) { files.delete(key); throw e; } }
  })());
  return files.get(key);
}
async function run(browser, o, check) {
  const w = o.w || 393, touch = o.touch == null ? w < 1024 : o.touch;
  const ctx = await browser.newContext({ viewport: { width: w, height: o.h || (w < 1024 ? 852 : 900) }, hasTouch: touch, isMobile: touch, reducedMotion: o.motion ? "no-preference" : "reduce", locale: "sv-SE", serviceWorkers: "block" });
  const posts = [], errors = [];
  try {
    await ctx.route("**/*", async (r) => {
      const q = r.request(), u = new URL(q.url()), state = u.origin === base && u.pathname === "/frontend-api/product/state";
      try {
        if (u.href.startsWith(pages)) {
          const f = path.join(out, decodeURIComponent(u.pathname.slice(new URL(pages).pathname.length)));
          if (fs.existsSync(f) && fs.statSync(f).isFile()) return await r.fulfill({ path: f, headers: { "access-control-allow-origin": "*" } });
          return await r.fulfill({ status: 404, body: "" });
        }
        if (u.origin !== base && u.hostname !== "nycdn.nyehandel.se") return await r.abort();
        if (state && (o.state || o.states)) {
          const id = q.postDataJSON().product_id;
          if (o.states && o.states[id]) return await r.fulfill({ json: o.states[id] });
          const res = await r.fetch(), d = await res.json();
          const v = d.product && o.state ? await o.state(d.product, d) : null;
          if (v === "fel") return await r.fulfill({ status: 500, json: {} });
          return await r.fulfill({ response: res, json: d });
        }
        if (q.method() !== "GET" && !state) {
          let body = null; try { body = q.postDataJSON(); } catch (e) { body = q.postData(); }
          posts.push({ method: q.method(), path: u.pathname, body });
          if (o.write && await o.write(r, u, body, posts)) return;
          return await r.abort();
        }
        if (o.get && await o.get(r, u, posts)) return;
        if (q.method() === "GET" && /\.(js|css|png|jpe?g|webp|svg|woff2?)$/.test(u.pathname)) return await r.fulfill(await once(u.href, r));
        return await r.continue();
      } catch (e) { return r.abort().catch(() => {}); }
    });
    if (o.init) await ctx.addInitScript(o.init);
    const p = await ctx.newPage();
    p.on("pageerror", (e) => { if (!/approve-gdpr/.test(e.message)) errors.push(e.message); });
    /* Nätet kan hänga vid sidladdning: nytt försök, aldrig för själva provet. */
    for (let i = 0; ; i++) try {
      await p.goto(base + o.url, { waitUntil: "domcontentloaded", timeout: 20000 });
      if (o.ready) await p.waitForSelector(o.ready, { timeout: 15000 });
      else { await p.waitForSelector("html.hz8-pp-ready .hz8-pp", { timeout: 15000 }); await p.waitForFunction(() => HZ8.pdpProfile && HZ8.pdpProfile().loaded, null, { timeout: 12000 }); }
      break;
    } catch (e) { if (i > 1) throw e; }
    const no = p.locator("button.cc-secondary:visible").first();
    await no.waitFor({ timeout: 6000 }).then(() => no.click(), () => {});
    await p.waitForTimeout(500);
    await check(p, posts);
    assert.deepEqual(errors, []);
  } finally { await ctx.close(); }
}
async function main(title, cases) {
  const arg = process.argv[2] || "", engines = arg === "webkit" ? [webkit] : arg === "chromium" ? [chromium] : [chromium, webkit];
  const names = Object.keys(cases).filter((n) => /^(webkit|chromium)?$/.test(arg) || n.includes(arg));
  assert(names.length, "inget test matchar " + arg);
  let bad = 0;
  await Promise.all(engines.map(async (e) => {
    const b = await e.launch(); let i = 0;
    try {
      await Promise.all(Array.from({ length: 3 }, async () => {
        while (i < names.length) {
          const n = names[i++];
          try { await run(b, cases[n], cases[n].t); console.log("OK ", e.name(), n); }
          catch (x) { bad++; console.log("FEL", e.name(), n, "\n   ", String(x.stack || x).slice(0, 900)); }
        }
      }));
    } finally { await b.close(); }
  }));
  if (bad) process.exitCode = 1; else console.log("OK · " + title);
}
/* Lagret i provet: alla köpbara med n styck, utom de uteslutna. */
const stock = (n, out) => (pr) => pr.variants.forEach((v, i) => { const no = out && out(v, i); Object.assign(v, { buyable: !no, available_stock: no ? 0 : n, track_inventory: true, always_orderable: false }); });
module.exports = { run, main, stock, assert, base };
