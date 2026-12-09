import { chromium } from "playwright";
const b = await chromium.launch();
for (const q of ["", "?preview=v9kzdmqz4w60l5n"]) for (const r of ["ms-buds", "alla-produkter"]) {
  const p = await b.newPage({ viewport: { width: 1440, height: 1000 } });
  await p.goto("https://hazeyse.nyehandel.se/sv/categories/" + r + q); await p.waitForTimeout(6000);
  await p.locator(".sort-control .dropdown-trigger button").click(); await p.waitForTimeout(800);
  const info = await p.evaluate(() => { const it = [...document.querySelectorAll(".sort-control .dropdown-item")].find(a => /Lägsta/.test(a.textContent)); const r = it.getBoundingClientRect(); const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); const f = document.querySelector(".hz8-footer").getBoundingClientRect(); return { item: [Math.round(r.y), Math.round(r.height)], hit: top && (top.closest(".dropdown-item") ? "item" : top.tagName + "." + top.className.toString().slice(0, 40)), footerTop: Math.round(f.y), docH: document.documentElement.scrollHeight, menuZ: getComputedStyle(document.querySelector(".sort-control .dropdown-menu")).zIndex, ctlPos: Math.round(document.querySelector(".sort-control").getBoundingClientRect().y) }; });
  await p.screenshot({ path: `shots/sort-${r}${q ? "-preview" : ""}.png` });
  console.log(r, q ? "preview" : "aktiv", JSON.stringify(info)); await p.close();
}
await b.close();
