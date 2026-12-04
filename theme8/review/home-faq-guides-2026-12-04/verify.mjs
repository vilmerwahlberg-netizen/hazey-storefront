// node verify.mjs -> verify.json. Funktion, tangentbord, länkar, kontrast, reduced motion, sidled,
// och att sektionerna ovanför samt nyhetsbrev/footer är oförändrade (före vs efter, samma körning).
import { launch, ctxFor, openHome, sleep } from "../home-bestsellers-row-2026-12/lib.mjs"; import fs from "node:fs"; import path from "node:path";
import { PNG } from "pngjs"; import pixelmatch from "pixelmatch";
const DIR = path.dirname(new URL(import.meta.url).pathname);
process.env.BEFORE_DIR = process.env.BEFORE_DIR || path.join(DIR, "before");
const HIDE = () => { for (const el of document.querySelectorAll("body *")) { const cs = getComputedStyle(el); if (cs.position === "fixed" && /Vi använder cookies/.test(el.textContent || "") && el.textContent.length < 600) el.style.setProperty("display", "none", "important"); } };
const lum = ([r, g, b]) => { const f = c => { c /= 255; return c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return +((x + .05) / (y + .05)).toFixed(2); };
const b = await launch(); const out = { widths: {} };

async function settle(p) {
  await p.evaluate(HIDE);
  for (const sel of [".hz8-rv", ".hz8-faq", ".hz8-gd", ".hz8-nl", ".hz8-footer"]) { await p.evaluate(s => document.querySelector(s)?.scrollIntoView({ block: "center" }), sel); await sleep(900); }
  await p.waitForFunction(() => !document.querySelector(".hz8-gd [data-hz8-loading]"), null, { timeout: 20000 }).catch(() => {});
  await sleep(1500); await p.evaluate(HIDE);
}
// Sektioner ovanför FAQ + nyhetsbrev + footer: text/struktur och (ovanför) pixlar.
async function snapshot(which, w, h) {
  const ctx = await ctxFor(b, w, h, which); const p = await openHome(ctx); await settle(p);
  const info = await p.evaluate(() => {
    const home = document.querySelector(".hz8-home"); const kids = [...home.children]; const fi = kids.findIndex(k => k.classList.contains("hz8-faq"));
    const above = kids.slice(0, fi).map(k => ({ cls: k.className.toString().slice(0, 60), h: Math.round(k.getBoundingClientRect().height), text: k.textContent.replace(/\s+/g, " ").trim().length }));
    const strip = s => { const e = document.querySelector(s); return e ? e.outerHTML.replace(/\s+/g, " ").length + ":" + e.textContent.replace(/\s+/g, " ").trim().slice(0, 400) : null; };
    const faq = document.querySelector(".hz8-home .hz8-faq"); return { above, faqY: Math.round(faq.getBoundingClientRect().top + scrollY), nl: strip(".hz8-nl"), footer: strip(".hz8-footer"), sticky: strip(".hz8-nl-sticky") };
  });
  await p.evaluate(() => { window.scrollTo(0, 0); document.querySelector("#store-header")?.style.setProperty("visibility", "hidden", "important"); }); await sleep(800);
  const png = await p.screenshot({ fullPage: true, clip: { x: 0, y: 0, width: w, height: info.faqY - 80 }, animations: "disabled" });
  await ctx.close(); return { info, png };
}

for (const [w, h] of [[393, 852], [1440, 900], [320, 700], [430, 932], [1920, 1080]]) {
  const R = {}; out.widths[w] = R; const full = w === 393 || w === 1440;
  const ctx = await ctxFor(b, w, h, "after"); const p = await openHome(ctx); const cons = []; p.on("console", m => { if (m.type() === "error") cons.push(m.text().slice(0, 160)); });
  await settle(p);
  R.overflow = await p.evaluate(() => ({ docW: document.documentElement.scrollWidth, vw: innerWidth, wide: [...document.querySelectorAll(".hz8-faq *, .hz8-gd *")].filter(e => e.getBoundingClientRect().right > innerWidth + 1).map(e => e.className.toString().slice(0, 40)).slice(0, 5) }));
  R.feature = await p.evaluate(() => { const f = document.querySelector(".hz8-gd-feature"); if (!f) return null; const img = f.querySelector("img"); const r = img.getBoundingClientRect();
    const t = f.querySelector(".hz8-gd-feature__title a"); const mid = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2 - (r.y + r.height / 2 > innerHeight ? 0 : 0));
    return { title: t.textContent, href: t.getAttribute("href"), img: { natural: img.naturalWidth + "x" + img.naturalHeight, box: Math.round(r.width) + "x" + Math.round(r.height), fit: getComputedStyle(img).objectFit }, links: f.querySelectorAll("a").length, text: f.querySelector(".hz8-gd-feature__text")?.textContent, meta: f.querySelector(".hz8-gd-feature__meta")?.textContent }; });
  if (R.feature) { await p.evaluate(() => document.querySelector(".hz8-gd-feature img").scrollIntoView({ block: "center" })); await sleep(400);
    R.feature.imageClickTarget = await p.evaluate(() => { const r = document.querySelector(".hz8-gd-feature img").getBoundingClientRect(); const el = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); const a = el && el.closest("a"); return a ? a.getAttribute("href") : null; }); }
  R.duplicates = await p.evaluate(() => ["Skickar ni diskret?", "Hur betalar jag?", "Är Nano 11 lagligt?"].map(q => ({ q, visible: [...document.querySelectorAll("summary, h3, a, p, span, li")].filter(e => e.children.length === 0 || e.tagName === "SUMMARY").filter(e => e.textContent.trim() === q && e.getClientRects().length && getComputedStyle(e).visibility !== "hidden").length })));
  R.schema = await p.evaluate(() => [...document.querySelectorAll('script[type="application/ld+json"]')].map(s => { try { const j = JSON.parse(s.textContent); return [].concat(j["@graph"] || j).map(x => x["@type"]).join(","); } catch (e) { return "?"; } }));
  if (full) {
    // FAQ öppna/stäng med klick
    R.faqClick = await p.evaluate(async () => { const res = []; for (const d of document.querySelectorAll(".hz8-home .hz8-faq details")) { const s = d.querySelector("summary"); s.click(); await new Promise(r => setTimeout(r, 250)); const a = d.querySelector(".hz8-faq__a"); const open = d.open && a.getBoundingClientRect().height > 10; s.click(); await new Promise(r => setTimeout(r, 250)); res.push(open && !d.open); } return res; });
    // Tangentbord: från sista länken före FAQ, tabba genom kapitlet
    await p.evaluate(() => { const links = [...document.querySelectorAll(".hz8-rv a, .hz8-fbc a")]; const l = links[links.length - 1]; l.focus(); });
    const seq = [];
    for (let i = 0; i < 14; i++) { await p.keyboard.press("Tab"); await sleep(120);
      const f = await p.evaluate(() => { const a = document.activeElement; if (!a || a === document.body) return null; const cs = getComputedStyle(a); const r = a.getBoundingClientRect(); const art = a.closest(".hz8-gd-feature"); const acs = art ? getComputedStyle(art) : null;
        return { tag: a.tagName, text: (a.textContent || a.getAttribute("placeholder") || "").trim().replace(/\s+/g, " ").slice(0, 40), sec: a.closest(".hz8-faq") ? "faq" : a.closest(".hz8-gd") ? "gd" : a.closest(".hz8-nl") ? "nl" : a.closest(".hz8-footer") ? "footer" : "other",
          ring: (cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0) || (acs && acs.outlineStyle !== "none" && parseFloat(acs.outlineWidth) > 0), inView: r.top >= 0 && r.bottom <= innerHeight }; });
      if (f) seq.push(f); if (f && (f.sec === "nl" || f.sec === "footer")) break; }
    R.tab = seq;
    // Enter/space på första frågan
    await p.evaluate(() => document.querySelector(".hz8-home .hz8-faq summary").focus());
    await p.keyboard.press("Enter"); await sleep(250); const e1 = await p.evaluate(() => document.querySelector(".hz8-home .hz8-faq details").open);
    await p.keyboard.press("Space"); await sleep(250); const e2 = await p.evaluate(() => document.querySelector(".hz8-home .hz8-faq details").open);
    R.faqKeys = { enterOpens: e1, spaceCloses: !e2 };
    // Länkar: status
    const hrefs = await p.evaluate(() => [...new Set([...document.querySelectorAll(".hz8-faq a, .hz8-gd a")].map(a => a.getAttribute("href")))]);
    R.links = [];
    for (const href of hrefs) { if (/^mailto:/.test(href)) { R.links.push({ href, status: "mailto" }); continue; }
      const u = new URL(href, "https://hazeyse.nyehandel.se"); u.searchParams.delete("preview");
      const r = await ctx.request.get(u.href, { maxRedirects: 0 }).catch(e => null); const t = r ? await r.text() : "";
      R.links.push({ href, status: r ? r.status() : "fel", notFoundText: /hittades inte/i.test(t.slice(0, 200000)) && r && r.status() !== 200 }); }
    // Kontrast: texten mot faktisk bakgrund (texten görs transparent, ytan under mäts)
    const els = await p.evaluate(() => { const sel = [".hz8-faq__kicker", ".hz8-faq__title", ".hz8-home .hz8-faq summary", ".hz8-faq__all", ".hz8-faq__text", ".hz8-faq__text a", ".hz8-gd__kicker", ".hz8-gd__title", ".hz8-gd__lead", "a.hz8-gd__all", ".hz8-gd-feature__meta", ".hz8-gd-feature__title a", ".hz8-gd-feature__text", ".hz8-gd-feature__cta"];
      return sel.map(s => { const all = [...document.querySelectorAll(s)]; return { s, n: all.length }; }); });
    R.contrast = [];
    for (const { s, n } of els) for (let k = 0; k < Math.min(n, s.includes("summary") ? 5 : 1); k++) {
      const loc = p.locator(s).nth(k); await loc.scrollIntoViewIfNeeded(); await sleep(150);
      const color = await loc.evaluate(e => { const m = getComputedStyle(e).color.match(/[\d.]+/g).map(Number); e.dataset.c = e.style.cssText; e.style.setProperty("color", "transparent", "important"); e.style.setProperty("text-decoration-color", "transparent", "important"); e.querySelectorAll("svg").forEach(x => x.style.visibility = "hidden"); return m; });
      const shot = PNG.sync.read(await loc.screenshot()); await loc.evaluate(e => { e.style.cssText = e.dataset.c; e.querySelectorAll("svg").forEach(x => x.style.visibility = ""); });
      let worst = 99, sum = [0, 0, 0], cnt = 0; for (let i = 0; i < shot.data.length; i += 16) { const px = [shot.data[i], shot.data[i + 1], shot.data[i + 2]]; const c = ratio(color, px); if (c < worst) worst = c; sum[0] += px[0]; sum[1] += px[1]; sum[2] += px[2]; cnt++; }
      const mean = sum.map(v => Math.round(v / cnt)); R.contrast.push({ s: s + (n > 1 ? "#" + k : ""), mean: ratio(color, mean), worst }); }
    R.consoleErrors = cons; R.pageErrors = p.errors;
    await ctx.close();
    // Reduced motion
    const rctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce", isMobile: w < 768, hasTouch: w < 768, deviceScaleFactor: 1 });
    await rctx.close();
    const rc = await ctxFor(b, w, h, "after"); const rp = await rc.newPage(); await rp.emulateMedia({ reducedMotion: "reduce" });
    rp.errors = []; rp.on("pageerror", e => rp.errors.push(String(e)));
    for (let t = 0; ; t++) { try { await rp.goto("https://hazeyse.nyehandel.se/?preview=v9kzdmqz4w60l5n", { waitUntil: "domcontentloaded", timeout: 90000 }); break; } catch (e) { if (t > 2) throw e; await sleep(5000); } } await rp.waitForSelector(".hz8-gd", { timeout: 60000 }); await settle(rp);
    R.reducedMotion = await rp.evaluate(async () => { const s = document.querySelector(".hz8-home .hz8-faq summary"); const tr = [getComputedStyle(s).transitionDuration, getComputedStyle(document.querySelector(".hz8-gd svg")).transitionDuration, getComputedStyle(document.querySelector(".hz8-faq__all svg")).transitionDuration];
      s.click(); await new Promise(r => setTimeout(r, 200)); const open = s.parentNode.open; s.click(); return { transitions: tr, toggles: open, feature: !!document.querySelector(".hz8-gd-feature") }; });
    R.reducedMotion.errors = rp.errors; await rc.close();
    // Oförändrat ovanför / nyhetsbrev / footer: före vs efter
    const A = await snapshot("before", w, h), B = await snapshot("after", w, h);
    const pa = PNG.sync.read(A.png), pb = PNG.sync.read(B.png); const W = Math.min(pa.width, pb.width), H = Math.min(pa.height, pb.height);
    const crop = (img) => { const o = new PNG({ width: W, height: H }); PNG.bitblt(img, o, 0, 0, W, H, 0, 0); return o; };
    const diff = new PNG({ width: W, height: H }); const npx = pixelmatch(crop(pa).data, crop(pb).data, diff.data, W, H, { threshold: .12 });
    fs.writeFileSync(path.join(DIR, `shots/regress-above-${w}-diff.png`), PNG.sync.write(diff));
    R.unchanged = { aboveSections: JSON.stringify(A.info.above) === JSON.stringify(B.info.above), aboveHeights: [A.png.length, B.png.length, pa.height, pb.height], abovePixelsDiff: npx, abovePixelsTotal: W * H, newsletter: A.info.nl === B.info.nl, footer: A.info.footer === B.info.footer, sticky: A.info.sticky === B.info.sticky, aboveDetail: JSON.stringify(A.info.above) === JSON.stringify(B.info.above) ? undefined : { before: A.info.above, after: B.info.above } };
  } else { R.consoleErrors = cons; R.pageErrors = p.errors; await ctx.close(); }
  console.log(w, JSON.stringify({ overflow: R.overflow, feature: R.feature && R.feature.title, unchanged: R.unchanged }));
}
fs.writeFileSync(path.join(DIR, "verify.json"), JSON.stringify(out, null, 1)); await b.close();
