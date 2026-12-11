// Bygger FAQ-SLUTLIG-2026-12-11.md ur mallarna själva (85f-pdp-faq.js),
// med varje produkts riktiga strains och det labbläge som sonden mätte på
// sidan. Usage: node slutlig.mjs <catalog.json> <probe.json>
import fs from "node:fs"; import path from "node:path"; import vm from "node:vm";
const DIR = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(DIR, "../../..");
const [catFile, probeFile] = process.argv.slice(2);
const win = { HZ8: { link: p => p } }; vm.runInNewContext(fs.readFileSync(path.join(ROOT, "theme8/js/85f-pdp-faq.js"), "utf8"), { window: win });
vm.runInNewContext(fs.readFileSync(path.join(ROOT, "theme8/js/03c-package-table.js"), "utf8"), { window: win });
const PT = win.HZ8.packageTable || {};
const F = win.HZ8.pdpFaq;
const cat = JSON.parse(fs.readFileSync(catFile, "utf8")).rows.filter(r => r.id);
const probe = probeFile ? JSON.parse(fs.readFileSync(probeFile, "utf8")) : [];
const byId = Object.fromEntries(cat.map(r => [r.id, r]));
const strip = h => h.replace(/<a href="([^"]+)">([^<]+)<\/a>/g, (m, u, t) => u.startsWith("mailto:") ? t : `${t} (${u})`).replace(/<[^>]+>/g, "");
const labOf = r => { const t = (r.items || []).find(i => /labbrapport|analysunderlag/i.test(i.q)); if (!t || /^Det finns ingen/.test(t.a)) return { kind: "none" };
  if (/för varje strain/.test(t.a)) return { kind: "all" }; if (/för flera av våra strains|för vissa varianter/.test(t.a)) return { kind: "some", n: 2 };
  if (/en uppladdad labbrapport för (.+?)\./.test(t.a)) return { kind: "some", n: 1, strain: t.a.match(/för (.+?)\./)[1] };
  if (/länkar till analysdokument/.test(t.a)) return { kind: "product" }; return { kind: "none" }; };
const probeBy = Object.fromEntries(probe.map(r => [r.route, r]));
let md = "# Produkt-FAQ: slutliga frågor och svar (2026-12-11)\n\nGenererad ur `theme8/js/85f-pdp-faq.js` med varje produkts riktiga strains (Nyehandel, 2026-12-11). Labbsvaret följer dokumentläget på sidan, uppmätt av `probe.mjs`, och skiljer sig därför mellan produkter. Laglighetsfrågan är avstängd, se `LUCKOR.md`.\n\n";
md += "## Inventering: familj → mall → produkter\n\n| Familj | Mall | Producent | Produkter (id – namn) |\n|---|---|---|---|\n";
for (const f of F.families()) md += `| ${f.key} | ${f.fmt === "mix" ? "buds + hasch (gemensamt block)" : f.fmt} | ${f.maker} | ${f.ids.map(id => id + " – " + (byId[id]?.name || "?")).join("<br>")} |\n`;
md += "\n### Varianter och paket\n\nVarianterna (strains, färger) ligger på samma produktsida och delar sidans FAQ; strainfrågans exempel visas bara när strainen finns på sidan. Blandbara paket (3- och 5-pack) skickas till basens sida (`?hz8-pack=N`) och visar basens FAQ:\n\n| Bas | Paketsidor (omdirigeras till basen) |\n|---|---|\n";
for (const [pid, e] of Object.entries(PT)) md += `| ${pid} – ${byId[pid]?.name || e.label} | ${e.packs.map(x => x.qty + "-pack " + x.route).join("<br>")} |\n`;
md += "\nÄldre fasta paketprodukter som fortfarande svarar (t.ex. 145, 147, 149 för Magic Sauce 2 ml) har samma familj som basen. Ingen inaktiv paketprodukt eller borttagen THCaB-produkt har aktiverats eller fått en familj.\n\n**Utan mall (oförändrat urval ur /sv/page/faq):** pre-rolls, CBD-isolat, Magic Sauce 10 ml e-liquid, merch, fraktändring, startpaketet med THCA-B (246), THCaB-produkter. **THCbA 47 % 1 ml-cart:** ingen Nyehandel-destination finns i produktsitemapen (sökt 2026-12-11; `thca-b-faraoh-carts-1ml` är THCaB 50 % och kopplas inte).\n\n";
for (const f of F.families()) {
  const base = byId[f.ids[0]]; if (!base) continue;
  const strains = (base.opts?.[0]?.values || []).map(v => v.replace(/^(Buds|Hasch) – /, ""));
  const pr = probeBy["/sv/products/" + (base.path || "").split("/").pop()] || probe.find(r => r.route === base.path);
  const T = F.build({ id: f.ids[0], name: base.name, strains, lab: pr ? labOf(pr) : { kind: "none" } });
  md += `## ${T.h}\n\nFamilj \`${f.key}\` · mall ${f.fmt} · exempelprodukt ${base.name} (${base.path})${pr ? "" : (["battery", "kit"].includes(f.fmt) ? "" : " · labbläge ej uppmätt på sidan, visar 'ingen rapport'")}\n\n`;
  T.items.forEach((it, i) => { md += `${i + 1}. **${it.q}**  \n   ${strip(it.a)}\n`; });
  md += "\n";
}
fs.writeFileSync(path.join(DIR, "FAQ-SLUTLIG-2026-12-11.md"), md);
console.log("ok", md.length);
