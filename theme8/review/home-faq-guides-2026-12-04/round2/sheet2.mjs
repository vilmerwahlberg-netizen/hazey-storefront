// node sheet.mjs -> compare/*.png  (referens -> före -> efter, samma skala per ark)
import { chromium } from "playwright"; import fs from "node:fs"; import path from "node:path";
const DIR = path.dirname(new URL(import.meta.url).pathname); const REF = "/Users/wahlberg/HZY/design/homepage-bc-direction-2026-11-12/";
const d = f => "data:image/png;base64," + fs.readFileSync(f.startsWith("/") ? f : path.join(DIR, f)).toString("base64");
const css = `body{margin:0;background:#262420;color:#eee;font:14px/1.3 -apple-system,Arial,sans-serif;padding:18px}h1{font-size:19px;margin:0 0 14px}h1 small{font-weight:400;color:#bbb}
.wrap{display:flex;gap:22px;align-items:flex-start;margin-bottom:22px}.col{display:flex;flex-direction:column;gap:8px}b{align-self:flex-start;padding:4px 9px;border-radius:4px;background:#5d5245;font-size:12px}b.r{background:#c8641e}b.n{background:#4c6b2d}
img{display:block}.crop{overflow:hidden;position:relative}.crop img{position:absolute;left:0}`;
// crop(src, displayWidth, sourceWidth, y0, y1): visar källans y0..y1 (källpixlar) i displayWidth bredd
const crop = (src, dw, sw, y0, y1) => { const k = dw / sw; return `<div class="crop" style="width:${dw}px;height:${Math.round((y1 - y0) * k)}px"><img src="${d(src)}" style="width:${dw}px;top:${-Math.round(y0 * k)}px"></div>`; };
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1400, height: 800 } });
async function sheet(html, file, width) { await p.setViewportSize({ width, height: 800 }); await p.setContent(`<style>${css}</style>${html}`); await p.waitForTimeout(500); await p.screenshot({ path: path.join(DIR, "compare", file), fullPage: true }); }
const S = "shots/";
// 393: referensens FAQ + guider (källa 393 bred, y 545..1045)
await sheet(`<h1>Runda 2 · FAQ → Guider → nyhetsbrev → footer · mobil 393×852 <small>– referens (mobile-lower-393) → före → efter, samma skala (1 CSS-px = 1 px)</small></h1><div class="wrap">
<div class="col"><b class="r">REFERENS</b>${crop(REF + "mobile-lower-393.png", 393, 393, 380, 1179)}</div>
<div class="col"><b>FÖRE</b><img src="${d(S + "before-393-chapter.png")}" width="393"></div>
<div class="col"><b class="n">EFTER</b><img src="${d(S + "after-393-chapter.png")}" width="393"></div></div>`, "compare-393.png", 1300);
// 1440: referensen (724 bred) uppskalad ×1,99 till 1440
await sheet(`<h1>Runda 2 · FAQ → Guider → nyhetsbrev → footer · desktop 1440×900 <small>– referens (home-desktop-concept, uppskalad ×1,99) → före → efter</small></h1>
<div class="col"><b class="r">REFERENS</b>${crop(REF + "home-desktop-concept.png", 1440, 724, 1470, 2120)}</div><br>
<div class="col"><b>FÖRE (1440)</b><img src="${d(S + "before-1440-chapter.png")}" width="1440"></div><br>
<div class="col"><b class="n">EFTER (1440)</b><img src="${d(S + "after-1440-chapter.png")}" width="1440"></div>`, "compare-1440.png", 1480);
await sheet(`<h1>Runda 2 · FAQ → Guider → nyhetsbrev → footer · desktop 1920×1080 <small>– referens (×2,65) → före → efter, halv skala</small></h1><div class="wrap">
<div class="col"><b class="r">REFERENS</b>${crop(REF + "home-desktop-concept.png", 960, 724, 1470, 2120)}</div></div><div class="wrap">
<div class="col"><b>FÖRE (1920, halv skala)</b><img src="${d(S + "before-1920-chapter.png")}" width="960"></div>
<div class="col"><b class="n">EFTER (1920, halv skala)</b><img src="${d(S + "after-1920-chapter.png")}" width="960"></div></div>`, "compare-1920.png", 1990);
await sheet(`<h1>Mobilens ytterlägen <small>– 320×700 och 430×932, före → efter, samma skala</small></h1><div class="wrap">
<div class="col"><b>FÖRE 320</b><img src="${d(S + "before-320-chapter.png")}" width="320"></div>
<div class="col"><b class="n">EFTER 320</b><img src="${d(S + "after-320-chapter.png")}" width="320"></div>
<div class="col"><b>FÖRE 430</b><img src="${d(S + "before-430-chapter.png")}" width="430"></div>
<div class="col"><b class="n">EFTER 430</b><img src="${d(S + "after-430-chapter.png")}" width="430"></div></div>`, "compare-320-430.png", 1640);
// Närutsnitt: nyhetsbrevets kant mot footern (220 px över, 120 px under footerns överkant)
await sheet(`<h1>Närutsnitt · nyhetsbrev → footer <small>– referens → före → efter. Efter: ren sand (#efe2cd) till sista pixeln, sedan solid oliv (#323d25), ingen toning</small></h1>
<div class="wrap"><div class="col"><b class="r">REFERENS mobil</b>${crop(REF + "mobile-lower-393.png", 393, 393, 940, 1100)}</div>
<div class="col"><b>FÖRE 393</b><img src="${d(S + "before-393-edge.png")}" width="393"></div><div class="col"><b class="n">EFTER 393</b><img src="${d(S + "after-393-edge.png")}" width="393"></div></div>
<div class="col"><b class="r">REFERENS desktop (×1,99)</b>${crop(REF + "home-desktop-concept.png", 1440, 724, 1945, 2075)}</div><br>
<div class="col"><b>FÖRE 1440</b><img src="${d(S + "before-1440-edge.png")}" width="1440"></div><br>
<div class="col"><b class="n">EFTER 1440</b><img src="${d(S + "after-1440-edge.png")}" width="1440"></div>`, "edge-newsletter-footer.png", 1480);
await b.close(); console.log(fs.readdirSync(path.join(DIR, "compare")));
