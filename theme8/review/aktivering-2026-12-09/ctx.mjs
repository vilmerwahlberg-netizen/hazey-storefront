import { chromium } from "playwright";
const b = await chromium.launch(); const ctx = await b.newContext({ javaScriptEnabled: false });
for (const r of ["/sv/categories/ms-buds", "/sv/categories/alla-produkter", "/sv/products/magic-sauce-50-5g", "/"]) for (const q of ["", "?preview=v9kzdmqz4w60l5n"]) {
  const p = await ctx.newPage(); await p.goto("https://hazeyse.nyehandel.se" + r + q, { waitUntil: "domcontentloaded" });
  const o = await p.evaluate(() => { const d = document; const path = e => { const a = []; for (let x = e; x && x !== d.body; x = x.parentElement) a.unshift(x.tagName.toLowerCase() + (x.id ? "#" + x.id : "") + (x.getAttribute("class") && x.getAttribute("class").trim() ? "." + x.getAttribute("class").trim().split(/\s+/).join(".") : "")); return a.slice(-4).join(" > "); };
    const r = { n: ["#store-header .actions", "#store-header .brand", "#store-header nav.navbar", "#store-header .topbar", "#store-header #search-container", ".designer-category", ".category-content", ".designer-breadcrumbs"].map(s => s.replace("#store-header ", "") + "=" + d.querySelectorAll(s).length).join(" ") };
    const bc = d.querySelector("nav.breadcrumb"); r.crumb = bc && path(bc.parentElement);
    const cp = d.querySelector("#category-products"); if (cp) { r.catprod = path(cp.closest(".container")); }
    const main = d.getElementById("skip-to-main-content"); if (main) r.main = [...main.children].map(k => k.tagName.toLowerCase() + "." + (k.getAttribute("class") || "").trim().replace(/\s+/g, ".")).join(" | ").slice(0, 300);
    r.actions = [...d.querySelectorAll("#store-header .actions")].map(path); return r; });
  console.log("==", r, q ? "P" : "A", JSON.stringify(o, null, 0)); await p.close();
}
await b.close();
