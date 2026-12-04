// node verify2.mjs -> verify2.json (runda 2). Mått, funktion, tangentbord, länkar, nyhetsbrevets tillstånd,
// svep, kontrast, reduced motion, sidled och att sektionerna ovanför + footerns innehåll är oförändrade.
import { launch, ctxFor, openHome, sleep } from "../../home-bestsellers-row-2026-12/lib.mjs"; import fs from "node:fs"; import path from "node:path";
import { PNG } from "pngjs"; import pixelmatch from "pixelmatch";
const DIR = path.dirname(new URL(import.meta.url).pathname);
const HIDE = () => { for (const el of document.querySelectorAll("body *")) { const cs = getComputedStyle(el); if (cs.position === "fixed" && /Vi använder cookies/.test(el.textContent || "") && el.textContent.length < 600) el.style.setProperty("display", "none", "important"); } };
const lum = ([r, g, b]) => { const f = c => { c /= 255; return c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return +((x + .05) / (y + .05)).toFixed(2); };
const b = await launch(); const out = {};
async function settle(p) {
  await p.evaluate(HIDE);
  for (const sel of [".hz8-rv", ".hz8-faq", ".hz8-gd", ".hz8-nl", ".hz8-footer"]) { await p.evaluate(s => document.querySelector(s)?.scrollIntoView({ block: "center" }), sel); await sleep(900); }
  await p.waitForFunction(() => !document.querySelector(".hz8-gd [data-hz8-loading]"), null, { timeout: 20000 }).catch(() => {});
  await p.evaluate(() => Promise.race([new Promise(r => setTimeout(r, 8000)), Promise.all([...document.querySelectorAll(".hz8-gd img")].map(i => { i.loading = "eager"; return i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }); }))]));
  await sleep(1200); await p.evaluate(HIDE);
}
async function snapshot(which, w, h) {
  const ctx = await ctxFor(b, w, h, which); const p = await openHome(ctx); await settle(p);
  const info = await p.evaluate(() => {
    const home = document.querySelector(".hz8-home"); const kids = [...home.children]; const fi = kids.findIndex(k => k.classList.contains("hz8-faq"));
    const above = kids.slice(0, fi).map(k => ({ cls: k.className.toString().slice(0, 60), h: Math.round(k.getBoundingClientRect().height), text: k.textContent.replace(/\s+/g, " ").trim().length }));
    const f = document.querySelector(".hz8-footer"); const faq = document.querySelector(".hz8-home .hz8-faq");
    return { above, faqY: Math.round(faq.getBoundingClientRect().top + scrollY), footer: f.outerHTML.replace(/\s+/g, " ") };
  });
  await p.evaluate(() => { window.scrollTo(0, 0); document.querySelector("#store-header")?.style.setProperty("visibility", "hidden", "important"); }); await sleep(800);
  const png = await p.screenshot({ fullPage: true, clip: { x: 0, y: 0, width: w, height: info.faqY - 80 }, animations: "disabled" });
  await ctx.close(); return { info, png };
}

for (const [w, h] of [[393, 852], [1440, 900], [1920, 1080], [320, 700], [430, 932]]) {
  const R = {}; out[w] = R; const full = w === 393 || w === 1440;
  const ctx = await ctxFor(b, w, h, "after"); const p = await openHome(ctx); const cons = []; p.on("console", m => { if (m.type() === "error") cons.push(m.text().slice(0, 160)); });
  const emailReqs = []; p.on("request", r => { if (/example\.(se|com)/.test(r.url() + (r.postData() || ""))) emailReqs.push(r.url()); });
  await settle(p);
  R.overflow = await p.evaluate(() => ({ docW: document.documentElement.scrollWidth, vw: innerWidth,
    wide: [...document.querySelectorAll(".hz8-faq *, .hz8-gd *, .hz8-nl *")].filter(e => !e.closest(".hz8-gd__cards > *") && e.getBoundingClientRect().right > innerWidth + 1).map(e => e.className.toString().slice(0, 40)) }));
  R.m = await p.evaluate(() => {
    const B = s => { const e = typeof s === "string" ? document.querySelector(s) : s; if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.top + scrollY), w: Math.round(r.width), h: Math.round(r.height), b: Math.round(r.bottom + scrollY) }; };
    const vis = e => e.getBoundingClientRect().width > 0;
    const title = document.querySelector(".hz8-home .hz8-faq__title"); const links = [...document.querySelectorAll(".hz8-home .hz8-faq__more a")];
    const sums = [...document.querySelectorAll(".hz8-home .hz8-faq summary")].map(s => B(s));
    const plus = [...document.querySelectorAll(".hz8-home .hz8-faq summary")].map(s => { const r = s.getBoundingClientRect(); const cs = getComputedStyle(s, "::after"); return Math.round(r.right - parseFloat(getComputedStyle(s).paddingRight) - parseFloat(cs.width)); });
    const lastLink = links.filter(vis).map(B).sort((a, b) => b.b - a.b)[0];
    const cards = [...document.querySelectorAll(".hz8-gd-card")].map(c => { const img = c.querySelector("img"); return { kind: c.className.match(/--(\w+)/)[1], box: B(c), img: img && { src: img.getAttribute("src").split("/").slice(-2).join("/"), natural: img.naturalWidth + "x" + img.naturalHeight, box: Math.round(img.getBoundingClientRect().width) + "x" + Math.round(img.getBoundingClientRect().height) }, href: c.querySelector("h3 a").getAttribute("href"), title: c.querySelector("h3").textContent, meta: c.querySelector(".hz8-gd-card__meta").textContent, links: c.querySelectorAll("a").length, shadow: getComputedStyle(c).boxShadow.slice(0, 60) }; });
    const nl = B(".hz8-nl"), card = B(".hz8-nl__card"), foot = B(".hz8-footer"), faq = B(".hz8-home .hz8-faq"), gd = B(".hz8-gd");
    const badge = document.querySelector(".hz8-nl__badge");
    return {
      faqTitle: { text: title.innerText.trim(), size: getComputedStyle(title).fontSize, kickerShown: vis(document.querySelector(".hz8-home .hz8-faq__kicker")) },
      faqHeadingToLastLink: lastLink.b - B(title).y, rowHeights: sums.map(s => s.h), rowGaps: sums.slice(1).map((s, i) => s.y - sums[i].b), plusX: [...new Set(plus)],
      faqLinks: links.filter(vis).map(a => ({ t: a.textContent.trim(), h: Math.round(a.getBoundingClientRect().height) })), helpTextShown: vis(document.querySelector(".hz8-faq__help")),
      sections: { faq: faq.h, gd: gd.h, nl: nl && nl.h, nlCard: card && card.h, faqToGd: gd.y - faq.b, gdToNl: nl && nl.y - gd.b, nlToFooter: nl && foot.y - nl.b, cardBottomToFooter: card && foot.y - card.b },
      cards, badge: badge && { w: Math.round(badge.getBoundingClientRect().width), h: Math.round(badge.getBoundingClientRect().height), font: getComputedStyle(badge).fontSize }, nlTitleSize: getComputedStyle(document.querySelector(".hz8-nl__title")).fontSize,
      nlShown: !!nl && nl.h > 0, sticky: !!document.querySelector(".hz8-nl-sticky"), footerY: foot.y,
      bgs: [".hz8-home .hz8-faq", ".hz8-gd", ".hz8-nl"].map(s => getComputedStyle(document.querySelector(s), "::before").backgroundImage.slice(0, 140))
    };
  });
  // Kanten nyhetsbrev -> footer: pixelrader 40 px över och 2 px under footerns överkant (vänster kant, utanför kortet).
  await p.evaluate(y => window.scrollTo(0, y - 300), R.m.footerY); await sleep(500);
  const edgeY = await p.evaluate(() => Math.round(document.querySelector(".hz8-footer").getBoundingClientRect().top));
  const shot = PNG.sync.read(await p.screenshot({ clip: { x: 0, y: edgeY - 40, width: 8, height: 44 } }));
  const sc = (await p.evaluate(() => devicePixelRatio)); const px = y => { const i = (Math.round(y * sc) * shot.width + 2) << 2; return [shot.data[i], shot.data[i + 1], shot.data[i + 2]]; };
  R.edge = { "y-40": px(0), "y-10": px(30), "y-2": px(38), "y-1": px(39), "y+1": px(41), "y+3": px(43) };
  if (full) {
    R.faqClick = await p.evaluate(async () => { const res = []; for (const d of document.querySelectorAll(".hz8-home .hz8-faq details")) { const s = d.querySelector("summary"); s.click(); await new Promise(r => setTimeout(r, 200)); const o = d.open; s.click(); await new Promise(r => setTimeout(r, 200)); res.push(o && !d.open); } return res; });
    await p.evaluate(() => document.querySelector(".hz8-home .hz8-faq summary").focus());
    await p.keyboard.press("Enter"); await sleep(250); const e1 = await p.evaluate(() => document.querySelector(".hz8-home .hz8-faq details").open);
    await p.keyboard.press("Space"); await sleep(250); const e2 = await p.evaluate(() => document.querySelector(".hz8-home .hz8-faq details").open);
    R.faqKeys = { enterOpens: e1, spaceCloses: !e2 };
    await p.evaluate(() => { const l = [...document.querySelectorAll(".hz8-rv a, .hz8-fbc a")].pop(); l.focus(); });
    const seq = [];
    for (let i = 0; i < 18; i++) { await p.keyboard.press("Tab"); await sleep(140);
      const f = await p.evaluate(() => { const a = document.activeElement; if (!a || a === document.body) return null; const cs = getComputedStyle(a); const r = a.getBoundingClientRect(); const card = a.closest(".hz8-gd-card"); const ccs = card ? getComputedStyle(card) : null;
        return { tag: a.tagName, text: (a.textContent || a.getAttribute("placeholder") || "").trim().replace(/\s+/g, " ").slice(0, 34), sec: a.closest(".hz8-faq") ? "faq" : a.closest(".hz8-gd") ? "gd" : a.closest(".hz8-nl") ? "nl" : a.closest(".hz8-footer") ? "footer" : "other",
          ring: (cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0) || (!!ccs && ccs.outlineStyle !== "none" && parseFloat(ccs.outlineWidth) > 0), inView: r.left >= -1 && r.right <= innerWidth + 1 && r.top >= 0 && r.bottom <= innerHeight }; });
      if (f) seq.push(f); if (f && f.sec === "footer") break; }
    R.tab = seq;
    const hrefs = await p.evaluate(() => [...new Set([...document.querySelectorAll(".hz8-faq a, .hz8-gd a, .hz8-nl a")].map(a => a.getAttribute("href")))]);
    R.links = [];
    for (const href of hrefs) { const u = new URL(href, "https://hazeyse.nyehandel.se"); u.searchParams.delete("preview");
      const r = await ctx.request.get(u.href, { maxRedirects: 0 }).catch(() => null); R.links.push({ href: u.pathname, status: r ? r.status() : "fel" }); }
    // Klick på kortbilden landar på kortets länk
    R.cardImageClick = [];
    for (const k of ["article", "library"]) { await p.evaluate(k => document.querySelector(".hz8-gd-card--" + k).scrollIntoView({ block: "center", inline: "nearest" }), k); await sleep(500);
      R.cardImageClick.push(await p.evaluate(k => { const r = document.querySelector(".hz8-gd-card--" + k + " img").getBoundingClientRect(); const el = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); const a = el && el.closest("a"); return k + ":" + (a ? a.getAttribute("href").split("?")[0] : "ingen länk"); }, k)); }
    // Svep (mobil): nästa kort kikar in, snap till kort 2
    if (w < 768) {
      R.swipe = await p.evaluate(async () => { const rail = document.querySelector(".hz8-gd__cards"); rail.scrollLeft = 0; await new Promise(r => setTimeout(r, 300)); const c2 = rail.children[1].getBoundingClientRect(); const peek = Math.round(innerWidth - c2.left);
        rail.scrollBy({ left: 120 }); await new Promise(r => setTimeout(r, 900)); const after = Math.round(rail.children[1].getBoundingClientRect().left); rail.scrollLeft = 0; return { scrollable: rail.scrollWidth > rail.clientWidth, peekPx: peek, card2LeftAfterSwipe: after, snap: getComputedStyle(rail).scrollSnapType }; });
      // riktig touchgest via CDP
      const cdp = await ctx.newCDPSession(p); const rb = await p.evaluate(() => { const r = document.querySelector(".hz8-gd__cards"); r.scrollIntoView({ block: "center" }); const b = r.getBoundingClientRect(); return { x: b.x + b.width * .8, y: b.y + 80 }; }); await sleep(400);
      await cdp.send("Input.synthesizeScrollGesture", { x: Math.round(rb.x), y: Math.round(rb.y), xDistance: -220, yDistance: 0, gestureSourceType: "touch", speed: 800 }); await sleep(1000);
      R.swipe.touchScrollLeft = await p.evaluate(() => document.querySelector(".hz8-gd__cards").scrollLeft);
      R.swipe.touchCard2Left = await p.evaluate(() => Math.round(document.querySelector(".hz8-gd__cards").children[1].getBoundingClientRect().left));
      await p.evaluate(() => { document.querySelector(".hz8-gd__cards").scrollLeft = 0; });
    }
    // Nyhetsbrevets tillstånd (befintlig logik; endpoint är inte kopplad -> info-läge, inget skickas)
    R.newsletter = {};
    const form = p.locator(".hz8-nl form"); const input = form.locator("input"); await input.scrollIntoViewIfNeeded();
    const st = () => p.evaluate(() => { const f = document.querySelector(".hz8-nl form"); return { err: !f.querySelector(".hz8-nl-form__error").hidden, invalid: f.querySelector("input").getAttribute("aria-invalid"), status: f.querySelector(".hz8-nl-form__status").className.replace("hz8-nl-form__status", "").trim(), text: f.querySelector(".hz8-nl-form__status").textContent, focus: document.activeElement === f.querySelector("input") }; });
    await form.locator("button").click(); await sleep(300); R.newsletter.empty = await st();
    await input.fill("namn@"); await p.keyboard.press("Enter"); await sleep(300); R.newsletter.invalid = await st();
    await input.fill("test@example.se"); await sleep(100); R.newsletter.errorClearsOnValidInput = !(await st()).err;
    await form.locator("button").click(); await sleep(600); R.newsletter.valid = await st(); R.newsletter.emailNetworkRequests = emailReqs;
    // Kontrast (medel mot uppmätt yta)
    R.contrast = [];
    for (const s of [".hz8-faq__title", ".hz8-home .hz8-faq summary", ".hz8-faq__all", ".hz8-faq__text a", ".hz8-gd__title", ".hz8-gd__lead", ".hz8-gd-card__meta", ".hz8-gd-card__title a", ".hz8-gd-card__text", ".hz8-gd-card--article .hz8-gd-card__cta", ".hz8-gd-card--library .hz8-gd-card__cta", ".hz8-nl__title", ".hz8-nl__text", ".hz8-nl-form__terms", ".hz8-nl-form__submit span"]) {
      const loc = p.locator(s).first(); if (!(await loc.count()) || !(await loc.isVisible())) continue; await loc.scrollIntoViewIfNeeded(); await sleep(120);
      const color = await loc.evaluate(e => { const m = getComputedStyle(e).color.match(/[\d.]+/g).map(Number); e.dataset.c = e.style.cssText; e.style.setProperty("color", "transparent", "important"); e.style.setProperty("text-decoration-color", "transparent", "important"); e.querySelectorAll("svg").forEach(x => x.style.visibility = "hidden"); return m.slice(0, 3); });
      const img = PNG.sync.read(await loc.screenshot()); await loc.evaluate(e => { e.style.cssText = e.dataset.c; e.querySelectorAll("svg").forEach(x => x.style.visibility = ""); });
      const sum = [0, 0, 0]; let n = 0; for (let i = 0; i < img.data.length; i += 16) { sum[0] += img.data[i]; sum[1] += img.data[i + 1]; sum[2] += img.data[i + 2]; n++; }
      R.contrast.push({ s, ratio: ratio(color, sum.map(v => v / n)) }); }
    R.consoleErrors = cons; R.pageErrors = p.errors; await ctx.close();
    // Reduced motion
    const rc = await ctxFor(b, w, h, "after"); const rp = await rc.newPage(); await rp.emulateMedia({ reducedMotion: "reduce" }); rp.errors = []; rp.on("pageerror", e => rp.errors.push(String(e)));
    for (let t = 0; ; t++) { try { await rp.goto("https://hazeyse.nyehandel.se/?preview=v9kzdmqz4w60l5n", { waitUntil: "domcontentloaded", timeout: 90000 }); break; } catch (e) { if (t > 2) throw e; await sleep(5000); } }
    await rp.waitForSelector(".hz8-gd-card", { timeout: 90000 });
    R.reducedMotion = await rp.evaluate(async () => { const s = document.querySelector(".hz8-home .hz8-faq summary"); const tr = [s, document.querySelector(".hz8-gd-card"), document.querySelector(".hz8-gd svg"), document.querySelector(".hz8-nl-form__submit")].map(e => getComputedStyle(e).transitionDuration);
      s.click(); await new Promise(r => setTimeout(r, 200)); const open = s.parentNode.open; s.click(); return { transitions: tr, toggles: open }; });
    R.reducedMotion.errors = rp.errors; await rc.close();
    // Oförändrat ovanför FAQ + footerns innehåll
    const A = await snapshot("before", w, h), Bn = await snapshot("after", w, h);
    const pa = PNG.sync.read(A.png), pb = PNG.sync.read(Bn.png); const W = Math.min(pa.width, pb.width), H = Math.min(pa.height, pb.height);
    const crop = img => { const o = new PNG({ width: W, height: H }); PNG.bitblt(img, o, 0, 0, W, H, 0, 0); return o; };
    const diff = new PNG({ width: W, height: H }); const npx = pixelmatch(crop(pa).data, crop(pb).data, diff.data, W, H, { threshold: .12 });
    fs.writeFileSync(path.join(DIR, `shots/regress-above-${w}-diff.png`), PNG.sync.write(diff));
    R.unchanged = { aboveSections: JSON.stringify(A.info.above) === JSON.stringify(Bn.info.above), aboveHeight: [pa.height, pb.height], abovePixelsDiff: npx, abovePixelsTotal: W * H, footerHtml: A.info.footer === Bn.info.footer };
  } else { R.consoleErrors = cons; R.pageErrors = p.errors; await ctx.close(); }
  console.log(w, JSON.stringify({ docW: R.overflow.docW, wide: R.overflow.wide.length, faqH: R.m.faqHeadingToLastLink, rows: R.m.rowHeights, unchanged: R.unchanged, err: (R.consoleErrors || []).length + (R.pageErrors || []).length }));
}
fs.writeFileSync(path.join(DIR, "verify2.json"), JSON.stringify(out, null, 1)); await b.close();
