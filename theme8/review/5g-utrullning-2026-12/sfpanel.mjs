// Serie x format, mobil: öppna "Filter & sortera" och fotografera panelen.
// Kör: WHICH=after|external TAG=kandidat ROUTE=ms-carts node sfpanel.mjs
import path from "node:path"; import { chromium, ctxFor, open, ready } from "../ms5g-pdp-pilot-2026-12/lib/harness.mjs";
const DIR = path.dirname(new URL(import.meta.url).pathname), WHICH = process.env.WHICH || "after", TAG = process.env.TAG || WHICH, R = process.env.ROUTE || "ms-carts";
const b = await chromium.launch();
const ctx = await ctxFor({ newContext: o => b.newContext({ ...o, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1" }) }, 393, 852, { which: WHICH });
const p = await open(ctx, "/sv/categories/" + R); await ready(p, 5000);
try { await p.getByRole("button", { name: "Godkänn alla" }).click({ timeout: 1500 }); } catch { }
await p.locator(".hz8-sf-fs__btn").click(); await p.waitForTimeout(1200);
const rows = await p.evaluate(() => [...document.querySelectorAll("[role=dialog] button, [role=dialog] [role=switch], dialog button")].filter(e => e.getClientRects().length).map(e => { const r = e.getBoundingClientRect(); return e.textContent.replace(/\s+/g, " ").trim().slice(0, 30) + " top=" + Math.round(r.top) + " h=" + Math.round(r.height); }).slice(0, 20));
console.log(R, JSON.stringify(rows));
await p.screenshot({ path: path.join(DIR, "shots", TAG, `sf-panel-${R}-393.png`) });
const fb = await p.locator("[role=dialog] button, dialog button").filter({ hasText: /^Filtrera|Filter/ }).filter({ visible: true }).count(); console.log("filterknappar i panelen", fb);
await b.close();
