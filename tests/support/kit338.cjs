/* Utkastet 338 i lokal förhandsvisning: sparade uppgifter från
   migreringens underlag 2026-12-30. Slås bara på i testets webbläsare. */
"use strict";
const rows = [[281, 394], [278, 395], [287, 396], [284, 397]];
const html = "<body>" + rows.map(([p, r], i) => `<package-product-variants product-id="${p}" pivot-id="${r}" locked-variant="false" quantity="1" index="${i}"></package-product-variants>`).join("") + "</body>";
const kr = { price: 2330, formatted_price: "2 330 kr", has_compare_price: false };
const state = { product: { id: 338, name: "Bygg ditt 5 g-paket", is_package: true, images: [], options: [], variants: [{ id: 602, product_id: 338, active: true, buyable: true, track_inventory: 0, available_stock: 0, option_values: [], price: kr }] } };
/* Körs före temat: släpper kitet i just den här webbläsaren. */
const live = () => { let core, kits; Object.defineProperty(window, "HZ8", { configurable: true, get: () => core, set: (h) => { core = h; Object.defineProperty(h, "testkits", { configurable: true, get: () => kits, set: (t) => { kits = t; t.forEach((k) => { k.live = true; }); } }); } }); };
module.exports = { rows, html, state, live, route: "/sv/products/bygg-ditt-5-g-paket" };
