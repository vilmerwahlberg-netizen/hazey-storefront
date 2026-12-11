// Bilder av köpdelen med paketkort (2026-12-11), levererad sajt utan
// ?preview=, egen session. 3-pack väljs för att visa byggaren. PNG ->
// WebP med cwebp; PNG raderas. Läser bara (inget läggs i korgen).
import { chromium } from "playwright"; import fs from "node:fs"; import path from "node:path"; import { execFileSync } from "node:child_process";
const DIR = path.dirname(new URL(import.meta.url).pathname), OUT = path.join(DIR, "bilder");
const TAG = process.argv[2] || "nulage";
fs.mkdirSync(OUT, { recursive: true });
const FAM = { ms: "/sv/products/magic-sauce-50-5g", nano11: "/sv/products/nano11-5g", d10: "/sv/products/d10-5g", highlife: "/sv/products/high-life-5g", "ms-2ml": "/sv/products/vape-magic-sauce-magic-farmers-2ml" };
const WIDTHS = (process.env.WIDTHS || "393,1440").split(",").map(Number);
const b = await chromium.launch({ channel: "chrome", headless: true });
for (const W of WIDTHS) for (const [k, route] of Object.entries(FAM)) {
  const m = W < 768;
  const ctx = await b.newContext({ viewport: { width: W, height: m ? 852 : 1000 }, isMobile: m, hasTouch: m, deviceScaleFactor: m ? 2 : 1 });
  const p = await ctx.newPage();
  await p.goto("https://hazeyse.nyehandel.se" + route, { waitUntil: "domcontentloaded", timeout: 90000 });
  try { await p.getByRole("button", { name: "Godkänn alla" }).click({ timeout: 6000 }); } catch { }
  await p.locator(".hz8-pc").first().waitFor({ timeout: 60000 });
  await p.waitForTimeout(1500);
  const shoot = async (name) => {
    const png = path.join(OUT, name + ".png");
    await p.locator(".hz8-pp").screenshot({ path: png });
    execFileSync("cwebp", ["-quiet", "-q", "82", png, "-o", png.replace(/\.png$/, ".webp")]);
    fs.unlinkSync(png);
  };
  await shoot(`${k}-${TAG}-1st-${W}`);
  const three = p.locator('.hz8-pc[data-qty="3"]:not([aria-disabled="true"])');
  if (await three.count()) { await three.click(); await p.waitForTimeout(800); await shoot(`${k}-${TAG}-3pack-${W}`); }
  console.log("ok", k, W);
  await ctx.close();
}
await b.close();
