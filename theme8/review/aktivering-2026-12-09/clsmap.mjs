const K = /\b(account-basket|category-content|designer-breadcrumbs|designer-category|designer-topbar|header-logo|header-search|main-navbar|slideshow-component|text-editor)\b/;
const routes = ["/", "/sv/categories/alla-produkter", "/sv/categories/ms-buds", "/sv/categories/magic-sauce", "/sv/products/magic-sauce-50-5g", "/sv/page/thcx", "/sv/blog", "/sv/checkout", "/sv/search?q=magic", "/sv/account/login", "/sv/bestsellers"];
const seen = {};
for (const r of routes) {
  const u = "https://hazeyse.nyehandel.se" + r + (r.includes("?") ? "&" : "?") + "preview=v9kzdmqz4w60l5n";
  const h = await (await fetch(u, { headers: { "User-Agent": "Mozilla/5.0" } })).text();
  for (const m of h.matchAll(/<([a-z0-9-]+)\b([^>]*?)class="([^"]*)"([^>]*)>/gs)) {
    const cls = m[3].trim().split(/\s+/); const hit = cls.filter(c => K.test(c) && c.match(K)[0] === c); if (!hit.length) continue;
    const id = (m[2] + m[4]).match(/\bid="([^"]+)"/);
    const key = `${m[1]}${id ? "#" + id[1] : ""}.${cls.filter(c => !K.test(c) || c.match(K)[0] !== c).join(".")} + ${hit.join(",")}`;
    (seen[key] = seen[key] || new Set()).add(r);
  }
}
for (const [k, v] of Object.entries(seen)) console.log(k, " :: ", [...v].join(" "));
