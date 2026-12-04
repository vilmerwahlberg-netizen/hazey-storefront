// node measure.mjs <before|after> [W,..] -> measure-<which>.json. Mått + färgpunkter i kapitlet.
import { launch, ctxFor, openHome, sleep } from "../../home-bestsellers-row-2026-12/lib.mjs"; import fs from "node:fs"; import path from "node:path"; import { PNG } from "pngjs";
const DIR = path.dirname(new URL(import.meta.url).pathname); const [which = "after", ws = "393,1440,1920"] = process.argv.slice(2);
const HIDE = () => { for (const el of document.querySelectorAll("body *")) { const cs = getComputedStyle(el); if (cs.position === "fixed" && /Vi använder cookies|första ordern/.test(el.textContent || "") && el.textContent.length < 600) el.style.setProperty("display", "none", "important"); } document.querySelectorAll(".hz8-nl-sticky").forEach(e => e.style.setProperty("display", "none", "important")); };
const b = await launch(); const out = {};
for (const w of ws.split(",").map(Number)) { const h = w < 768 ? 852 : w > 1600 ? 1080 : 900;
  const ctx = await ctxFor(b, w, h, which); const p = await openHome(ctx); await p.evaluate(HIDE);
  for (const s of [".hz8-faq", ".hz8-gd", ".hz8-nl", ".hz8-footer"]) { await p.evaluate(s => document.querySelector(s)?.scrollIntoView({ block: "center" }), s); await sleep(1000); }
  await p.waitForFunction(() => !document.querySelector(".hz8-gd [data-hz8-loading]"), null, { timeout: 20000 }).catch(() => {});
  await p.evaluate(() => Promise.all([...document.querySelectorAll(".hz8-gd img")].map(i => { i.loading = "eager"; return i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }); }))); await sleep(1500); await p.evaluate(HIDE);
  await p.evaluate(() => document.querySelector("#store-header")?.style.setProperty("visibility", "hidden", "important"));
  const m = await p.evaluate(() => { const B = e => { if (typeof e === "string") e = document.querySelector(e); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.top + scrollY), w: Math.round(r.width), h: Math.round(r.height), b: Math.round(r.bottom + scrollY) }; };
    const vis = e => e && e.getBoundingClientRect().width > 0;
    const head = [...document.querySelectorAll(".hz8-home .hz8-faq__kicker, .hz8-home .hz8-faq__title")].filter(vis).map(B).sort((a, b) => a.y - b.y)[0];
    const list = B(".hz8-home .hz8-faq__list"), more = [...document.querySelectorAll(".hz8-home .hz8-faq__more a")].filter(vis).map(B).sort((a, b) => b.b - a.b)[0];
    const gdHead = [...document.querySelectorAll(".hz8-gd__kicker, .hz8-gd__title")].filter(vis).map(B).sort((a, b) => a.y - b.y)[0];
    const cards = [...document.querySelectorAll(".hz8-gd-card")].map(c => ({ box: B(c), img: B(c.querySelector(".hz8-gd-card__media") || c.querySelector("img")), body: B(c.querySelector(".hz8-gd-card__body")) }));
    const nl = B(".hz8-nl__card") || B(".hz8-nl"), foot = B(".hz8-footer"), intro = B(".hz8-gd__intro");
    return { head, list, more, gdHead, intro, cards, nl, foot, rows: [...document.querySelectorAll(".hz8-home .hz8-faq summary")].map(s => Math.round(s.getBoundingClientRect().height)) }; });
  const y0 = m.head.y - 40, y1 = m.foot.y + 40;
  const png = PNG.sync.read(await p.screenshot({ fullPage: true, clip: { x: 0, y: y0, width: w, height: y1 - y0 } }));
  const sc = png.width / w; const at = (x, y) => { const i = ((Math.round((y - y0) * sc)) * png.width + Math.round(x * sc)) << 2; return [png.data[i], png.data[i + 1], png.data[i + 2]]; };
  const c0 = m.cards[0];
  const pts = { faqBg: [6, m.head.y + 30], light: [Math.round(w * .6), Math.round((m.list.b + c0.box.y) / 2)], guidesBg: [6, c0.box.y + Math.round(c0.box.h * .7)], card: [c0.body.x + 8, c0.body.y + 6], nl: [m.nl.x + 10, m.nl.y + Math.round(m.nl.h / 2)], aboveFooter: [6, m.foot.y - 4] };
  const colors = Object.fromEntries(Object.entries(pts).map(([k, [x, y]]) => [k, "#" + at(x, y).map(v => v.toString(16).padStart(2, "0")).join("")]));
  const fEnd = Math.max(m.list.b, m.more ? m.more.b : 0); out[w] = { faqHeight: fEnd - m.head.y, faqToGuides: m.gdHead.y - fEnd, guidesHeadToCards: c0.box.y - m.gdHead.y,
    card: c0.box.w + "x" + c0.box.h, cardImg: c0.img.w + "x" + c0.img.h, imgShare: +(c0.img.w * c0.img.h / (c0.box.w * c0.box.h)).toFixed(2), cardGap: m.cards[1] ? m.cards[1].box.x - (c0.box.x + c0.box.w) : null,
    cardsToNl: m.nl.y - Math.max(...m.cards.map(c => c.box.b)), nlHeight: m.nl.h, nlToFooter: m.foot.y - m.nl.b, chapter: m.foot.y - m.head.y, introTopVsCards: m.intro.y - c0.box.y, rows: m.rows, colors };
  fs.writeFileSync(path.join(DIR, `shots/m-${which}-${w}.png`), PNG.sync.write(png)); await ctx.close(); console.log(w, JSON.stringify(out[w])); }
const f = path.join(DIR, `measure-${which}.json`); const prev = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f)) : {}; fs.writeFileSync(f, JSON.stringify({ ...prev, ...out }, null, 1)); await b.close();
