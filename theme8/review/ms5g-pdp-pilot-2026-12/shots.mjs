// MS 5 g PDP-pilot: helsidesbilder av 2 ml-referensen och 5 g-piloten.
// Kör: WHICH=external|after TAG=fore|kandidat [VPS=393,768,1440,1920] [ONLY=ms5|ms2] node shots.mjs
// external = riktiga Theme 8-previewn (dev), after = lokal build i worktree.
// Ingen korg, inget köp.
import fs from "node:fs"; import path from "node:path";
import { chromium, ctxFor, open, ready, DIR } from "./lib/harness.mjs";
const WHICH = process.env.WHICH || "external", TAG = process.env.TAG || WHICH;
const VPS = (process.env.VPS || "393,768,1440,1920").split(",").map(Number);
const PAGES = { ms2: "/sv/products/vape-magic-sauce-magic-farmers-2ml", ms5: "/sv/products/magic-sauce-50-5g" };
const MOBILE_UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1";
fs.mkdirSync(path.join(DIR, "shots", TAG), { recursive: true });
const b = await chromium.launch(); const out = {};
const jobs = [];
for (const [k, route] of Object.entries(PAGES)) {
  if (process.env.ONLY && process.env.ONLY !== k) continue;
  for (const vp of VPS) jobs.push([k, route, vp]);
}
await Promise.all([0, 1, 2].map(async lane => {
  for (let i = lane; i < jobs.length; i += 3) {
    const [k, route, vp] = jobs[i]; const m = vp < 768;
    const ctx = await ctxFor(m ? { newContext: o => b.newContext({ ...o, userAgent: MOBILE_UA }) } : b, vp, m ? 852 : vp >= 1920 ? 1080 : vp < 1000 ? 1024 : 900, { which: WHICH });
    const p = await open(ctx, route); await ready(p, 3500);
    try { await p.getByRole("button", { name: "Godkänn alla" }).click({ timeout: 1500 }); } catch { }
    // Scrolla igenom så att lata bilder och karusellen laddas, sedan upp igen.
    await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); } scrollTo(0, 0); });
    await p.waitForTimeout(1800);
    const info = await p.evaluate(() => ({
      authored: document.documentElement.classList.contains("hz8-pdp-authored"),
      sections: [...document.querySelectorAll("#store-main section[id], #store-main [id=omdomen], .related-categories, .hz8-pdp-help")].filter(e => e.offsetParent).map(e => (e.id || e.className.split(" ")[0]) + ":" + Math.round(e.getBoundingClientRect().height)),
      h2: [...document.querySelectorAll("#store-main h2")].filter(e => e.offsetParent).map(e => e.textContent.trim().replace(/\s+/g, " ")).slice(0, 30),
      h1: [...document.querySelectorAll("h1")].map(e => e.textContent.trim()),
      overflow: document.documentElement.scrollWidth - innerWidth,
      height: document.body.scrollHeight
    }));
    out[k + "-" + vp] = info;
    await p.screenshot({ path: path.join(DIR, "shots", TAG, `${k}-${vp}-top.png`) });
    // Helsida: höjden sätts först och får lägga sig (Playwrights fullPage
    // ger annars mellanlägen i svepbara rader).
    const vh = p.viewportSize().height, H = await p.evaluate(() => document.documentElement.scrollHeight);
    await p.setViewportSize({ width: vp, height: H }); await p.waitForTimeout(1200);
    await p.screenshot({ path: path.join(DIR, "shots", TAG, `${k}-${vp}.png`) });
    await p.setViewportSize({ width: vp, height: vh });
    console.log(k, vp, JSON.stringify(info).slice(0, 700));
    await ctx.close();
  }
}));
fs.writeFileSync(path.join(DIR, "shots", TAG, "info.json"), JSON.stringify(out, null, 1));
await b.close();
