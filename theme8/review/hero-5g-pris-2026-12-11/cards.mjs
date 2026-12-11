// Hero 5 g 695 kr (2026-12-11): pris på kategori-/sökkort och på produkt- och
// strainlänkar, levererad sajt utan ?preview=, egen session. Läser bara.
// Per kort: synlig pristext, genomstrukna priser (line-through) och
// rabattmärken (%, Rea, Spara). Skriver run/cards-<tag>-<W>.json.
import { chromium } from "playwright"; import fs from "node:fs"; import path from "node:path";
const DIR = path.dirname(new URL(import.meta.url).pathname), TAG = process.argv[2] || "efter", W = +(process.env.W || 1440);
const LISTS = ["/sv/categories/high-life-hash", "/sv/categories/hasch", "/sv/categories/alla-produkter", "/sv/categories/core", "/sv/search?query=gringo", "/sv/search?query=high%20life"];
const PDPS = ["/sv/products/high-life-5g", "/sv/products/high-life-5g/529", "/sv/products/high-life-5g/530", "/sv/products/high-life-5g/531", "/sv/products/el-gringo-hash-strawberry-shortcake-5g"];
const HERO = /high-life-5g(\/|$|\?)|el-gringo-hash-strawberry-shortcake-5g/;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const b = await chromium.launch({ channel: "chrome", headless: true });
const m = W < 768, out = { lists: [], pdps: [] };
const mk = () => b.newContext({ viewport: { width: W, height: 900 }, isMobile: m, hasTouch: m });
for (const s of LISTS) {
  const ctx = await mk(); const p = await ctx.newPage();
  await p.goto("https://hazeyse.nyehandel.se" + s, { waitUntil: "domcontentloaded", timeout: 90000 });
  await sleep(9000); for (let i = 0; i < 8; i++) { await p.mouse.wheel(0, 2500); await sleep(500); }
  const cards = await p.evaluate(src => {
    const re = new RegExp(src), seen = new Set(), res = [];
    document.querySelectorAll("a[href*='/sv/products/']").forEach(a => {
      if (!re.test(a.getAttribute("href"))) return;
      let c = a; while (c.parentElement && !/kr/.test(c.innerText || "")) c = c.parentElement;
      while (c.parentElement && (c.parentElement.innerText || "").length < 400 && c.parentElement.querySelectorAll("a[href*='/sv/products/']").length <= 3) c = c.parentElement;
      if (seen.has(c)) return; seen.add(c);
      const struck = [...c.querySelectorAll("*")].filter(e => e.children.length === 0 && /kr/.test(e.textContent) && getComputedStyle(e).textDecorationLine.includes("line-through") && e.offsetParent).map(e => e.textContent.trim());
      const badges = [...c.querySelectorAll("*")].filter(e => e.children.length === 0 && e.offsetParent && /(^-?\d+\s?%$|\bRea\b|Spara)/i.test(e.textContent.trim())).map(e => e.textContent.trim());
      res.push({ href: a.getAttribute("href").replace(location.origin, ""), text: (c.innerText || "").replace(/\s+/g, " ").trim().slice(0, 160), prices: ((c.innerText || "").match(/\d[\d\s ]*\s?kr/g) || []).map(x => x.replace(/\s+/g, " ")), struck, badges });
    });
    return res;
  }, HERO.source);
  console.log(s, JSON.stringify(cards.map(c => [c.href, c.prices, c.struck, c.badges])));
  out.lists.push({ src: s, cards }); await ctx.close();
}
for (const s of PDPS) {
  const ctx = await mk(); const p = await ctx.newPage();
  await p.goto("https://hazeyse.nyehandel.se" + s, { waitUntil: "domcontentloaded", timeout: 90000 });
  await p.locator(".hz8-pp").first().waitFor({ timeout: 60000 }).catch(() => {}); await sleep(5000);
  const r = await p.evaluate(() => {
    const t = s => { const e = document.querySelector(s); return e && e.offsetParent ? e.textContent.replace(/\s+/g, " ").trim() : ""; };
    const struck = [...document.querySelectorAll(".hz8-pp *, .product-detail__information *")].filter(e => e.children.length === 0 && /kr/.test(e.textContent) && e.offsetParent && getComputedStyle(e).textDecorationLine.includes("line-through")).map(e => e.textContent.trim());
    return { url: location.pathname, h1: t("h1"), price: t(".hz8-pp__price"), cmp: t(".hz8-pp__cmp"), save: t(".hz8-pp__save"), cards: [...document.querySelectorAll(".hz8-pc")].map(c => c.innerText.replace(/\s+/g, " ")), struck, sticky: t(".hz8-sticky__price, .hz8-pp-sticky__price"), overflow: document.documentElement.scrollWidth > innerWidth };
  });
  console.log(s, JSON.stringify(r)); out.pdps.push({ src: s, ...r }); await ctx.close();
}
await b.close();
fs.mkdirSync(path.join(DIR, "run"), { recursive: true });
fs.writeFileSync(path.join(DIR, `run/cards-${TAG}-${W}.json`), JSON.stringify(out, null, 2));
