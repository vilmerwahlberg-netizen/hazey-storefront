// Köpdelen på Hero 5 g (High Life, El Gringo) och High Life 3-pack, levererad
// sajt utan ?preview=, egen session. PNG -> WebP (cwebp). Läser bara.
import { chromium } from "playwright"; import fs from "node:fs"; import path from "node:path"; import { execFileSync } from "node:child_process";
const DIR = path.dirname(new URL(import.meta.url).pathname), OUT = path.join(DIR, "bilder"), TAG = process.argv[2] || "fore";
fs.mkdirSync(OUT, { recursive: true });
const P = { highlife: "/sv/products/high-life-5g", elgringo: "/sv/products/el-gringo-hash-strawberry-shortcake-5g" };
const b = await chromium.launch({ channel: "chrome", headless: true });
for (const W of [393, 1440]) for (const [k, route] of Object.entries(P)) {
  const m = W < 768;
  const ctx = await b.newContext({ viewport: { width: W, height: m ? 852 : 1000 }, isMobile: m, hasTouch: m, deviceScaleFactor: m ? 2 : 1 });
  const p = await ctx.newPage();
  await p.goto("https://hazeyse.nyehandel.se" + route, { waitUntil: "domcontentloaded", timeout: 90000 });
  try { await p.getByRole("button", { name: "Godkänn alla" }).click({ timeout: 6000 }); } catch { }
  await p.locator(".hz8-pp").first().waitFor({ timeout: 60000 }); await p.waitForTimeout(k === "highlife" ? 5000 : 3000);
  const shoot = async n => { const f = path.join(OUT, n + ".png"); await p.locator(".hz8-pp").screenshot({ path: f }); execFileSync("cwebp", ["-quiet", "-q", "82", f, "-o", f.replace(/png$/, "webp")]); fs.unlinkSync(f); };
  await shoot(`${k}-${TAG}-${W}`);
  const three = p.locator('.hz8-pc[data-qty="3"]:not([aria-disabled="true"])');
  if (await three.count()) { await three.click(); await p.waitForTimeout(800); await shoot(`${k}-${TAG}-3pack-${W}`); }
  console.log("ok", k, W); await ctx.close();
}
await b.close();
