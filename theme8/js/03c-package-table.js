/* Paketens enda datakälla (TASK 20 v5 → TASK 21).
   Basprodukt-id -> {
     home:  basproduktens PDP (paketvalet 1/3/5 och dit paketsidorna
            skickas vidare),
     label: kort kundnamn för paketrader i minicart och kassa
            ("<label> · N-pack"). Ändrar INTE produktnamnet i Nyehandel,
            bara hur Theme 8 visar raden,
     packs: verifierade paketartiklar (route = paketets egen produktsida,
            där pivot_id läses live av loadPivots)
   }.
   Läses av 85-pdp-pilot.js (paketval, omdirigering), 84-cart.js (minicart)
   och build-theme8.js (kassans CSS-regler genereras ur samma tabell --
   kassan kör inte temats JavaScript). Alla paket lästa och kontrollerade
   live 2026-11-11 (core3-pdp-upsell-2026-11/evidence/probe-*.json). */
(function () {
  "use strict";
  window.HZ8.packageTable = {
    255: { home: "/sv/products/thc-x-vape-hero-core-2ml", label: "Hero's Core 2\u00a0ml", packs: [
      { kind: "strain", qty: 3, packageId: 263, route: "/sv/products/pilot-t19-heros-core-2ml-3-pack", verified: true, display: "upsell" },
      { kind: "strain", qty: 5, packageId: 265, route: "/sv/products/heros-core-2ml-5-pack-blandbart", verified: true, display: "upsell" }
    ] },
    261: { home: "/sv/products/vape-magic-sauce-magic-farmers-2ml", label: "Magic Sauce 3.0 2\u00a0ml", packs: [
      { kind: "strain", qty: 3, packageId: 266, route: "/sv/products/magic-sauce-30-2ml-3-pack-blandbart", verified: true, display: "upsell" },
      { kind: "strain", qty: 5, packageId: 267, route: "/sv/products/magic-sauce-30-2ml-5-pack-blandbart", verified: true, display: "upsell" }
    ] },
    260: { home: "/sv/products/magic-sauce-vape-5ml", label: "Magic Sauce 3.0 5\u00a0ml", packs: [
      { kind: "strain", qty: 3, packageId: 268, route: "/sv/products/magic-sauce-30-5ml-3-pack-blandbart", verified: true, display: "upsell" },
      { kind: "strain", qty: 5, packageId: 269, route: "/sv/products/magic-sauce-30-5ml-5-pack-blandbart", verified: true, display: "upsell" }
    ] },
    /* TASK 23: D10/Faraoh. Paketartiklar, pris, paketvariant och
       serverrenderade rader lästa live 2026-11-12
       (variant-cards-2026-11/evidence/probe-d10-faraoh.json). Alla delar
       har lager 0 just nu: paketvalet visas först när platserna kan fyllas
       (upFillable) -- köp/Kustom är inte provade för dessa paket.
       TASK 23b (sortimentsbeslut 2026-11-12): THCaB/THCA-B marknadsförs
       inte just nu -- 242 (THCA-B 50 % 2 ml) och 256 (1 ml) med paketen
       274-277 är medvetet INTE kopplade (inget paketval, ingen omdirigering,
       inget kundnamn). Produkterna i Nyehandel är orörda. */
    254: { home: "/sv/products/d10-vape-magic-farmers", label: "D10 2 ml", packs: [
      { kind: "strain", qty: 3, packageId: 270, route: "/sv/products/d10-2ml-3-pack-blandbart", verified: true, display: "upsell" },
      { kind: "strain", qty: 5, packageId: 271, route: "/sv/products/d10-2ml-5-pack-blandbart", verified: true, display: "upsell" }
    ] },
    /* Cart 1 ml: de befintliga paketen 151 och 153. Egen lagerstyrning är
       avstängd och korgprov är gjorda 2026-12-29/30 (prisrattning/RESULTAT.md).
       Kassa och lagerdrag vid order är INTE provade. */
    262: { home: "/sv/products/cart-magic-sauce-magic-farmers-1ml", label: "Magic Sauce 3.0 1\u00a0ml", packs: [
      { kind: "strain", qty: 3, packageId: 151, route: "/sv/products/ms-30-1ml-3-pack", verified: true, display: "upsell" },
      { kind: "strain", qty: 5, packageId: 153, route: "/sv/products/ms-30-1ml-5-pack", verified: true, display: "upsell" }
    ] },
    /* TASK 26: 5 g-familjebaser (en bas per familj, strains som varianter,
       blandning bara inom familjen). Skarp övergång 2026-12-09: saldot är
       flyttat från de fristående 5 g-produkterna till basernas varianter,
       de gamla är inaktiva och 278-289 är aktiva ("Sökbar" av). El Gringo
       (148) är fristående, annan blend. Se review/5g-overgang-2026-12-09/.
       Paketpriser läses från Nyehandel; inga belopp hårdkodas här.
       Servern spärrar inte samma strain på fler platser än lagret --
       HZ8.packageStock är spärren i Theme 8. Lagerdrag vid en faktisk
       paketorder är INTE provat. */
    278: { home: "/sv/products/magic-sauce-50-5g", label: "Magic Sauce 50\u00a0% 5\u00a0g", packs: [
      { kind: "strain", qty: 3, packageId: 279, route: "/sv/products/magic-sauce-50-5g-3-pack-blandbart", verified: true, display: "upsell" },
      { kind: "strain", qty: 5, packageId: 280, route: "/sv/products/magic-sauce-50-5g-5-pack-blandbart", verified: true, display: "upsell" }
    ] },
    281: { home: "/sv/products/nano11-5g", label: "Nano11 7\u00a0% 5\u00a0g", packs: [
      { kind: "strain", qty: 3, packageId: 282, route: "/sv/products/nano11-5g-3-pack-blandbart", verified: true, display: "upsell" },
      { kind: "strain", qty: 5, packageId: 283, route: "/sv/products/nano11-5g-5-pack-blandbart", verified: true, display: "upsell" }
    ] },
    284: { home: "/sv/products/d10-5g", label: "D10 5\u00a0g", packs: [
      { kind: "strain", qty: 3, packageId: 285, route: "/sv/products/d10-5g-3-pack-blandbart", verified: true, display: "upsell" },
      { kind: "strain", qty: 5, packageId: 286, route: "/sv/products/d10-5g-5-pack-blandbart", verified: true, display: "upsell" }
    ] },
    287: { home: "/sv/products/high-life-5g", label: "High Life 5\u00a0g", packs: [
      { kind: "strain", qty: 3, packageId: 288, route: "/sv/products/high-life-5g-3-pack-blandbart", verified: true, display: "upsell" },
      { kind: "strain", qty: 5, packageId: 289, route: "/sv/products/high-life-5g-5-pack-blandbart", verified: true, display: "upsell" }
    ] },
    236: { home: "/sv/products/thcba-vape-faraoh-2ml", label: "Faraoh THCbA 47 % 2 ml", packs: [
      { kind: "strain", qty: 3, packageId: 272, route: "/sv/products/faraoh-thcba-47-2ml-3-pack-blandbart", verified: true, display: "upsell" },
      { kind: "strain", qty: 5, packageId: 273, route: "/sv/products/faraoh-thcba-47-2ml-5-pack-blandbart", verified: true, display: "upsell" }
    ] }
  };
  /* Testkit: en strain ur varje serie, sålt som ETT paket. id = paketets
     produkt-id, series = bas-id och kundens serienamn i den ordning de
     visas. Rad-id, pris, val, lager och bilder läses live (80a-testkit.js),
     och raderna paras på bas-id. live: true krävs för att kitet ska synas;
     annars ligger kategorins vanliga guide kvar.
     338 är ett utkast i Nyehandel och får inte visas förrän det är släppt. */
  window.HZ8.testkits = [
    { id: 301, live: true, route: "/sv/products/bygg-ditt-2-ml-paket", paths: ["/sv/categories/alla-vapes"], size: "2 ml", kicker: "3 × 2 ml",
      series: [{ id: 255, name: "Hero’s Core" }, { id: 261, name: "Magic Sauce" }, { id: 236, name: "Faraoh THCbA" }] },
    { id: 338, live: false, route: "/sv/products/bygg-ditt-5-g-paket", paths: ["/sv/categories/blommor-buds", "/sv/categories/hasch"], size: "5 g", kicker: "Buds & Hasch",
      series: [{ id: 284, name: "D10" }, { id: 281, name: "Nano11" }, { id: 278, name: "Magic Sauce" }, { id: 287, name: "High Life" }] }
  ];
  /* Paketartikelns produkt-id -> { pid, home, label, qty, route }. */
  window.HZ8.packageIdentity = function (packageProductId) {
    var T = window.HZ8.packageTable, out = null;
    Object.keys(T).forEach(function (pid) {
      T[pid].packs.forEach(function (e) {
        if (+e.packageId === +packageProductId) out = { pid: +pid, home: T[pid].home, label: T[pid].label, qty: e.qty, route: e.route };
      });
    });
    return out;
  };
})();
