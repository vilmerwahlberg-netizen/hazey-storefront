// 2026-12-11 Hero 5 g 695 kr: samma skript som ../5g-packkort-2026-12-11/ui-klart.mjs.
// 2026-12-11 5 g-paketkort: kopia av ../5g-overgang-2026-12-09/ui-klart.mjs. Körs med HZ8_NOPREVIEW=1 WHICH=external = den levererade sajten utan ?preview= och utan pilotparameter, ingen lokal kod.
// 2026-12-09 skarp övergång (kopia av Task 26k ui-klart.mjs, WHICH=external = riktiga previewn utan override). TASK 26k – slutkontroll av köpdelen (1 st / blandbart 3-pack / blandbart 5-pack) i Theme 8-previewn med LOKAL build.
// Datadrivet: lager, styckpris och paketpris läses live (product/state) i varje körning, och valen planeras
// så att de håller sig inom lagret. Gäller 5 g-baserna (tillfälligt aktiva med testlager) och vape-familjerna
// (riktigt lager, inget ändras). Egen session och korg per scenario, korgen töms. INGEN order, ingen betalning.
// Kör: VP=393|1440|1920 node ui-klart.mjs [familjefilter] [scenariofilter]
import fs from "node:fs"; import path from "node:path";
import { chromium, ctxFor, open, ready, url } from "../ms5g-pdp-pilot-2026-12/lib/harness.mjs";
const DIR = path.join(path.dirname(new URL(import.meta.url).pathname), process.env.OUT || "run");
fs.mkdirSync(path.join(DIR, "shots"), { recursive: true }); fs.mkdirSync(path.join(DIR, "runs"), { recursive: true });
const FAM = {
  ms: { pid: 278, route: "/sv/products/magic-sauce-50-5g", packs: { 3: 279, 5: 280 } },
  nano: { pid: 281, route: "/sv/products/nano11-5g", packs: { 3: 282, 5: 283 } },
  d10: { pid: 284, route: "/sv/products/d10-5g", packs: { 3: 285, 5: 286 } },
  hl: { pid: 287, route: "/sv/products/high-life-5g", packs: { 3: 288, 5: 289 } },
  "v-ms2": { pid: 261, route: "/sv/products/vape-magic-sauce-magic-farmers-2ml", packs: { 3: 266, 5: 267 } },
  "v-ms5": { pid: 260, route: "/sv/products/magic-sauce-vape-5ml", packs: { 3: 268, 5: 269 } },
  "v-core": { pid: 255, route: "/sv/products/thc-x-vape-hero-core-2ml", packs: { 3: 263, 5: 265 } },
  "v-d10": { pid: 254, route: "/sv/products/d10-vape-magic-farmers", packs: { 3: 270, 5: 271 } },
  "v-thcba": { pid: 236, route: "/sv/products/thcba-vape-faraoh-2ml", packs: { 3: 272, 5: 273 } }
};
const SCEN = ["kort", "1st", "blandat3", "upprepat5", "sparr", "flera"];
const VP = +(process.env.VP || 1440), MOBILE = VP < 768, SUF = "-" + VP, VH = MOBILE ? 852 : VP >= 1920 ? 1080 : 1000;
const MOBILE_UA = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Mobile Safari/537.36";
const sp = t => String(t || "").replace(/[  ]/g, " ").replace(/‑/g, "-").replace(/\s+/g, " ").trim();
const num = t => { const m = sp(t).replace(/ /g, "").match(/-?\d+/); return m ? +m[0] : null; };
const kr = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " kr";
const layout = p => p.evaluate(() => ({ w: innerWidth, sw: document.documentElement.scrollWidth, overflow: document.documentElement.scrollWidth > innerWidth + 1 }));
const api = (p, method, u, body) => p.evaluate(async ({ method, u, body }) => {
  const x = decodeURIComponent((document.cookie.match(/XSRF-TOKEN=([^;]+)/) || [])[1] || "");
  const r = await fetch("/frontend-api/" + u, { method, credentials: "same-origin", headers: { Accept: "application/json", "Content-Type": "application/json", "X-Requested-With": "XMLHttpRequest", "X-XSRF-TOKEN": x }, body: body ? JSON.stringify(body) : undefined });
  let j = null; try { j = await r.json(); } catch { } return { status: r.status, json: j };
}, { method, u, body });
const unitOf = v => v && v.price && v.price.price != null ? Math.round(v.price.price / 8000) : null;
async function facts(p, F) {
  const s = await api(p, "POST", "product/state", { product_id: F.pid, variant_ids: [null] });
  const P = s.json && s.json.product; if (!P) return null;
  const vs = P.variants.map(v => ({ id: v.id, name: sp((v.option_values || []).map(o => o.name).join(" ")), stock: v.available_stock, ok: !!v.buyable, unit: unitOf(v) }));
  const packs = {};
  for (const q of [3, 5]) { const t = await api(p, "POST", "product/state", { product_id: F.packs[q], variant_ids: [null] }); const pv = t.json && t.json.product && t.json.product.primary_variant; packs[q] = pv ? unitOf(pv) : null; }
  return { vs, packs };
}
/* Greedy: q platser ur kvarvarande lager. mix = olika strains först (gärna hasch med om det finns), rep = en strain två gånger. */
function plan(vs, rem, q, how) {
  const ok = vs.filter(v => v.ok && (rem[v.id] || 0) > 0).sort((a, b) => rem[b.id] - rem[a.id]);
  const out = []; const take = v => { out.push(v); rem[v.id]--; };
  if (how === "rep") { const r = ok.find(v => rem[v.id] >= 2); if (r) { take(r); take(r); } }
  if (how === "mix") { const h = ok.find(v => /^Hasch/.test(v.name)); const b = ok.find(v => /^Buds/.test(v.name)); if (h && b) { take(b); take(h); } }
  for (const v of ok) { if (out.length >= q) break; if (!out.includes(v) && rem[v.id] > 0) take(v); }
  while (out.length < q) { const v = vs.filter(v => v.ok && rem[v.id] > 0).sort((a, b) => rem[b.id] - rem[a.id])[0]; if (!v) return null; take(v); }
  return out;
}
const choose = async (p, q) => { await p.locator(`.hz8-pc[data-qty="${q}"]`).click(); await p.waitForTimeout(600); };
async function pick(p, picks) {
  const n = await p.locator(".hz8-up select[data-upslot]").count();
  for (let i = 0; i < n; i++) { await p.locator(`.hz8-up select[data-upslot="${i}"]`).selectOption(""); await p.waitForTimeout(100); }
  for (let i = 0; i < picks.length; i++) {
    const val = await p.evaluate(({ i, name }) => { const s = document.querySelector(`.hz8-up select[data-upslot="${i}"]`); const o = [...s.options].find(o => o.value && o.textContent.replace(/\s+/g, " ").trim().startsWith(name)); return o ? o.value : null; }, { i, name: picks[i].name });
    if (!val) throw new Error("option saknas: " + picks[i].name);
    await p.locator(`.hz8-up select[data-upslot="${i}"]`).selectOption(val); await p.waitForTimeout(180);
  }
}
const force = (p, i, name) => p.evaluate(({ i, name }) => { const s = document.querySelector(`.hz8-up select[data-upslot="${i}"]`); const o = [...s.options].find(o => o.value && o.textContent.trim().startsWith(name)); o.disabled = false; s.value = o.value; s.dispatchEvent(new Event("change", { bubbles: true })); }, { i, name });
const zone = p => p.evaluate(() => {
  const t = s => { const e = document.querySelector(s); return e ? e.textContent : null; };
  return { cards: [...document.querySelectorAll(".hz8-pc")].map(c => (c.getAttribute("aria-checked") === "true" ? "*" : "") + c.innerText.replace(/\s+/g, " ")),
    slots: [...document.querySelectorAll(".hz8-up__name > span:first-child")].map(e => e.textContent), slotImgs: [...document.querySelectorAll(".hz8-up__img img")].length,
    over: [...document.querySelectorAll(".hz8-up__slot")].map(e => e.classList.contains("is-over")), sum: (document.querySelector(".hz8-up__sum") || {}).innerText,
    price: t(".hz8-pp__price"), save: t(".hz8-pp__save"), cmp: (document.querySelector(".hz8-pp__cmp:not([hidden])") || {}).textContent || "", cta: t(".hz8-pp__cta"), msg: t(".hz8-pp__msg"),
    h1: t("h1"), options: [...(document.querySelector(".hz8-up select[data-upslot]") || { options: [] }).options].filter(o => o.value).map(o => (o.disabled ? "×" : "") + o.textContent.replace(/\s+/g, " ").trim()) };
});
const shotZone = (p, n) => p.locator(".hz8-pp").screenshot({ path: path.join(DIR, "shots", n + SUF + ".png") }).catch(e => console.log("shot fail", n, String(e).slice(0, 80)));
const summarize = C => C ? C.items.map(i => ({ product: i.product_id, variant: i.variant_id, qty: +i.quantity, total: num(i.formatted_total), parts: (i.package_items || []).flatMap(x => Array(+x.quantity).fill(sp(((x.option_values || [])[0] || {}).name))) })) : [];
const famOnly = process.argv[2] ? new RegExp(process.argv[2]) : null, scOnly = process.argv[3] ? new RegExp(process.argv[3]) : null;
const b = await chromium.launch(); const all = {};
for (const fk of Object.keys(FAM)) {
  if (famOnly && !famOnly.test(fk)) continue;
  const F = FAM[fk];
  for (const sc of SCEN) {
    if (scOnly && !scOnly.test(sc)) continue;
    const name = fk + "-" + sc; const R = all[name] = { posts: [], native: 0, checks: {} };
    const ctx = await ctxFor(MOBILE ? { newContext: o => b.newContext({ ...o, userAgent: MOBILE_UA }) } : b, VP, VH, { which: process.env.WHICH || "external" });
    const p = await open(ctx, F.route); await ready(p, 3000);
    try { await p.getByRole("button", { name: "Godkänn alla" }).click({ timeout: 2000 }); } catch { }
    p.on("request", rq => { if (/\/frontend-api\/cart\/item$/.test(rq.url()) && rq.method() === "POST") { let body = null; try { body = JSON.parse(rq.postData() || "null"); } catch { } if (body && body.meta && body.meta.data) R.posts.push(body); else R.native++; } });
    try {
      const D = R.facts = await facts(p, F);
      if (!D) throw new Error("product/state saknas (utkast?)");
      R.choice = await p.locator(".hz8-pp__choice:not([hidden])").waitFor({ timeout: 30000 }).then(() => true, () => false);
      R.initial = await zone(p);
      const rem = Object.fromEntries(D.vs.map(v => [v.id, v.ok ? v.stock : 0]));
      const expSave = (picks, q) => picks.reduce((s, v) => s + v.unit, 0) - D.packs[q];
      if (sc === "kort") {
        await shotZone(p, fk + "-kopdel-1st"); await p.screenshot({ path: path.join(DIR, "shots", fk + "-viewport" + SUF + ".png") });
        const fillable = q => D.vs.filter(v => v.ok).reduce((n, v) => n + Math.min(v.stock, q), 0) >= q;
        const dis = async q => (await p.locator(`.hz8-pc[data-qty="${q}"]`).getAttribute("aria-disabled")) === "true";
        R.fill = { 3: fillable(3), 5: fillable(5) }; R.disabled = { 3: await dis(3), 5: await dis(5) };
        R.at3 = R.at5 = null;
        if (!R.disabled[3]) { await choose(p, 3); R.at3 = await zone(p); await shotZone(p, fk + "-paketval-3"); }
        if (!R.disabled[5]) { await choose(p, 5); R.at5 = await zone(p); await shotZone(p, fk + "-paketval-5"); }
        const same = D.vs.every(v => v.unit === D.vs[0].unit) ? D.vs[0].unit : null;
        const card = q => sp(R.initial.cards.find(c => new RegExp(q + "[-‑]pack", "i").test(c)) || "");
        R.checks = { tre: R.initial.cards.length === 3, pris3: card(3).includes(kr(D.packs[3])), pris5: card(5).includes(kr(D.packs[5])),
          spara3: R.disabled[3] ? /Inte i lager/.test(card(3)) : same ? card(3).includes("Spara " + kr(3 * same - D.packs[3])) : !/Spara/.test(card(3)), spara5: R.disabled[5] ? /Inte i lager/.test(card(5)) : same ? card(5).includes("Spara " + kr(5 * same - D.packs[5])) : !/Spara/.test(card(5)),
          dyrare: D.vs.filter(v => v.ok).every(v => 3 * v.unit >= D.packs[3] && 5 * v.unit >= D.packs[5]),
          spärrSomLagret: R.disabled[3] === !R.fill[3] && R.disabled[5] === !R.fill[5],
          platser: (R.at3 ? R.at3.slots.length === 3 : "n/a") , platser5: (R.at5 ? R.at5.slots.length === 5 && R.at5.slotImgs === 5 : "n/a"),
          ingaFrammande: !!R.at3 && R.at3.options.length === D.vs.length && R.at3.options.every(o => D.vs.some(v => o.replace(/^×/, "").startsWith(v.name))),
          slut: R.at3 && D.vs.some(v => !v.ok) ? D.vs.filter(v => !v.ok).every(v => R.at3.options.some(o => o.startsWith("×" + v.name) && /slut i lager/.test(o))) : "n/a" };
        if (R.checks.platser === "n/a") delete R.checks.platser;
      } else if (sc === "1st") {
        if (!D.vs.some(v => v.ok)) { R.na = "alla strains slutsålda"; R.soldoutCta = sp(await p.locator(".hz8-pp__cta").textContent()); }
        else { await p.locator(".hz8-pp__cta").click(); await p.waitForTimeout(5000); }
      } else if (sc === "blandat3" || sc === "upprepat5") {
        const q = sc === "blandat3" ? 3 : 5; const picks = plan(D.vs, rem, q, q === 3 ? "mix" : "rep");
        if (!picks) { R.na = "lagret räcker inte"; } else {
          R.picks = picks.map(v => v.name); R.expSave = expSave(picks, q);
          await choose(p, q); await pick(p, picks); R.pdp = await zone(p); await shotZone(p, fk + "-valt-" + q);
          await p.locator(".hz8-pp__cta").click({ force: true }); await p.waitForTimeout(5000);
        }
      } else if (sc === "sparr") {
        const low = D.vs.filter(v => v.ok && v.stock >= 1 && v.stock <= 4).sort((a, b) => a.stock - b.stock)[0];
        if (!low) { R.na = "ingen strain med lager 1–4"; } else {
          const others = plan(D.vs, Object.fromEntries(D.vs.map(v => [v.id, v.id === low.id ? 0 : (v.ok ? v.stock : 0)])), 4 - low.stock, "mix") || [];
          const picks = Array(low.stock).fill(low).concat(others).slice(0, 4);
          await choose(p, 5); await pick(p, picks); await force(p, 4, low.name); await p.waitForTimeout(400);
          R.low = { name: low.name, stock: low.stock }; R.pdp = await zone(p);
          await p.locator(".hz8-pp__cta").click({ force: true }); await p.waitForTimeout(4000);
          R.after = await zone(p); await shotZone(p, fk + "-sparr");
        }
      } else if (sc === "flera") {
        const p3 = plan(D.vs, rem, 3, "mix"), p5 = p3 && plan(D.vs, rem, 5, "rep");
        if (!p3 || !p5) { R.na = "lagret räcker inte för 3 + 5"; } else {
          R.picks = { 3: p3.map(v => v.name), 5: p5.map(v => v.name) };
          await choose(p, 3); await pick(p, p3); await p.locator(".hz8-pp__cta").click({ force: true }); await p.waitForTimeout(5000);
          await p.goto(url(F.route), { waitUntil: "domcontentloaded", timeout: 60000 }); await ready(p, 3000);
          await p.locator(".hz8-pp__choice:not([hidden])").waitFor({ timeout: 30000 });
          await choose(p, 5); await pick(p, p5); R.pdp5 = await zone(p); await p.locator(".hz8-pp__cta").click({ force: true }); await p.waitForTimeout(5000);
          R.expTotal = D.packs[3] + D.packs[5];
        }
      }
      R.layout = await layout(p);
    } catch (e) { R.err = String(e).slice(0, 300); }
    const cart = await api(p, "GET", "cart"); const C = cart.json && cart.json.data; R.cart = summarize(C); R.cartTotal = C ? num(C.formatted_total) : null;
    if (R.cart.length && /blandat3|upprepat5|flera/.test(sc)) {
      await p.evaluate(() => { const st = window.HZ8.store && window.HZ8.store(); if (st) return st.dispatch("cart/reload").then(() => st.dispatch("cart/open")); });
      await p.waitForTimeout(3500);
      R.minicart = await p.evaluate(() => { const a = document.getElementById("cartAside"); return a ? { strains: [...a.querySelectorAll(".hz8-pack__strains")].map(e => e.textContent), text: a.innerText.replace(/\s+/g, " ").slice(0, 600) } : null; });
      R.minicartLayout = await layout(p);
      await p.screenshot({ path: path.join(DIR, "shots", fk + "-minicart-" + sc + SUF + ".png") });
      if (sc === "flera") {
        await p.goto(url("/sv/checkout"), { waitUntil: "domcontentloaded", timeout: 60000 }).catch(() => { }); await p.waitForTimeout(9000);
        R.checkout = { url: p.url().split("?")[0], text: sp(await p.evaluate(() => document.body.innerText)).slice(0, 2500), testdrive: p.frames().some(f => /TESTDRIVE%22%3Atrue/.test(f.url())) };
        await p.screenshot({ path: path.join(DIR, "shots", fk + "-kassa" + SUF + ".png"), fullPage: true });
        await p.goto(url(F.route), { waitUntil: "domcontentloaded", timeout: 60000 }).catch(() => { }); await p.waitForTimeout(1500);
      }
    }
    const cNow = await api(p, "GET", "cart");
    for (const it of ((cNow.json && cNow.json.data && cNow.json.data.items) || [])) await api(p, "DELETE", "cart/item/" + it.id);
    const fin = await api(p, "GET", "cart"); R.cleaned = !!(fin.json && fin.json.data && fin.json.data.items.length === 0);
    /* Bedömning */
    const D = R.facts, sorted = a => JSON.stringify(a.slice().sort());
    if (R.na) R.pass = "n/a";
    else if (!D || R.err) R.pass = false;
    else if (sc === "kort") R.pass = R.choice && Object.values(R.checks).every(x => x === true || x === "n/a");
    else if (sc === "1st") R.pass = R.cart.length === 1 && R.cart[0].product === F.pid && !R.cart[0].parts.length && R.cart[0].qty === 1 && R.posts.length === 0;
    else if (sc === "blandat3" || sc === "upprepat5") { const q = sc === "blandat3" ? 3 : 5; const row = R.cart.find(x => x.parts.length === q);
      R.checks = { rad: !!row && R.cart.length === 1, pris: !!row && row.total === D.packs[q], delar: !!row && sorted(row.parts) === sorted(R.picks), post: R.posts.length === 1, pdpPris: num(R.pdp.price) === D.packs[q],
        spara: R.expSave >= 1 ? num(R.pdp.save) === R.expSave : !sp(R.pdp.save), minicart: !!(R.minicart && R.minicart.strains.length === 1) };
      R.pass = Object.values(R.checks).every(Boolean); }
    else if (sc === "sparr") { R.checks = { ingenPost: R.posts.length === 0, tomKorg: R.cart.length === 0, markerad: R.pdp.over.some(Boolean), text: new RegExp(R.low.name.replace(/^(Buds|Hasch) – /, "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ".*bara " + R.low.stock + " kvar").test(sp((R.after && (R.after.msg || R.after.sum)) || "")) }; R.pass = Object.values(R.checks).every(Boolean); }
    else if (sc === "flera") { R.checks = { tvaRader: R.cart.length === 2, summa: R.cartTotal === R.expTotal, kassaSumma: !!R.checkout && R.checkout.text.includes(kr(R.expTotal).replace(" kr", "")), tvaPost: R.posts.length === 2, minicart: !!(R.minicart && R.minicart.strains.length === 2) }; R.pass = Object.values(R.checks).every(Boolean); }
    R.errors = (p.errors || []).filter(e => !/trustpilot|gtm|google|Failed to load resource|klaviyo/i.test(e)).slice(0, 5);
    if (R.pass !== "n/a" && (R.errors.length || !R.cleaned || (R.layout && R.layout.overflow) || (R.minicartLayout && R.minicartLayout.overflow))) R.pass = false;
    console.log(`### ${name}${SUF}: ${R.pass === true ? "PASS" : R.pass === "n/a" ? "N/A (" + R.na + ")" : "FAIL"} ` + JSON.stringify({ checks: R.checks, packs: D && D.packs, picks: R.picks, low: R.low, price: R.pdp && sp(R.pdp.price), save: R.pdp && sp(R.pdp.save), expSave: R.expSave, msg: R.after && sp(R.after.msg || R.after.sum), cart: R.cart.map(x => [x.product, x.total, x.parts.join("/")]), cartTotal: R.cartTotal, checkout: R.checkout && R.checkout.url, cleaned: R.cleaned, err: R.err, errors: R.errors, overflow: R.layout && R.layout.overflow }));
    await ctx.close();
  }
}
fs.writeFileSync(path.join(DIR, "runs", "ui-klart-" + (process.argv[2] || "all").replace(/\W+/g, "_") + "-" + (process.argv[3] || "all").replace(/\W+/g, "_") + SUF + ".json"), JSON.stringify(all, null, 1));
await b.close();
