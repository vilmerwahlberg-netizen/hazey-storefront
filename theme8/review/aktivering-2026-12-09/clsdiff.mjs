// Same tag sequence in active vs preview: print active tag for each preview tag that has helper classes.
const K = /^(account-basket|category-content|designer-breadcrumbs|designer-category|designer-topbar|header-logo|header-search|main-navbar|slideshow-component|text-editor)$/;
const tags = h => [...h.matchAll(/<([a-z0-9-]+)\b([^>]*)>/gs)].map(m => ({ t: m[1], a: m[2].replace(/\s+/g, " ") }));
for (const r of ["/", "/sv/categories/alla-produkter", "/sv/categories/ms-buds", "/sv/blog"]) {
  const get = async u => (await (await fetch(u, { headers: { "User-Agent": "Mozilla/5.0" } })).text());
  const A = tags(await get("https://hazeyse.nyehandel.se" + r)), P = tags(await get("https://hazeyse.nyehandel.se" + r + "?preview=v9kzdmqz4w60l5n"));
  console.log("==", r, A.length, P.length);
  // align by index within same tag name among class-bearing tags of #store-header/main: use simple LCS-free approach: count occurrences
  const cnt = {}; const ai = {};
  A.forEach((x, i) => { const k = x.t; (ai[k] = ai[k] || []).push(i); });
  P.forEach((x, i) => { cnt[x.t] = (cnt[x.t] || 0) + 1; const cls = (x.a.match(/class="([^"]*)"/) || [, ""])[1].trim().split(/\s+/); const hit = cls.filter(c => K.test(c)); if (!hit.length) return; const a = A[ai[x.t][cnt[x.t] - 1]]; console.log(" ", hit.join(","), "| P:", x.a.replace(/data-v-\w+(="")?/g, "").slice(0, 110), "\n     A:", a && a.a.replace(/data-v-\w+(="")?/g, "").slice(0, 110)); });
}
