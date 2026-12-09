import { chromium } from "playwright";
const b = await chromium.launch(); const ctx = await b.newContext({ javaScriptEnabled: false });
for (const r of ["/", "/sv/categories/magic-sauce", "/sv/categories/alla-produkter", "/sv/categories/ms-buds", "/sv/page/thcx", "/sv/blog", "/sv/bestsellers", "/sv/search?q=magic", "/sv/categories/kampanjer"]) for (const q of ["", "preview=v9kzdmqz4w60l5n"]) {
  const p = await ctx.newPage(); await p.goto("https://hazeyse.nyehandel.se" + r + (q ? (r.includes("?") ? "&" : "?") + q : ""), { waitUntil: "domcontentloaded" });
  const o = await p.evaluate(() => { const m = document.getElementById("store-main"); const s = document.getElementById("skip-to-main-content");
    const f = k => k.tagName.toLowerCase() + (k.id ? "#" + k.id : "") + "." + (k.getAttribute("class") || "").trim().replace(/\s+/g, ".") + (k.hasAttribute("style") ? "[style]" : "") + (k.querySelector("nav.breadcrumb") ? "{bc}" : "");
    return { main: m ? [...m.children].map(f).join(" | ") : null, skip: s ? [...s.children].map(f).join(" | ").slice(0, 300) : null }; });
  console.log(r, q ? "P" : "A", JSON.stringify(o)); await p.close();
}
await b.close();
