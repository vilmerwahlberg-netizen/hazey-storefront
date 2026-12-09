// Serie x format: direktladdning, upprepade formatbyten, bakåt/framåt, I lager och sortering.
// Kör: WHICH=after|external VP=1440 START=ms-buds node sfnav.mjs
import fs from "node:fs"; import path from "node:path";
import { chromium, ctxFor, open, ready } from "../ms5g-pdp-pilot-2026-12/lib/harness.mjs";
const DIR = path.dirname(new URL(import.meta.url).pathname);
const WHICH = process.env.WHICH || "after", VP = +(process.env.VP || 1440), M = VP < 768, START = process.env.START || "ms-buds";
const UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1";
fs.mkdirSync(path.join(DIR, "run", "sfnav"), { recursive: true });
const b = await chromium.launch();
const ctx = await ctxFor(M ? { newContext: o => b.newContext({ ...o, userAgent: UA }) } : b, VP, M ? 852 : 1000, { which: WHICH });
const p = await open(ctx, "/sv/categories/" + START); await ready(p, 5000);
try { await p.getByRole("button", { name: "Godkänn alla" }).click({ timeout: 1500 }); } catch { }
const state = async () => { await p.waitForTimeout(2500); return p.evaluate(() => {
  const T = e => e ? e.textContent.replace(/\s+/g, " ").trim() : ""; const vis = e => e && e.getClientRects().length > 0;
  const cards = [...document.querySelectorAll(".hz8-sf-variants .product-card, #category-products .product-card")].filter(vis);
  return { url: location.pathname + location.search, h1: T(document.querySelector("h1")), count: T(document.querySelector(".hz8-sf-count, #products_count")),
    n: cards.length, names: cards.map(c => T(c.querySelector(".name"))).slice(0, 40), stockLbl: cards.map(c => /Slutsåld/.test(c.textContent)),
    low: !!document.querySelector(".hz8-sf-more:not([hidden])"), cont: [...document.querySelectorAll(".hz8-sf-cont:not([hidden]) a")].map(T),
    xd: T(document.querySelector(".hz8-xd--series-format h2")), overflow: document.documentElement.scrollWidth - innerWidth };
}); };
const R = { vp: VP, which: WHICH, steps: [], checks: {} };
const step = async (lbl) => { const s = await state(); s.step = lbl; R.steps.push(s); return s; };
const tab = async t => { const a = p.locator(".hz8-sf-tabs a, .hz8-sf-tabs__list a").filter({ hasText: new RegExp("^\\s*" + t + "\\s*$") }).first(); if (!(await a.count())) return false; await a.click(); await p.waitForLoadState("domcontentloaded"); await ready(p, 3000); return true; };
const s0 = await step("direkt " + START);
const seq = ["Hasch", "Carts", "Buds", "Vapes", "Buds", "Hasch"];
for (const t of seq) { if (await tab(t)) await step("flik " + t); }
const fmtOk = s => !/Buds/.test(s.h1) || s.names.every(n => !/\((Hash|Hasch)\)/.test(n));
const fmtOk2 = s => !/Hasch/.test(s.h1) || s.names.every(n => !/\((Buds)\)/.test(n));
R.checks.formatLacka = R.steps.every(s => fmtOk(s) && fmtOk2(s));
R.checks.ingenLagpanel = R.steps.every(s => !s.low);
R.checks.ingenSidled = R.steps.every(s => s.overflow <= 0);
// bakåt / framåt
await p.goBack(); await ready(p, 3000); const bk = await step("bakåt");
await p.goForward(); await ready(p, 3000); const fw = await step("framåt");
R.checks.bakFram = bk.url !== fw.url && R.steps.filter(s => s.url === bk.url).every(s => s.n === bk.n) && R.steps.filter(s => s.url === fw.url && s !== fw).every(s => s.n === fw.n);
// tillbaka till startsidan via direktladdning, I lager
await p.goto(p.url().replace(/\/categories\/[^?]+/, "/categories/" + START)); await ready(p, 4000);
const d = await step("direkt igen");
R.checks.direktStabil = d.n === s0.n && JSON.stringify(d.names) === JSON.stringify(s0.names);
const sw = p.locator(".hz8-sf-stock:visible").first();
if (await sw.count()) { await sw.click(); const st = await step("I lager"); R.checks.iLager = st.n <= d.n && st.stockLbl.every(x => !x) && fmtOk(st) && fmtOk2(st); await sw.click(); const st2 = await step("I lager av"); R.checks.iLagerAv = st2.n === d.n; }
else R.notes = "ingen synlig I lager-knapp (mobil: i panelen)";
// sortering via Nyehandels egen sorteringsväljare (samma som kunden använder)
if (!M) { await p.locator(".sort-control .dropdown-trigger button").click(); await p.locator(".sort-control .dropdown-item", { hasText: "Lägsta pris" }).click(); }
else { await p.locator(".hz8-sf-fs__btn").click(); await p.waitForTimeout(600); await p.locator("button, a, label").filter({ hasText: /^\s*(Pris: lägst först|Lägsta pris)\s*$/ }).filter({ visible: true }).first().click(); await p.waitForTimeout(800); const done = p.locator("button").filter({ hasText: /^\s*Visa \d+|^\s*Visa produkter|^\s*Klar/ }).filter({ visible: true }).first(); if (await done.count()) await done.click(); }
await p.waitForTimeout(1500); await ready(p, 3000);
const so = await step("sort pris stigande");
R.checks.sortTillampad = /sort=/.test(so.url);
R.checks.sortSammaMangd = so.n === d.n && [...so.names].sort().join() === [...d.names].sort().join();
R.pass = Object.values(R.checks).every(Boolean);
fs.writeFileSync(path.join(DIR, "run", "sfnav", `sfnav-${WHICH}-${START}-${VP}.json`), JSON.stringify(R, null, 1));
console.log(`### sfnav ${START} ${VP} ${WHICH}: ${R.pass ? "PASS" : "FAIL"} ` + JSON.stringify(R.checks) + " " + R.steps.map(s => s.step + "=" + s.h1 + ":" + s.n).join(" | "));
await b.close();
