import { chromium } from "playwright"; import fs from "node:fs"; import path from "node:path";
const DIR = path.dirname(new URL(import.meta.url).pathname); const REF = "/Users/wahlberg/HZY/design/homepage-bc-direction-2026-11-12/";
const d = f => "data:image/png;base64," + fs.readFileSync(f.startsWith("/") ? f : path.join(DIR, f)).toString("base64");
const css = `body{margin:0;background:#262420;color:#eee;font:14px/1.3 -apple-system,Arial,sans-serif;padding:18px}h1{font-size:19px;margin:0 0 14px}h1 small{font-weight:400;color:#bbb}
.wrap{display:flex;gap:22px;align-items:flex-start;margin-bottom:22px}.col{display:flex;flex-direction:column;gap:8px}b{align-self:flex-start;padding:4px 9px;border-radius:4px;background:#5d5245;font-size:12px}b.r{background:#c8641e}b.n{background:#4c6b2d}
img{display:block}.crop{overflow:hidden;position:relative}.crop img{position:absolute;left:0}`;
const crop = (src, dw, sw, y0, y1, x0 = 0, xw = sw) => { const k = dw / xw; return `<div class="crop" style="width:${dw}px;height:${Math.round((y1 - y0) * k)}px"><img src="${d(src)}" style="width:${Math.round(sw * k)}px;top:${-Math.round(y0 * k)}px;left:${-Math.round(x0 * k)}px"></div>`; };
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1400, height: 800 } });
async function sheet(html, file, width) { await p.setViewportSize({ width, height: 800 }); await p.setContent(`<style>${css}</style>${html}`); await p.waitForTimeout(500); await p.screenshot({ path: path.join(DIR, "compare", file), fullPage: true }); }
const S = "shots/", M = "/Users/wahlberg/HZY/hemsidor/hazey-storefront-home-bestsellers/theme8/review/home-faq-guides-2026-12-04/round2/shots/";
await sheet(`<h1>Runda 3 · mobil 393×852 <small>– referens → runda 2 → runda 3, samma skala (1 CSS-px = 1 px), vykortet → footerns första rad</small></h1><div class="wrap">
<div class="col"><b class="r">REFERENS</b>${crop(REF + "mobile-lower-393.png", 393, 393, 380, 1179)}</div>
<div class="col"><b>RUNDA 2</b><img src="${d(S + "r2-393-chapter.png")}" width="393"></div>
<div class="col"><b class="n">RUNDA 3</b><img src="${d(S + "r3-393-chapter.png")}" width="393"></div></div>`, "compare-393.png", 1300);
await sheet(`<h1>Runda 3 · desktop 1440×900 <small>– referens (home-desktop-concept ×1,99) → runda 2 → runda 3</small></h1>
<div class="col"><b class="r">REFERENS</b>${crop(REF + "home-desktop-concept.png", 1440, 724, 1470, 2120)}</div><br>
<div class="col"><b>RUNDA 2</b><img src="${d(S + "r2-1440-chapter.png")}" width="1440"></div><br>
<div class="col"><b class="n">RUNDA 3</b><img src="${d(S + "r3-1440-chapter.png")}" width="1440"></div>`, "compare-1440.png", 1480);
await sheet(`<h1>Runda 3 · desktop 1920×1080 <small>– referens (×2,65) → runda 2 → runda 3, halv skala</small></h1><div class="wrap">
<div class="col"><b class="r">REFERENS</b>${crop(REF + "home-desktop-concept.png", 960, 724, 1470, 2120)}</div></div><div class="wrap">
<div class="col"><b>RUNDA 2 (halv skala)</b><img src="${d(S + "r2-1920-chapter.png")}" width="960"></div>
<div class="col"><b class="n">RUNDA 3 (halv skala)</b><img src="${d(S + "r3-1920-chapter.png")}" width="960"></div></div>`, "compare-1920.png", 1990);
await sheet(`<h1>Mobilens ytterlägen <small>– 320×700 och 430×932, runda 2 → runda 3, samma skala</small></h1><div class="wrap">
<div class="col"><b>R2 320</b><img src="${d(S + "r2-320-chapter.png")}" width="320"></div><div class="col"><b class="n">R3 320</b><img src="${d(S + "r3-320-chapter.png")}" width="320"></div>
<div class="col"><b>R2 430</b><img src="${d(S + "r2-430-chapter.png")}" width="430"></div><div class="col"><b class="n">R3 430</b><img src="${d(S + "r3-430-chapter.png")}" width="430"></div></div>`, "compare-320-430.png", 1640);
await sheet(`<h1>Närbild · guidekorten <small>– referens → runda 2 → runda 3 (mobil 393 i 2×, desktop 1440 i 1×)</small></h1>
<div class="wrap"><div class="col"><b class="r">REFERENS mobil</b>${crop(REF + "mobile-lower-393.png", 786, 393, 738, 935)}</div></div>
<div class="wrap"><div class="col"><b>R2 393</b><img src="${d(S + "close-r2-393-cards.png")}" width="786"></div><div class="col"><b class="n">R3 393</b><img src="${d(S + "close-r3-393-cards.png")}" width="786"></div></div>
<div class="col"><b class="r">REFERENS desktop (×1,99)</b>${crop(REF + "home-desktop-concept.png", 1440, 724, 1765, 1955)}</div><br>
<div class="col"><b>R2 1440</b><img src="${d(S + "close-r2-1440-cards.png")}" width="1440"></div><br><div class="col"><b class="n">R3 1440</b><img src="${d(S + "close-r3-1440-cards.png")}" width="1440"></div>`, "closeup-guide-cards.png", 1640);
await sheet(`<h1>Närbild · nyhetsbrevet mot footern <small>– referens → runda 2 → runda 3 (mobil 393 i 2×, desktop 1440 i 1×)</small></h1>
<div class="wrap"><div class="col"><b class="r">REFERENS mobil</b>${crop(REF + "mobile-lower-393.png", 786, 393, 945, 1090)}</div><div class="col"><b>R2 393</b><img src="${d(S + "close-r2-393-nl.png")}" width="786"></div></div>
<div class="wrap"><div class="col"><b class="n">R3 393</b><img src="${d(S + "close-r3-393-nl.png")}" width="786"></div></div>
<div class="col"><b class="r">REFERENS desktop (×1,99)</b>${crop(REF + "home-desktop-concept.png", 1440, 724, 1950, 2060)}</div><br>
<div class="col"><b>R2 1440</b><img src="${d(S + "close-r2-1440-nl.png")}" width="1440"></div><br><div class="col"><b class="n">R3 1440</b><img src="${d(S + "close-r3-1440-nl.png")}" width="1440"></div>`, "closeup-newsletter.png", 1640);
await b.close(); console.log(fs.readdirSync(path.join(DIR, "compare")));
