// Verifierar preview-fixen i 84-cart.js: PDP:n kör den här arbetskopians build (harness "after"),
// varan läggs i korgen med Theme 8:s köpknapp och varukorgens "Till Kassan" klickas (mus resp.
// tangentbord). Kassan själv laddas utan injektion. Ingen order; korgen töms efteråt.
import fs from "node:fs"; import path from "node:path";
import { chromium, url, api, closeCart, emptyCart, PDP, MUA } from "./lib.mjs";
import { ctxFor, open, ready } from "../catalog-reconciliation-2026-11/lib/harness.mjs";
const DIR = path.dirname(new URL(import.meta.url).pathname); const out = {};
const b = await chromium.launch();
const WHICH = process.env.WHICH || "after"; const RUNS = (process.env.RUNS || "393:click,1440:keyboard").split(",").map(x => x.split(":"));
for (const [ws, how] of RUNS) { const w = Number(ws);
  const ctx = await ctxFor(w < 768 ? { newContext: o => b.newContext({ ...o, userAgent: MUA }) } : b, w, w < 768 ? 852 : 900, { which: WHICH }); const p = await open(ctx, PDP); await ready(p, 3000);
  try { await p.getByRole("button", { name: "Godkänn alla" }).click({ timeout: 2000 }); } catch { }
  await p.locator(".hz8-pp__choice:not([hidden])").waitFor({ timeout: 30000 });
  await p.locator('.hz8-pc[data-qty="0"]').click(); await p.waitForTimeout(400); await p.locator(".hz8-pp__cta").click();
  const btn = p.locator("#cartAside .section.footer .button.buy"); await btn.waitFor({ state: "visible", timeout: 20000 }); await p.waitForTimeout(3000);
  for (let i = 0; i < 20 && !((await api(p, "GET", "cart")).json?.data?.items || []).length; i++) await p.waitForTimeout(1000);
  await p.waitForTimeout(1500);
  const pre = ((await api(p, "GET", "cart")).json?.data?.items || []).map(i => i.name);
  if (how === "keyboard") { await btn.focus(); await p.keyboard.press("Enter"); } else await btn.click();
  out[w + how] = { cartBefore: pre };
  await p.waitForURL(/checkout/, { timeout: 30000 }); await p.waitForSelector("main.checkout", { timeout: 40000 }); await p.waitForTimeout(3000);
  out[w + how] = { ...out[w + how], w, which: WHICH, how, ...(await p.evaluate(() => ({ url: location.href, johnHenric: (document.getElementById("nyts")?.textContent || "").includes("John Henrics öppna struktur"), repairCss: (document.getElementById("nyts")?.textContent || "").includes("Kontaktuppgifter, adress"), injected: !!document.getElementById("hz8-candidate"),
    newsletter: [...document.querySelectorAll("main.checkout input[type=checkbox]")].map(c => (c.closest("label,.field,div")?.innerText || "").trim().slice(0, 60) + " => " + c.checked),
    kassaHeading: document.querySelector(".checkout-information") ? getComputedStyle(document.querySelector(".checkout-information"), "::before").content : null,
    items: document.querySelectorAll(".checkout-items-summary article.item").length, empty: document.querySelector("main.checkout")?.innerText.slice(0, 120) }))) };
  await p.screenshot({ path: path.join(DIR, `shots/routefix-${WHICH}-${w}-${how}.png`) });
  out[w + how].cleaned = await emptyCart(p); await ctx.close();
}
fs.writeFileSync(path.join(DIR, `runs/route-fix-${WHICH}.json`), JSON.stringify(out, null, 1)); console.log(JSON.stringify(out, null, 1)); await b.close();
