// MS 5 g-piloten: kapitlen under köpdelen (lokal build eller preview).
// Kör: VP=393|768|1440|1920 [WHICH=after|external] node kap.mjs
// Ingen korg. Kontrollerar: formatflikar (Alla/Buds/Hasch) mot riktiga
// varianter, strainklick -> köpdelen + variant-URL, tangentbord i flikar och
// karusell, labbrapporter bara för strains som finns, bildbeskärning
// (contain, ingen förvrängning), inga strains från andra serier, en H1,
// ingen sidledsscroll och inga konsolfel.
import fs from "node:fs"; import path from "node:path";
import { chromium, ctxFor, open, ready, DIR } from "./lib/harness.mjs";
const VP = +(process.env.VP || 1440), M = VP < 768, WHICH = process.env.WHICH || "after";
const MOBILE_UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1";
fs.mkdirSync(path.join(DIR, "run", "kap"), { recursive: true });
const b = await chromium.launch();
const ctx = await ctxFor(M ? { newContext: o => b.newContext({ ...o, userAgent: MOBILE_UA }) } : b, VP, M ? 852 : 1000, { which: WHICH });
const p = await open(ctx, "/sv/products/magic-sauce-50-5g"); await ready(p, 4000);
try { await p.getByRole("button", { name: "Godkänn alla" }).click({ timeout: 1500 }); } catch { }
const R = { vp: VP, which: WHICH, checks: {} };
const st = await p.evaluate(async () => { const x = decodeURIComponent((document.cookie.match(/XSRF-TOKEN=([^;]+)/) || [])[1] || ""); const r = await fetch("/frontend-api/product/state", { method: "POST", credentials: "same-origin", headers: { Accept: "application/json", "Content-Type": "application/json", "X-Requested-With": "XMLHttpRequest", "X-XSRF-TOKEN": x }, body: JSON.stringify({ product_id: 278, variant_ids: [null] }) }); return r.json(); });
const V = st.product.variants.map(v => { const n = v.option_values[0].name, m = n.match(/^(Buds|Hasch) – (.+)$/); return { id: v.id, fmt: m[1], name: m[2], ok: !!v.buyable }; });
const cards = () => p.evaluate(() => [...document.querySelectorAll(".hz8-pcx-sa__item")].map(b => ({ id: b.dataset.value, kind: (b.querySelector(".hz8-pcx-sa__kind") || {}).textContent || "", name: b.querySelector(".hz8-pcx-sa__name").textContent, out: b.getAttribute("aria-disabled") === "true", pressed: b.getAttribute("aria-pressed") })));
const tabs = () => p.evaluate(() => [...document.querySelectorAll(".hz8-pcx-sa__fbtn")].map(b => ({ f: b.dataset.fmt, t: b.textContent.replace(/\s+/g, " ").trim(), on: b.getAttribute("aria-pressed") })));
await p.locator("#hz8-pcx-strains").scrollIntoViewIfNeeded();
const all = await cards();
R.tabs = await tabs();
const nB = V.filter(v => v.fmt === "Buds").length, nH = V.filter(v => v.fmt === "Hasch").length;
R.checks.flikar = JSON.stringify(R.tabs.map(t => t.t)) === JSON.stringify([`Alla ${V.length}`, `Buds ${nB}`, `Hasch ${nH}`]) && R.tabs[0].on === "true";
R.checks.allaVarianter = all.length === V.length && V.every(v => all.some(c => c.name === v.name && c.kind === v.fmt && c.out === !v.ok));
R.checks.budsForstSedanHasch = all.map(c => c.kind).join(",") === all.map(c => c.kind).sort((a, b) => (a === "Buds" ? 0 : 1) - (b === "Buds" ? 0 : 1)).join(",");
R.checks.ingaFrammande = all.every(c => V.some(v => c.name === v.name && c.kind === v.fmt));
// Hasch-fliken
await p.locator('.hz8-pcx-sa__fbtn[data-fmt="Hasch"]').click(); await p.waitForTimeout(500);
const hs = await cards();
R.checks.haschFlik = hs.length === nH && hs.every(c => c.kind === "Hasch") && (await p.locator(".hz8-pcx-sa__pos").textContent()).includes(`av ${nH}`);
await p.screenshot({ path: path.join(DIR, "run", "kap", `hasch-flik-${VP}.png`) });
// Klicka första köpbara hasch -> köpdelen byter strain och URL-variant
const h1 = V.find(v => v.fmt === "Hasch" && v.ok);
await p.locator(".hz8-pcx-sa__item", { has: p.locator(".hz8-pcx-sa__name", { hasText: new RegExp("^" + h1.name + "$") }) }).click({ force: true }); await p.waitForTimeout(1500);
R.efterKlick = await p.evaluate(() => ({ url: location.pathname, station: (document.querySelector(".hz8-pp__tile[aria-pressed=true], .hz8-pp__strains [aria-pressed=true], .hz8-pp__strains [aria-checked=true]") || {}).textContent, sel: (document.querySelector("#product-variants select") || {}).value }));
R.checks.klickValjer = new RegExp("/" + h1.id + "$").test(R.efterKlick.url) && (R.efterKlick.station || "").includes(h1.name);
// Slutsåld hasch går inte att välja
const hOut = V.find(v => v.fmt === "Hasch" && !v.ok);
if (hOut) { await p.locator(".hz8-pcx-sa__item", { has: p.locator(".hz8-pcx-sa__name", { hasText: new RegExp("^" + hOut.name + "$") }) }).click({ force: true }); await p.waitForTimeout(900); R.checks.slutsaldSpärr = new RegExp("/" + h1.id + "$").test(await p.evaluate(() => location.pathname)); }
// Tangentbord: Buds-fliken med Enter, sedan pil höger i karusellen
await p.locator('.hz8-pcx-sa__fbtn[data-fmt="Buds"]').focus(); await p.keyboard.press("Enter"); await p.waitForTimeout(500);
const bs = await cards();
R.checks.budsTangent = bs.length === nB && bs.every(c => c.kind === "Buds");
await p.locator(".hz8-pcx-sa__item").nth(2).focus(); await p.keyboard.press("ArrowRight"); await p.waitForTimeout(700);
R.tangentFokus = await p.evaluate(() => ({ idx: [...document.querySelectorAll(".hz8-pcx-sa__item")].indexOf(document.activeElement), pos: document.querySelector(".hz8-pcx-sa__pos").textContent }));
R.checks.pilGrupp = R.tangentFokus.idx === 3 && /^4–6 av/.test(R.tangentFokus.pos);
R.focusRing = await p.evaluate(() => { const s = getComputedStyle(document.activeElement); return s.outlineStyle + " " + s.outlineWidth + " " + s.boxShadow.slice(0, 40); });
// Bilder: contain + inga förvrängda proportioner
R.bilder = await p.evaluate(() => [...document.querySelectorAll(".hz8-pcx-sa__img img:not([hidden])")].slice(0, 6).map(i => ({ fit: getComputedStyle(i).objectFit, nat: +(i.naturalWidth / i.naturalHeight).toFixed(2), box: +(i.clientWidth / i.clientHeight).toFixed(2), w: i.clientWidth })));
R.checks.bildContain = R.bilder.length > 0 && R.bilder.every(x => x.fit === "contain" && x.w > 60);
// Labbrapporter: bara strains som finns, fungerande href
R.docs = await p.evaluate(() => [...document.querySelectorAll(".hz8-pcx-ana__docs a")].map(a => ({ t: a.textContent.replace(/\s+/g, " ").trim(), href: a.href, target: a.target })));
R.checks.docs = R.docs.length === 7 && R.docs.every(d => V.some(v => d.t.includes(v.name)) && /^https:\/\/www\.hazey\.se\/wp-content\/uploads\/.+\.pdf$/.test(d.href) && d.target === "_blank");
// Kapitel, FAQ, en H1, overflow, specs
R.page = await p.evaluate(() => ({
  h1: document.querySelectorAll("h1").length, overflow: document.documentElement.scrollWidth - innerWidth,
  specs: [...document.querySelectorAll(".hz8-pcx-ch__dl > div")].map(d => d.textContent.replace(/\s+/g, " ").trim()),
  faq: [...document.querySelectorAll(".hz8-pcx-faq__item:not([hidden]) h3")].map(h => h.textContent),
  faqA: [...document.querySelectorAll(".hz8-pcx-faq__item:not([hidden]) .hz8-pcx-faq__a p")].map(e => e.textContent.slice(0, 160)),
  blocks: [...document.querySelectorAll(".hz8-pcx-ch__sec--authored:not([hidden])")].map(e => e.textContent.replace(/\s+/g, " ").trim().slice(0, 240)),
  sum: (document.querySelector(".hz8-pcx-sum__lead") || {}).textContent,
  cues: [...document.querySelectorAll(".hz8-pcx-sum__cues li")].map(l => l.textContent.trim()),
  more: [...document.querySelectorAll(".hz8-pcx-more__name")].map(e => e.textContent),
  vapeOrd: /engångsvape|\bml\b|puffs|batteri/i.test([...document.querySelectorAll(".hz8-pcx-sum, .hz8-pcx-ch__sec--authored, .hz8-pcx-faq, .hz8-pcx-ch__specs")].map(e => e.textContent).join(" "))
}));
R.checks.enH1 = R.page.h1 === 1; R.checks.ingenSidled = R.page.overflow <= 0; R.checks.faq7 = R.page.faq.length === 7 && R.page.faqA.every(Boolean);
R.checks.blocks3 = R.page.blocks.length === 3; R.checks.ingaVapeOrd = !R.page.vapeOrd;
R.errors = (p.errors || []).filter(e => !/trustpilot|gtm|google|Failed to load resource|klaviyo/i.test(e));
R.checks.ingaFel = R.errors.length === 0;
R.pass = Object.values(R.checks).every(x => x === true);
fs.writeFileSync(path.join(DIR, "run", "kap", `kap-${VP}.json`), JSON.stringify(R, null, 1));
console.log(`### kap-${VP}: ${R.pass ? "PASS" : "FAIL"} ` + JSON.stringify(R.checks));
await b.close();
