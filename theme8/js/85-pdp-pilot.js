/* Universell produktsida (TASK 10B, från Faraoh-piloten PDP MASTER V1,
   2026-10-13): EN kapabilitetsstyrd mall på Nyehandels riktiga
   produktdata. Tjänsteposter och paket med egna radval använder
   fortfarande plattformens egna kontroller. ?hz8-pdp=0 stänger av
   adaptern för jämförelse. Klassnamnen (hz8-pdp-pilot, hz8-pp*) är
   kvar från piloten.

   Kapabilitetsprofil (HZ8.pdpProfile): variantmodell (simple / strain /
   size / color / generic) och etikett (doft + strain = "Strain", farg =
   "Färg", vikt = "Vikt"), lager (in-stock / partial / sold-out) ur
   HZ8.variantOrderable (02-shared.js, samma definition som korten och
   83:s slutsåld-skydd från TASK 10B-0), analys (verifierad PDF per
   produkt eller vald variant, annars "Labbrapport skickas på
   begäran") och paket (endast riktiga paketprodukter, se PACKAGES).

   Allt härleds live ur /frontend-api/product/state (varianter, lager,
   pristrappa, bilder), sidans egen DOM (namn, betyg, varumärke) och
   /frontend-api/product-reviews/{id}. Nyehandels egna kontroller är
   sanningen: strainval = native <select>, antal = native +/-, köp =
   native köpknapp (Vue:s egen cart/addVariant).

   Paket (TASK 10B-3): bara riktiga, verifierade paketprodukter i
   Nyehandel (is_package, fast pris) -- se PACKAGE_PRODUCTS. Saknas de
   visas inga paket; ?hz8-pkg-review=1 visar migreringsplanen spärrad
   (BLOCKED). Nyehandels −15/−20 %-trappa är legacy och används aldrig. */
(function () {
  "use strict";

  var HZ8 = window.HZ8;
  var productId = null;
  function readProductId() {
    if (productId === null) productId = +(document.documentElement.innerHTML.match(/viewProduct\(.(\d+)/) || [])[1] || 0;
    return productId;
  }
  var ADAPTER_OFF = /[?&]hz8-pdp=0/.test(location.search);
  /* Importerade varor kan sakna varumärkeslänk. Bekräfta i så fall
     fysisk artikeltyp med butikens SKU och befintlig köpdel. En fraktpost,
     okänd artikel eller byggsats får aldrig en påhittad köpmodell. */
  HZ8.isPdpPilot = function () {
    if (!/\/products\//.test(location.pathname) || ADAPTER_OFF) return false;
    var info = document.querySelector(".product-detail__information");
    if (!info) return false;
    if (info.querySelector(".brand a")) return true;
    var sku = info.querySelector("#product-sku");
    return !!(sku && /^HZY-(?:(?:VAP|CRT|BUD|HSH)-\d+(?:-|$)|MB-(?:S|M|L|XL)$)/i.test(sku.textContent.trim()) &&
      info.querySelector("#product-price") && !info.querySelector(".product-package"));
  };
  HZ8.isPdpAdapter = HZ8.isPdpPilot;

  function esc(v) { return HZ8.esc(v); }
  function parseKr(t) { var m = String(t || "").replace(/\s/g, "").match(/(\d+(?:,\d+)?)/); return m ? parseFloat(m[1].replace(",", ".")) : null; }
  function kr(v) { var r = Math.round(v * 100) / 100; return r.toLocaleString("sv-SE", { minimumFractionDigits: r % 1 ? 2 : 0, maximumFractionDigits: 2 }) + " kr"; }
  function node(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function wait(ms) { return new Promise(function (r) { window.setTimeout(r, ms); }); }

  var ICON = {
    box: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/></svg>',
    truck: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.6"/><circle cx="17.5" cy="17.5" r="1.6"/></svg>',
    flag: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 21V4M5 4h11l-2 4 2 4H5"/></svg>',
    parcel: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 8l8-4 8 4v8l-8 4-8-4z"/><path d="M4 8l8 4 8-4M8 6l8 4"/></svg>',
    chev: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6 9l6 6 6-6"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    doc: '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h7M9 15.5h7M9 9h3"/></svg>',
    star: '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true" focusable="false"><path fill="currentColor" d="M10 1.8l2.5 5.2 5.7.8-4.1 4 1 5.6L10 14.7l-5.1 2.7 1-5.6-4.1-4 5.7-.8z"/></svg>',
    leaf: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 21V11M12 11c0-4 2.5-7 7-8 0 5-2.5 8-7 8zM12 14c0-3.2-2-5.6-6-6.4 0 4 2 6.4 6 6.4z"/></svg>',
    list: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 11h7M9 14.5h7M9 18h4"/></svg>',
    flask: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M9 3h6M10 3v6l-5.5 9.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3"/><path d="M7.2 15h9.6"/></svg>',
    drop: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 3.5c3 3.6 5.5 6.8 5.5 10a5.5 5.5 0 0 1-11 0c0-3.2 2.5-6.4 5.5-10z"/></svg>',
    help: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.4a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.1-2.4 3.7M12 16.9v.1"/></svg>',
    ret: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4h4M12 8v4l2.5 2"/></svg>'
  };

  /* ---------------- Data ---------------- */
  var S = { product: null, byOption: {}, optionName: "", values: [], tiers: [], reviews: null };
  function loadState() {
    return fetch("/frontend-api/product/state", {
      method: "POST", credentials: "same-origin", headers: HZ8.apiHeaders(),
      body: JSON.stringify({ product_id: readProductId(), variant_ids: [null] })
    }).then(function (r) { return r.json(); }).then(function (d) {
      var P = d.product || {};
      S.product = P;
      (P.variants || []).forEach(function (v) { (v.option_values || []).forEach(function (o) { S.byOption[String(o.id)] = v; }); });
      /* Ett variantval (t.ex. "strain") med minst två värden = valbar dimension. */
      var opt = (P.options || []).length === 1 ? P.options[0] : null;
      if (opt) S.optionName = String(opt.name || "").trim();
      if (opt) {
        var values = (opt.values || []).map(function (val) { return { id: String(val.id), name: val.name, variant: S.byOption[String(val.id)] }; }).filter(function (x) { return x.variant; });
        /* Behåll katalogordningen inom varje grupp, men visa köpbara val först. */
        S.values = values.filter(function (x) { return isBuyable(x.variant); }).concat(values.filter(function (x) { return !isBuyable(x.variant); }));
      }
      return S;
    });
  }
  function loadReviews(total) {
    /* Även kortmallen kan sakna den äldre räknaren i dragspelstiteln. */
    total = Math.min(400, total || 400);
    var pid = readProductId(), seen = new Set(), offset = 0;
    var all = [];
    function next() {
      return fetch("/frontend-api/product-reviews/" + pid + "?offset=" + offset, { credentials: "same-origin", headers: HZ8.apiHeaders() })
        .then(function (r) { return r.json(); }).then(function (d) {
          var list = (d && d.data) || d || [];
          if (!Array.isArray(list) || !list.length) return all;
          var previous = seen.size;
          offset += list.length;
          var fresh = list.filter(function (r) {
            if (!r || (r.approved != null && !/^(?:true|1)$/.test(String(r.approved))) || (r.product_id && +r.product_id !== pid) || !(+r.rating >= 1 && +r.rating <= 5)) return false;
            var key = r.id || [r.name, r.created_at, r.review].join("@");
            if (seen.has(key)) return false;
            seen.add(key); return true;
          });
          all = all.concat(fresh.map(function (r) {
            return Object.assign({}, r, { rating: +r.rating, name: r.anonymous ? "" : r.name });
          }));
          return seen.size === previous || all.length >= total || offset >= 400 ? all : next();
        });
    }
    return next().catch(function () { return null; });
  }

  /* Innan product/state har svarat byggs stationen ur sidans egen,
     serverrenderade DOM (strainlistan i den native select:en, pristrappan
     i #product-pricing-table) -- samma data, inget layoutskift när API:t
     svarar. Lager per strain kommer med API-svaret. */
  function domValues() {
    var sel = nativeSelect();
    var label = sel && sel.closest(".field") && sel.closest(".field").querySelector(".label");
    S.optionName = label ? (Array.prototype.filter.call(label.childNodes, function (n) { return n.nodeType === 3; }).map(function (n) { return n.textContent; }).join("").trim() || "strain") : "";
    S.values = sel ? Array.prototype.filter.call(sel.options, function (o) { return o.value !== ""; }).map(function (o) { return { id: o.value, name: o.textContent.trim(), variant: null }; }) : [];
  }
  function domTiers() {
    return Array.prototype.map.call(document.querySelectorAll("#product-pricing-table tr"), function (tr) {
      var c = tr.cells; if (!c || c.length < 2) return null;
      var min = parseInt((c[0].textContent.match(/\d+/) || [])[0], 10), unit = parseKr(c[1].textContent);
      return min && unit ? { min: min, unit: unit } : null;
    }).filter(Boolean).sort(function (a, b) { return a.min - b.min; });
  }
  function nativeSelect() { return document.querySelector("#product-variants select"); }
  function nativeQty() { return document.querySelector(".buy-form .amount-input .input"); }
  function nativeBuy() { return document.querySelector(".buy-form .button.buy"); }
  /* Ett köpbarhetsbeslut för station, strainval, sticky och paket:
     HZ8.variantOrderable (02-shared.js; TASK 10B-0). Före API-svaret:
     sidans egen lagerstatus. */
  function isBuyable(v) {
    if (!S.product) return !document.querySelector("#stock:not(.is-positive)");
    return HZ8.variantOrderable(v);
  }
  function stockOf(v) { return !v || !isBuyable(v) ? 0 : (!v.track_inventory || v.always_orderable ? Infinity : Math.max(0, v.available_stock || 0)); }
  function currentValue() { var s = nativeSelect(); return s && s.value ? s.value : S.pending || (S.values[0] && S.values[0].id) || ""; }
  function currentVariant() {
    if (S.values.length) return S.byOption[currentValue()] || null;
    var vs = (S.product && S.product.variants) || [];
    return vs[0] || null;
  }
  function tiersOf(v) {
    if (!v) return domTiers();
    return ((v && v.prices) || []).map(function (p) { return { min: p.price.tier || 1, unit: parseKr(p.price.formatted_price) }; })
      .filter(function (t) { return t.unit != null; }).sort(function (a, b) { return a.min - b.min; });
  }
  function tierUnit(v, qty) { var t = tiersOf(v).filter(function (x) { return x.min <= qty; }).pop(); return t ? t.unit : null; }
  function valueName(id) { var x = S.values.filter(function (v) { return v.id === id; })[0]; return x ? x.name : ""; }
  /* Hjälptext: bara verifierbara påståenden (pris jämförs ur trappan). */
  function strainHelp() {
    if (variantModel() !== "strain") return "";
    var t = "Strains är varianter av samma produkt – inte olika " + (nameParts(((document.querySelector(".product-detail__information h1") || {}).textContent || "").replace(/\u00a0/g, " ")).type.toLowerCase() || "produkt") + "produkter.";
    if (S.product && S.values.length > 1) {
      var sigs = S.values.map(function (x) { var u = x.variant && x.variant.price ? x.variant.price.formatted_price : ""; return u; });
      if (sigs.every(function (g) { return g && g === sigs[0]; })) t += " Priset är detsamma för alla strains.";
    }
    return t;
  }
  /* Variantmodell ur alternativets namn i Nyehandel (aldrig ur produkt-
     namnet): doft och strain visas båda som strain (beslut 2026-10-29),
     farg som färg, vikt/storlek/volym som storlek med pris per värde. */
  function optionKey() { return String(S.optionName || "").toLowerCase().replace(/[^a-zåäö]/g, ""); }
  function variantModel() {
    if (S.values.length < 2) return "simple";
    var k = optionKey();
    if (/^(strain|doft)$/.test(k)) return "strain";
    if (/^(vikt|storlek|volym)$/.test(k)) return "size";
    if (/^(farg|färg)$/.test(k)) return "color";
    return "generic";
  }
  var LABELS = { strain: ["strain", "strains"], color: ["färg", "färger"], vikt: ["vikt", "vikter"], storlek: ["storlek", "storlekar"], volym: ["volym", "volymer"] };
  function labelPair() {
    var m = variantModel(), k = optionKey();
    if (m === "strain" || m === "simple" && /^(strain|doft)$/.test(k)) return LABELS.strain;
    if (m === "color") return LABELS.color;
    if (LABELS[k]) return LABELS[k];
    var n = String(S.optionName || "").trim().toLowerCase();
    return n ? [n, "alternativ"] : ["alternativ", "alternativ"];
  }
  function label() { return labelPair()[0]; }
  function labelPlural() { return labelPair()[1]; }

  /* Produktnamnets verifierbara delar: "Vape - THC-A 45% - Faraoh - 2ml". */
  function nameParts(name) {
    var segs = String(name || "").split(/\s+[-–]\s+/).map(function (s) { return s.trim(); }).filter(Boolean);
    var size = segs.slice(1).reverse().filter(function (s) { return /^\d+(?:[.,]\d+)?\s*(?:\+\s*\d+(?:[.,]\d+)?\s*)?(ml|g|gram)$/i.test(s); })[0] || "";
    return {
      type: segs.length > 1 ? segs[0] : "",
      content: segs.filter(function (s) { return /\d\s*%/.test(s); })[0] || "",
      size: size.replace(/(\d)\s*(ml|g)\b/i, "$1 $2").replace(/\bgram\b/i, "g")
    };
  }

  /* ---------------- Köpstation ---------------- */
  var B = { pack: 1, qty: 1, slots: [], busy: false, msg: "", manual: false };

  /* ---------------- Paket (TASK 10B-3) ----------------
     Paketsteg kommer ENDAST ur riktiga paketprodukter i Nyehandel
     (product.is_package) med fast pris, verifierade i varukorg och kassa
     (pris, rader, lagerdrag). Varje paketprodukt läses live ur
     product/state: is_package, köpbar variant och pris -- inget pris
     beräknas och ingen procentregel finns. Nyehandels −15/−20 %-trappa
     per variantrad är legacy (beslut 2026-10-29) och används aldrig.

     Modeller (data, inte UI-fall): same (samma variant × N), strain
     (blandade strains ur produktens egna varianter, en plats per enhet),
     family (strains ur separata produkter i en familj), collection (en av
     varje), threeForTwo. Steg som 1/3/5, 1/3/5/10, 1/5/10, Hela
     kollektionen och 3 för 2 är bara olika rader i datan.

     PACKAGE_PRODUCTS: produkt-id -> [{ kind, qty, packageId, verified }].
     Tom tills paketprodukterna är skapade i admin OCH verifierade; bara
     verified: true visas och kan köpas. Utan dem: ingen paketväljare.

     Granskningsläge (?hz8-pkg-review=1): migreringsplanen (PACKAGE_PLAN,
     ur WooCommerce -- bara modell och stegstruktur, aldrig priser) visas
     spärrad: "Paketprodukt saknas", byggaren med en plats per enhet,
     slutsålda synliga men inte valbara, köpknappen avstängd. */
  var PKG_REVIEW = /[?&]hz8-pkg-review=1/.test(location.search);
  /* TASK 19/20: paketvalet visas i Theme 8-preview eller med
     ?hz8-pkg-pilot=1 (sparas för fliken i sessionStorage så att
     minicarten på andra sidor känner igen raden). Utan preview eller
     pilotflagga är registret tomt. `route` = paketproduktens sida, där
     Nyehandel serverrenderar paketraderna med verkliga pivot_id. */
  /* 2026-12-09, aktivering av Theme 8: paketvalet är PÅ överallt där
     Theme 8 körs, också utan ?preview= (Theme 8 som aktivt tema). Tidigare
     krävdes preview eller ?hz8-pkg-pilot=1; paketsidorna omdirigeras ändå
     alltid till basen, så utan detta gick paketen inte att köpa alls på
     ett aktivt Theme 8. Paketen är aktiva i Nyehandel sedan den skarpa
     övergången (5g-overgang-2026-12-09) och lagerfrågan är beslutad
     (fysisk reserv). Theme 3 kör inte den här koden.
     ?hz8-pkg-pilot=0 stänger av paketvalet för fliken (felsökning),
     ?hz8-pkg-pilot=1 slår på det igen. */
  var PKG_PILOT = (function () {
    var off = /[?&]hz8-pkg-pilot=0/.test(location.search);
    var on = /[?&]hz8-pkg-pilot=1/.test(location.search);
    try {
      if (off) sessionStorage.setItem("hz8-pkg-pilot", "0");
      else if (on) sessionStorage.removeItem("hz8-pkg-pilot");
      else off = sessionStorage.getItem("hz8-pkg-pilot") === "0";
    } catch (e) { }
    return !off;
  })();
  /* TASK 20: display "upsell" = paketet visas som ett eget paketkort
     under den ordinarie köpknappen (egen köpknapp, eget val per plats) i
     stället för som ett steg i "Välj förpackning" -- singelköpet och
     stickybaren lämnas orörda. Samma post-form fungerar för andra
     verifierade flerpack (kind "strain", olåsta rader av basprodukten);
     inga andra produkter är aktiverade. */
  /* TASK 20 v4: alla sex paketartiklar lästa och kontrollerade live
     2026-11-11 (core3-pdp-upsell-2026-11/evidence/probe-packages.json,
     probe-pivots.json): is_package, pris, paketvariant och serverrenderade
     rader (rätt basprodukt, olåsta, antal 1). pivot_id läses ändå alltid
     live ur `route` (loadPivots) -- registret anger bara var. Fortfarande
     Bara i Theme 8-preview eller med ?hz8-pkg-pilot=1: ingen normal synlighet utan separat
     klartecken på lagerfrågan (se lagerspärren nedan). */
  /* TASK 20 v5: EN tabell, alltid laddad: basprodukt -> dess PDP (`home`)
     och dess verifierade paket (`route` = paketets egen produktsida).
     - Paketvalet (PACKAGE_PRODUCTS) byggs ur tabellen i preview eller med
       ?hz8-pkg-pilot=1 (ingen normal synlighet).
     - Paketsidornas omdirigering (packagePageRedirect nedan) använder den
       alltid, så att kunden bara möter paketen via 1/3/5-valet. */
  /* TASK 21: tabellen ligger i 03c-package-table.js (en källa för PDP,
     minicart och kassans genererade CSS). */
  var PACKAGE_TABLE = HZ8.packageTable || {};
  var PACKAGE_PRODUCTS = {};
  if (PKG_PILOT) Object.keys(PACKAGE_TABLE).forEach(function (pid) { PACKAGE_PRODUCTS[pid] = PACKAGE_TABLE[pid].packs; });
  /* Paketsidornas omdirigering (TASK 20 v5): vanlig webbläsarnavigering
     till ett pakets egen produktsida skickas direkt vidare till
     basproduktens PDP (location.replace -- ingen historikpost, bakåt
     fungerar). Med pilotflaggan förväljs paketstorleken (?hz8-pack=N).
     Påverkar INTE loadPivots()/minicarten: de hämtar paketsidans HTML med
     fetch(), där inget JavaScript körs. Ingen serveromdirigering behövs
     (en 301 i Nyehandel skulle bryta pivot-läsningen och därmed köpen).
     ?hz8-pkg-direct=1 visar paketsidan ändå (felsökning). Gäller bara där
     Theme 8 körs -- den skarpa sajten (tema 3) kör inte Theme 8. */
  (function packagePageRedirect() {
    if (/[?&]hz8-pkg-direct=1/.test(location.search)) return;
    var path = location.pathname.replace(/\/+$/, ""), hit = null;
    Object.keys(PACKAGE_TABLE).forEach(function (pid) {
      PACKAGE_TABLE[pid].packs.forEach(function (e) { if (path === e.route || path.indexOf(e.route + "/") === 0) hit = { home: PACKAGE_TABLE[pid].home, qty: e.qty }; });
    });
    if (!hit) return;
    var q = location.search.replace(/^\?/, "").split("&").filter(function (kv) { return kv && !/^hz8-pack=/.test(kv); });
    if (PKG_PILOT) q.push("hz8-pack=" + hit.qty);
    /* Paketsidan målas aldrig (bootmasken släpps annars av 00-bootstrap). */
    document.documentElement.classList.add("hz8-redirecting");
    var css = document.createElement("style");
    css.textContent = "html.hz8-redirecting body{visibility:hidden!important;opacity:0!important}";
    (document.head || document.documentElement).appendChild(css);
    HZ8.redirecting = hit.home;
    location.replace(hit.home + (q.length ? "?" + q.join("&") : "") + location.hash);
  })();
  /* TASK 20: paketstorlekar som INTE är verifierade som Nyehandel-paket
     visas i paketkortet bara i granskningsläget (?hz8-pkg-review=1),
     spärrade (knappen avstängd, inget varukorgsanrop). `ref` = den
     befintliga, importerade produkten (is_package=false, ej köpbar) som
     bär WooCommerce-paketpriset; priset och SKU läses live därifrån.
     Bara variantfamiljer (strains = varianter av en produkt) -- separata
     buds-/haschprodukter kan inte blandas med paketartikeln (Task 19).
     Källa: mixed-pack-feasibility-2026-11/GROUP-MATRIX.json (2026-11-06),
     kontrollerad live 2026-11-11 (core3-pdp-upsell-2026-11/probe-refs). */
  /* Inga förhandsvisade storlekar just nu: alla 3-/5-pack för 255, 260
     och 261 är verifierade paketartiklar (se PACKAGE_PRODUCTS). Formatet
     finns kvar för kommande familjer: { kind, qty, ref } (ref = befintlig
     produkt som bär priset; knappen alltid avstängd). */
  var PACKAGE_PREVIEW = PKG_REVIEW ? {} : {};
  /* Paketets verkliga rader ur Nyehandels serverrenderade paketsida:
     <package-product-variants product-id pivot-id locked-variant quantity>.
     Godkänns bara om raderna är exakt `qty` st, alla olåsta, antal 1 och
     samma produkt som basprodukten -- annars visas inget paketsteg.
     Delas med minicarten (84-cart.js). Resultat: [pivot_id, ...] i ordning. */
  var pivotCache = {};
  function attr(el, n) { return el.getAttribute(n) != null ? el.getAttribute(n) : el.getAttribute(":" + n); }
  function loadPivots(entry, baseId) {
    var key = entry.packageId + "@" + baseId;
    if (pivotCache[key]) return pivotCache[key];
    pivotCache[key] = (entry.route ? fetch(entry.route, { credentials: "same-origin", headers: { Accept: "text/html" } }) : Promise.reject(new Error("route")))
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (html) {
        var doc = new DOMParser().parseFromString(html, "text/html");
        var rows = Array.prototype.map.call(doc.querySelectorAll("package-product-variants, package-product"), function (el) {
          return { tag: el.tagName.toLowerCase(), product: +attr(el, "product-id"), pivot: +attr(el, "pivot-id"), locked: String(attr(el, "locked-variant")) === "true", qty: +(attr(el, "quantity") || 1) };
        });
        var ok = rows.length === +entry.qty && rows.every(function (x) { return x.tag === "package-product-variants" && x.product === +baseId && x.pivot > 0 && !x.locked && x.qty === 1; });
        if (!ok) throw new Error("pivots");
        return rows.map(function (x) { return x.pivot; });
      })
      .catch(function (e) { delete pivotCache[key]; throw e; });
    return pivotCache[key];
  }
  HZ8.packagePivots = loadPivots;
  /* Familjer (WooCommerce "familjebyggare": blandade strains över separata
     produkter). TASK 17: ur WooCommerce HZY_EXTRA.familj 2026-11-03 med
     Nyehandels nya produkt-id efter migreringen (Woo-id -> samma slug och
     SKU HZY-WC-<id>). Medlemmar som är olistade i WooCommerce (Nano11-
     strains som bara säljs i paket) ingår, precis som i Woo-byggaren.
     Nyehandel har ingen familjedata -- registret är en migrerings-
     fallback som genereras av theme8/review/catalog-reconciliation-
     2026-11/registry.mjs (PACKAGE-REGISTRY.json). Medlemmarnas namn och
     lager läses live. */
  var FAMILIES = {
    ms50: { name: "Magic Sauce 50% 5g", members: {
      132: "/sv/products/magic-sauce-buds-yoda-ice-cream-5-gram",
      134: "/sv/products/magic-sauce-buds-magic-farmers-gorilla-cookies-5-gram",
      146: "/sv/products/blommor-magic-sauce-buds-tinky-winki-5-gram",
      152: "/sv/products/magic-sauce-hash-marrakesh-dream-5-gram",
      155: "/sv/products/magic-sauce-buds-samurai-jack-magic-farmers-weed",
      168: "/sv/products/magic-sauce-buds-magic-farmers-sverige-khalifa-kush-5-gram",
      172: "/sv/products/magic-sauce-buds-donny-burger-5g",
      175: "/sv/products/buds-magic-sauce-50-crazy-dog-5-gram",
      188: "/sv/products/magic-sauce-hash-kitkat-5g",
      196: "/sv/products/magic-sauce-hash-charas-5-gram",
      198: "/sv/products/magic-sauce-buds-la-chupacabra-5-gram",
      201: "/sv/products/magic-sauce-buds-titty-sprinkles-5-gram",
      203: "/sv/products/magic-sauce-buds-thca-ersatt-john-lemon-5g",
      221: "/sv/products/magic-sauce-buds-kowa-bunga-5g",
      226: "/sv/products/magic-sauce-buds-london-lobster-ersatt-thc-a",
      228: "/sv/products/magic-sauce-dubai-chocolate-istallet-for-thc-a-hash",
      231: "/sv/products/magic-sauce-buds-grape-gasoline" } },
    nano11: { name: "Nano 11 Buds 5g", members: {
      131: "/sv/products/nano-buds-lemon-purple-5-gram",
      177: "/sv/products/buds-nano11-snow-white-popcorn-5-gram",
      180: "/sv/products/buds-nano11-abacous-5-gram",
      183: "/sv/products/nano11-lemon-sorbet-5-gram",
      187: "/sv/products/nano-buds-raspberry-popcorn-5-gram",
      190: "/sv/products/buds-nano11-crystal-snow-5-gram",
      191: "/sv/products/nano-buds-ersatt-thca-bubba-kush-5g",
      192: "/sv/products/nano-buds-gary-payton-5-gram",
      193: "/sv/products/nano-buds-strawberry-og-5-gram",
      194: "/sv/products/nano-11-buds-thca-substitut-royal-og",
      197: "/sv/products/buds-nanno-11-critical-berries",
      200: "/sv/products/nano-hash-zkittlez-mousse-ersatt-thca-hash",
      206: "/sv/products/nano-11-buds-lemon-mandarine-5g",
      208: "/sv/products/nano-11-buds-orange-zkittlez-5g",
      210: "/sv/products/nano11-buds-godzilla-5g",
      213: "/sv/products/nano11-naranja-popcorn-buds-5g" } },
    highlife: { name: "High Life / El Gringo 5g", members: {
      135: "/sv/products/high-life-white-widow-sativa-buds-5-gram-hero-vapes",
      137: "/sv/products/high-life-hash-malaga-magic-5g",
      139: "/sv/products/high-life-hash-northern-lights-5g",
      148: "/sv/products/el-gringo-hash-strawberry-shortcake-5g",
      204: "/sv/products/high-life-gelato-hero-vapes-core-5g" } }
  };
  /* Stegkod: "3" = 3 st, "9K" = hela kollektionen (9 st), "3F2" = 3 för 2.
     TASK 17: ur WooCommerce HZY_PAKET (paketsteg per basprodukt) med nya
     Nyehandel-id; samma generator som FAMILIES. "same" = samma variant × N
     (Nano11 pre-roll). Magic Sauce 3.0 – 10ml: Woo kallar 3-packet
     "Kollektion" (3 strains, prissatt som 3 för 2) -> "3K". */
  var PACKAGE_PLAN = {
      131: { model: "family", family: "nano11", steps: ["3","5","10"] },
      132: { model: "family", family: "ms50", steps: ["3","5","10"] },
      134: { model: "family", family: "ms50", steps: ["3","5","10"] },
      135: { model: "family", family: "highlife", steps: ["3","5"] },
      137: { model: "family", family: "highlife", steps: ["3","5"] },
      139: { model: "family", family: "highlife", steps: ["3","5"] },
      146: { model: "family", family: "ms50", steps: ["3","5","10"] },
      148: { model: "family", family: "highlife", steps: ["3","5"] },
      152: { model: "family", family: "ms50", steps: ["3","5","10"] },
      155: { model: "family", family: "ms50", steps: ["3","5","10"] },
      165: { model: "same", steps: ["5","10"] },
      168: { model: "family", family: "ms50", steps: ["3","5","10"] },
      172: { model: "family", family: "ms50", steps: ["3","5","10"] },
      175: { model: "family", family: "ms50", steps: ["3","5","10"] },
      177: { model: "family", family: "nano11", steps: ["3","5","10"] },
      180: { model: "family", family: "nano11", steps: ["3","5","10"] },
      183: { model: "family", family: "nano11", steps: ["3","5","10"] },
      187: { model: "family", family: "nano11", steps: ["3","5","10"] },
      188: { model: "family", family: "ms50", steps: ["3","5","10"] },
      190: { model: "family", family: "nano11", steps: ["3","5","10"] },
      191: { model: "family", family: "nano11", steps: ["3","5","10"] },
      192: { model: "family", family: "nano11", steps: ["3","5","10"] },
      193: { model: "family", family: "nano11", steps: ["3","5","10"] },
      194: { model: "family", family: "nano11", steps: ["3","5","10"] },
      196: { model: "family", family: "ms50", steps: ["3","5","10"] },
      197: { model: "family", family: "nano11", steps: ["3","5","10"] },
      198: { model: "family", family: "ms50", steps: ["3","5","10"] },
      200: { model: "family", family: "nano11", steps: ["3","5","10"] },
      201: { model: "family", family: "ms50", steps: ["3","5","10"] },
      203: { model: "family", family: "ms50", steps: ["3","5","10"] },
      204: { model: "family", family: "highlife", steps: ["3","5"] },
      206: { model: "family", family: "nano11", steps: ["3","5","10"] },
      208: { model: "family", family: "nano11", steps: ["3","5","10"] },
      210: { model: "family", family: "nano11", steps: ["3","5","10"] },
      213: { model: "family", family: "nano11", steps: ["3","5","10"] },
      221: { model: "family", family: "ms50", steps: ["3","5","10"] },
      226: { model: "family", family: "ms50", steps: ["3","5","10"] },
      228: { model: "family", family: "ms50", steps: ["3","5","10"] },
      231: { model: "family", family: "ms50", steps: ["3","5","10"] },
      236: { model: "strain", steps: ["3","5","8K"] },
      242: { model: "strain", steps: ["3","5"] },
      252: { model: "strain", steps: ["3K"] },
      254: { model: "strain", steps: ["3","5"] },
      255: { model: "strain", steps: ["3","5","6K"] },
      256: { model: "strain", steps: ["5","10"] },
      257: { model: "strain", steps: ["5","10"] },
      260: { model: "strain", steps: ["3","5"] },
      261: { model: "strain", steps: ["3","5","9K"] },
      262: { model: "strain", steps: ["3","5","9K"] }
  };
  /* Minicarten (84-cart.js, TASK 15) läser SAMMA register -- en källa
     för paketprodukter, migreringsplan och familjer, ingen kopia. */
  HZ8.packageRegistry = { products: PACKAGE_PRODUCTS, plan: PACKAGE_PLAN, families: FAMILIES, review: PKG_REVIEW };
  var PK = { steps: [], upsells: [], plan: null, family: [], loaded: false };
  function stepOf(code, model) {
    var m = String(code).match(/^(\d+)(K|F2)?$/);
    var kind = m[2] === "K" ? "collection" : m[2] === "F2" ? "threeForTwo" : model;
    return { qty: +m[1], kind: kind, review: false };
  }
  function fetchState(id) {
    return fetch("/frontend-api/product/state", { method: "POST", credentials: "same-origin", headers: HZ8.apiHeaders(), body: JSON.stringify({ product_id: +id, variant_ids: [null] }) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  }
  function loadFamily(key) {
    var fam = FAMILIES[key];
    if (!fam) return Promise.resolve();
    return Promise.all(Object.keys(fam.members).map(function (id) {
      return fetchState(id).then(function (d) {
        var P2 = d.product || {}, v = (P2.variants || [])[0];
        return v ? { id: String(id), name: String(P2.name || "").replace(/&amp;/g, "&"), route: fam.members[id], variant: v, ok: HZ8.variantOrderable(v) } : null;
      }, function () { return null; });
    })).then(function (rows) {
      PK.family = rows.filter(Boolean); PK.familyName = fam.name;
      /* Kort namn i byggaren: led som alla medlemmar delar ("Magic Sauce
         50%", "5 gram") tas bort -- kvar blir t.ex. "Buds · Samurai Jack". */
      var parts = PK.family.map(function (m) { return m.name.split(/\s+[-–]\s+/); });
      var common = parts.length > 1 ? parts[0].filter(function (seg) { return parts.every(function (p2) { return p2.indexOf(seg) !== -1; }); }) : [];
      PK.family.forEach(function (m, i) { var rest = parts[i].filter(function (seg) { return common.indexOf(seg) === -1; }); m.short = rest.length ? rest.join(" · ") : m.name; });
    });
  }
  function loadPackages() {
    var pid = readProductId();
    var list = matchesCatalogue(pid) && PACKAGE_PRODUCTS[pid] || [];
    var preview = PACKAGE_PREVIEW[pid] || [];
    /* Förhandsvisad storlek: referensproduktens pris (aldrig köpbar här). */
    var previewRows = Promise.all(preview.map(function (e) {
      return fetchState(e.ref).then(function (d) {
        var P2 = d && d.product, v = P2 && (P2.variants || [])[0];
        if (!P2 || !v || !v.price) return null;
        return { qty: +e.qty, kind: e.kind, ref: e.ref, refSku: v.sku, price: parseKr(v.price.formatted_price), formatted: v.price.formatted_price, verified: false, review: true, display: "upsell" };
      }, function () { return null; });
    }));
    return Promise.all([Promise.all(list.map(function (e) {
      return Promise.all([fetchState(e.packageId), loadPivots(e, pid)]).then(function (res) {
        var d = res[0], P2 = d && d.product, v = P2 && (P2.variants || [])[0];
        if (!P2 || P2.is_package !== true || !v || !HZ8.variantOrderable(v) || !v.price) return null;
        return { qty: +e.qty, kind: e.kind, packageId: e.packageId, variantId: v.id, pivots: res[1], price: parseKr(v.price.formatted_price), formatted: v.price.formatted_price, verified: e.verified === true, review: false, display: e.display || "step" };
      }, function () { return null; });
    })), previewRows]).then(function (both) {
      var rows = both[0], prev = both[1].filter(Boolean);
      var ok = rows.filter(function (x) { return x && x.verified; }).sort(function (a, b) { return a.qty - b.qty; });
      /* Paketkort (TASK 20) hålls utanför förpackningsstegen. Bara
         strainpaket av produktens egna varianter stöds som kort. En
         verifierad storlek ersätter alltid den förhandsvisade. */
      var up = ok.filter(function (x) { return x.display === "upsell" && x.kind === "strain"; });
      PK.upsells = up.concat(prev.filter(function (p) { return p.kind === "strain" && !up.some(function (u) { return u.qty === p.qty; }); }))
        .sort(function (a, b) { return a.qty - b.qty; });
      var steps = ok.filter(function (x) { return x.display !== "upsell"; });
      PK.plan = PACKAGE_PLAN[pid] || null;
      /* Kollektion = en av varje av produktens egna strains i Nyehandel
         (planens antal kommer från WooCommerce och kan skilja -- då
         rapporteras avvikelsen, platserna följer Nyehandels sortiment). */
      if (!ok.length && !PK.upsells.length && PKG_REVIEW && PK.plan) steps = PK.plan.steps.map(function (c) {
        var st = stepOf(c, PK.plan.model); st.review = true;
        if (st.kind === "collection" && S.values.length > 1) { st.plannedQty = st.qty; st.qty = S.values.length; }
        return st;
      });
      /* Stegen visas först när familjens produkter är lästa. */
      var fam = steps.some(function (x) { return x.kind === "family"; }) && PK.plan && PK.plan.family;
      return (fam ? loadFamily(PK.plan.family) : Promise.resolve()).then(function () { PK.steps = steps; });
    }).then(function () { PK.loaded = true; syncStation(); }, function () { PK.loaded = true; });
  }
  /* Steg identifieras av modell + antal (en kollektion kan ha samma antal
     som ett vanligt steg). B.step = vald nyckel, B.pack = dess antal. */
  function stepKey(x) { return x.one ? "1" : x.kind + ":" + x.qty; }
  function currentStep() { return B.step ? PK.steps.filter(function (x) { return stepKey(x) === B.step; })[0] || null : null; }
  function reviewPack() { var c = currentStep(); return !!(c && c.review); }
  packageProfile = function () {
    var real = PK.steps.filter(function (x) { return !x.review; }), plan = PACKAGE_PLAN[readProductId()] || null;
    return { model: plan ? plan.model : null, plannedSteps: plan ? plan.steps : [], verifiedSteps: real.map(function (x) { return x.qty; }),
      status: real.length ? "PASS" : plan ? "BLOCKED" : "none", review: PKG_REVIEW,
      collectionMismatch: PK.steps.filter(function (x) { return x.plannedQty && x.plannedQty !== x.qty; }).map(function (x) { return "plan " + x.plannedQty + " st (WooCommerce), Nyehandel " + x.qty + " strains"; })[0] || null, family: PK.family.map(function (m) { return m.name + (m.ok ? "" : " (slut)"); }) };
  };
  /* Byggarens alternativ: hela sortimentet, slutsålda synliga men inte
     valbara. Familj = familjens produkter, annars produktens varianter. */
  function builderOptions() {
    var c = currentStep();
    if (c && c.kind === "family") return PK.family.map(function (m) { return { id: m.id, name: m.short || m.name, ok: m.ok, stock: m.ok ? stockOf(m.variant) : 0, variant: m.variant }; });
    return S.values.map(function (x) { return { id: x.id, name: x.name, ok: isBuyable(x.variant), stock: stockOf(x.variant), variant: x.variant }; });
  }
  function optName(id) { var o = builderOptions().filter(function (x) { return x.id === id; })[0]; return o ? o.name : valueName(id); }
  /* Antal (utan paket): högst lagret, aldrig fler än 99. */
  function maxQty() { var n = stockOf(currentVariant()); return Math.max(1, Math.min(99, n === Infinity ? 99 : n)); }
  function buyableValues() { return S.values.filter(function (x) { return isBuyable(x.variant); }); }
  /* Ett valt paketsteg styr köpzonen direkt -- även innan byggarens
     alternativ hunnit laddas (då är köpet spärrat, aldrig 1 st i tysthet). */
  function builderActive() { return !!currentStep(); }
  /* Förvald strain fyller alla platser -- men bara tills kunden själv
     ändrat en plats (B.manual); manuella val skrivs aldrig över tyst. */
  function fillSlots(id, force) {
    if (!id || (B.manual && !force)) return;
    B.slots = []; for (var i = 0; i < B.pack; i++) B.slots.push(id);
    if (force) B.manual = false;
  }
  function packState() {
    var size = B.pack;
    var filled = B.slots.filter(Boolean);
    var missing = [];
    B.slots.forEach(function (v, i) { if (!v) missing.push(i + 1); });
    var groups = {};
    filled.forEach(function (v) { groups[v] = (groups[v] || 0) + 1; });
    var distinct = Object.keys(groups);
    return { size: size, done: filled.length, missing: missing, groups: groups, mixed: distinct.length > 1, single: distinct.length === 1 && !missing.length ? distinct[0] : null };
  }
  function stationHtml() {
    /* Lager + betyg på en rad under H1 (Faraoh-referensen). */
    var h = '<div class="hz8-pp__status"><p class="hz8-pp__stock" aria-live="polite"></p><div class="hz8-pp__meta"></div></div>';
    /* Strainsektionen fylls i syncStation (data kan komma efter bygget). */
    h += '<fieldset class="hz8-pp__group hz8-pp__strains" hidden><legend class="hz8-pp__legend"><span class="hz8-pp__legend-text"></span><button type="button" class="hz8-pp__info" aria-expanded="false" aria-controls="hz8-pp-help"><svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true" focusable="false"><circle cx="10" cy="10" r="7.5"/><path d="M10 9v5M10 6.3v.1" stroke-linecap="round"/></svg><span class="hz8-visually-hidden">Vad är en strain?</span></button></legend><p class="hz8-pp__help" id="hz8-pp-help" hidden></p>' +
      /* Karusell: en rad, scroll-snap per kort, pilar vid radens kanter
         (dämpade/inaktiva vid start och slut), ingen autoplay. */
      '<div class="hz8-pp__car"><button type="button" class="hz8-pp__carbtn" data-dir="-1" aria-label="Föregående strains" aria-controls="hz8-pp-tiles">' + ICON.chev + '</button>' +
      '<div class="hz8-pp__tiles" id="hz8-pp-tiles" role="group"></div>' +
      '<button type="button" class="hz8-pp__carbtn" data-dir="1" aria-label="Nästa strains" aria-controls="hz8-pp-tiles">' + ICON.chev + '</button></div>' +
      '<p class="hz8-pp__carstatus" aria-hidden="true"></p></fieldset>';
    h += '<fieldset class="hz8-pp__group hz8-pp__packs" hidden><legend class="hz8-pp__legend">Välj förpackning</legend><div class="hz8-pp__packlist" role="radiogroup" aria-label="Välj förpackning"></div><p class="hz8-pp__pknote" hidden></p></fieldset>';
    /* Byggare: en rad per position (nummer, strain, Ändra). Ingen H2 --
       den hör till köpformuläret, inte sidans kapitelstruktur. */
    h += '<div class="hz8-pp__builder" role="group" aria-labelledby="hz8-pp-builder-title" hidden><div class="hz8-pp__bhead"><button type="button" class="hz8-pp__btoggle" aria-expanded="true" aria-controls="hz8-pp-bslots">' + ICON.box + '<span class="hz8-pp__btoggle-t"></span>' + ICON.chev + '</button><p id="hz8-pp-builder-title" class="hz8-pp__btitle"></p><span class="hz8-pp__count" aria-live="polite"></span><button type="button" class="hz8-pp__fill"></button></div>' +
      '<ol class="hz8-pp__slots" id="hz8-pp-bslots"></ol><p class="hz8-pp__mixnote" hidden></p></div>';
    h += '<div class="hz8-pp__sum"><p class="hz8-pp__total"><span class="hz8-pp__price"></span><del class="hz8-pp__cmp" hidden></del><span class="hz8-pp__unit"></span><span class="hz8-pp__save"></span></p></div>';
    h += '<div class="hz8-pp__buy"><div class="hz8-pp__qty" role="group" aria-label="Antal"><button type="button" class="hz8-pp__qbtn" data-step="-1" aria-label="Minska antalet">−</button><output class="hz8-pp__qval" aria-live="polite">1</output><button type="button" class="hz8-pp__qbtn" data-step="1" aria-label="Öka antalet">+</button></div>' +
      '<button type="button" class="hz8-pp__cta">Lägg i varukorgen</button></div><p class="hz8-pp__msg" role="status" aria-live="polite"></p>';
    var trust = trustItems();
    if (trust.length) h += '<ul class="hz8-pp__trust">' + trust.map(function (t) { return "<li>" + t[0] + (t[2] ? '<a href="' + esc(t[2]) + '">' + esc(t[1]) + "</a>" : "<span>" + esc(t[1]) + "</span>") + "</li>"; }).join("") + "</ul>";
    return h;
  }
  /* Bara butikens verifierade regler (HZ8.commerce) -- inga nya löften,
     ingen transportör/leveranstid (motstridiga uppgifter i butiken). */
  function trustItems() {
    var lines = HZ8.commerce && HZ8.commerce.deliveryLines ? HZ8.commerce.deliveryLines() : [];
    var out = [];
    /* Produkt med författat innehåll (85c) kan be om villkorslänken i
       stället för fraktgränsen (MS 2 ml: fraktvillkoret ska stämmas av
       mot kassan innan det används som trygghetsbevis). */
    var C = authored();
    lines.forEach(function (l) {
      if (/^Fri frakt/.test(l)) out.push(C && C.trust === "terms" ? [ICON.truck, "Leverans och villkor", HZ8.link("/sv/page/kop-och-leveransvillkor")] : [ICON.truck, l]);
      else if (/^Skickas från Sverige/.test(l)) out.push([ICON.flag, l]);
      else if (/^Diskret/.test(l)) out.push([ICON.parcel, l]);
    });
    return out.slice(0, 3);
  }

  function renderMeta(st) {
    var meta = st.querySelector(".hz8-pp__meta");
    var stars = document.querySelector(".product-detail__information .price-features .rating .nh-stars[title]");
    var count = (((document.querySelector(".product-detail__information .price-features .rating") || {}).textContent || "").match(/(\d+)\s*omdöm/) || [])[1];
    var avg = stars ? parseFloat(stars.getAttribute("title").replace(",", ".")) : NaN;
    /* Nyehandels andra betygsmarkup: stjärnrad med procentbredd. */
    var inner = isNaN(avg) && document.querySelector(".product-detail__information .price-features .rating .stars-inner");
    if (inner && inner.style.width) avg = Math.round(parseFloat(inner.style.width) / 20 * 10) / 10;
    /* Använd samma snitt och antal som i den läsbara omdömeslistan. */
    if (S.reviews && S.reviews.length) {
      count = String(S.reviews.length);
      avg = Math.round(S.reviews.reduce(function (a, r) { return a + (+r.rating || 0); }, 0) / S.reviews.length * 10) / 10;
    }
    var html = "";
    /* Betyg som text + riktig ankarlänk till omdömessektionen (bara när
       sektionen finns, dvs. när Nyehandels omdömen faktiskt laddats). */
    if (avg >= 1 && avg <= 5 && +count > 0) {
      var a = avg.toFixed(1).replace(".", ",");
      var jump = !!document.querySelector("#omdomen .hz8-pr");
      var label = count + (+count === 1 ? " omdöme" : " omdömen");
      html = (jump ? '<a class="hz8-pp__rating hz8-pp__revlink" href="#omdomen" aria-label="Läs ' + label + ', betyg ' + a + ' av 5">' : '<span class="hz8-pp__rating">') +
        '<span class="hz8-pp__stars" aria-hidden="true"><span style="width:' + Math.round(avg * 20) + '%"></span></span>' +
        '<span>' + a + '<span class="hz8-visually-hidden"> av 5</span></span><span>' + label + '</span>' + (jump ? '</a>' : '</span>');
    }
    if (meta.__html !== html) { meta.innerHTML = html; meta.__html = html; }
    meta.hidden = !html;
  }

  function syncVariantTiles(st, sf, cur) {
    sf.hidden = S.values.length < 2;
    var sig = S.values.map(function (x) { return x.id + ":" + x.name; }).join("|");
    if (sf.__sig !== sig) {
      sf.__sig = sig;
      sf.querySelector(".hz8-pp__legend-text").textContent = "Välj " + label();
      var tl = sf.querySelector(".hz8-pp__tiles");
      tl.setAttribute("aria-label", "Välj " + label() + ", " + S.values.length + " alternativ");
      /* TASK 26: prefixnamn ("Buds – Yoda Ice Cream") visar strainen som
         namn och formatet i statusraden; övriga namn oförändrade. */
      tl.innerHTML = S.values.map(function (x) { return '<button type="button" class="hz8-pp__tile" aria-pressed="false" data-value="' + esc(x.id) + '"><span class="hz8-pp__tile-name">' + esc(formatPrefix(x.name) ? formatPrefix(x.name)[0] : x.name) + '</span><span class="hz8-pp__tile-stock"></span></button>'; }).join("");
    }
    var help = sf.querySelector(".hz8-pp__help"), ht = strainHelp();
    if (help.textContent !== ht) help.textContent = ht;
    var infoBtn = sf.querySelector(".hz8-pp__info");
    if (infoBtn.hidden !== !ht) { infoBtn.hidden = !ht; if (!ht) { help.hidden = true; infoBtn.setAttribute("aria-expanded", "false"); } }
    var focused = document.activeElement && document.activeElement.classList && document.activeElement.classList.contains("hz8-pp__tile") ? document.activeElement : null;
    st.querySelectorAll(".hz8-pp__tile").forEach(function (b) {
      var x = S.byOption[b.getAttribute("data-value")];
      var out = !isBuyable(x);
      var on = b.getAttribute("data-value") === cur;
      b.setAttribute("aria-pressed", on ? "true" : "false");
      /* Roving tabindex: fokuserat kort (piltangenter) annars valt kort. */
      b.tabIndex = (focused ? b === focused : on) ? 0 : -1;
      b.classList.toggle("is-out", out);
      /* Slutsålda val går att öppna (bevakning + alternativ i lager). */
      b.setAttribute("aria-disabled", out && !S.product ? "true" : "false");
      var s = b.querySelector(".hz8-pp__tile-stock");
      /* Storlek: värdets eget pris (storlekar har egna priser). Övriga:
         lagerstatus. Bara känd status -- före API-svaret ingen rad. */
      var t = out ? "Slut" : !S.product ? "" : variantModel() === "size" && x && x.price ? x.price.formatted_price : "I lager";
      var fp = formatPrefix(valueName(b.getAttribute("data-value")));
      if (fp && t) t = fp[1] + " · " + t;
      if (s.textContent !== t) s.textContent = t;
      b.setAttribute("aria-label", valueName(b.getAttribute("data-value")) + (out ? ", slut i lager" : ""));
    });
    if (!st.querySelector('.hz8-pp__tile[tabindex="0"]')) { var f = st.querySelector(".hz8-pp__tile"); if (f) f.tabIndex = 0; }
    var idx = S.values.map(function (x) { return x.id; }).indexOf(cur);
    var cs = sf.querySelector(".hz8-pp__carstatus"), ct = idx >= 0 ? "Vald " + label() + " " + (idx + 1) + " av " + S.values.length : "";
    if (cs.textContent !== ct) cs.textContent = ct;
    if (sf.__cur !== cur) { sf.__cur = cur; revealSelected(sf, false); }
  }

  /* Strains: en gemensam rullista på alla produkter. Samma val, samma
     native <select> och samma köpflöde som tidigare. */
  function syncStrainPicker(sf, cur) {
    if (!S.picker) {
      sf.classList.add("is-dd");
      sf.querySelector(".hz8-pp__legend-text").textContent = "Välj " + label();
      S.picker = HZ8.strainPicker(sf, { label: "Välj " + label(), pick: pickStrain });
    }
    sf.hidden = false;
    var help = sf.querySelector(".hz8-pp__help"), ht = strainHelp();
    if (help.textContent !== ht) help.textContent = ht;
    sf.querySelector(".hz8-pp__info").hidden = !ht;
    S.picker.sync(strainItems(), cur);
    if (S.product && !S.strip) {
      var media = document.querySelector(".hz8-pp-theatre");
      if (media) S.strip = HZ8.strainStrip(media, strainItems(), { arrow: ICON.arrow, pick: pickStrain });
    }
    if (S.strip) S.strip.sync(cur);
  }
  function pickStrain(id) {
    chooseValue(id);
    B.msg = ""; B.added = false;
    window.setTimeout(syncStation, 60);
  }

  /* En serie där varje strain har en egen produktsida: samma rullista med
     riktiga länkar. En systerprodukt får aldrig gå till chooseValue. */
  function syncPageLinks(sf) {
    var pages = S.pages;
    if (sf.__sig === pages) return;
    sf.hidden = false;
    sf.__sig = pages;
    sf.classList.add("is-dd");
    sf.querySelector(".hz8-pp__legend-text").textContent = "Välj strain";
    sf.querySelector(".hz8-pp__info").hidden = true;
    var here = pages.filter(function (p) { return p.current; })[0];
    S.picker = HZ8.strainPicker(sf, { label: "Välj strain", linked: true });
    S.picker.sync(pages, here && here.id);
    var media = document.querySelector(".hz8-pp-theatre");
    if (!media || media.classList.contains("has-thumbs") || media.querySelector(".hz8-page-thumbs")) return;
    var strip = node("nav", "hz8-page-thumbs");
    strip.setAttribute("aria-label", "Bilder och länkar till sorterna i serien");
    strip.innerHTML = pages.map(function (p) {
      return '<a class="thumb' + (p.current ? ' active' : '') + '" href="' + esc(p.href) + '" title="' + esc(p.name) + '"' +
        (p.current ? ' aria-current="page"' : '') + '><img width="48" height="48" alt="' + esc(p.name) +
        '" src="' + esc(p.img) + '" loading="lazy" decoding="async"></a>';
    }).join("");
    media.classList.add("hz8-has-pages");
    media.appendChild(strip);
    if (HZ8.productArrows) HZ8.productArrows(media, strip, ICON.arrow, true);
    revealTile(strip, strip.querySelector(".active"), false);
  }

  function syncStation() {
    var st = document.querySelector(".hz8-pp");
    if (!st) return;
    if (!S.values.length) domValues();
    settleChoice();
    var v = currentVariant();
    var cur = currentValue();
    renderMeta(st);
    var all = S.values.length ? S.values.map(function (x) { return x.variant; }) : ((S.product && S.product.variants) || [null]);
    var anyBuyable = all.some(isBuyable);
    /* Lager */
    var stock = st.querySelector(".hz8-pp__stock");
    var inStock = buyableValues().length;
    var nativeOut = document.documentElement.classList.contains("hz8-pdp-out");
    var stTxt = !anyBuyable || nativeOut && isBuyable(v) ? "Slutsåld" : isBuyable(v) ? (S.values.length > 1 && S.product && inStock < S.values.length ? "I lager · " + inStock + " av " + S.values.length + " " + labelPlural() : "I lager") : valueName(cur) + " är slut i lager";
    if (stock.textContent !== stTxt) stock.textContent = stTxt;
    stock.classList.toggle("is-out", !isBuyable(v) || nativeOut);
    /* Strainval: bara med minst två strains (en strain = ingen väljare). */
    var sf = st.querySelector(".hz8-pp__strains");
    if (S.pages && S.values.length < 2) syncPageLinks(sf);
    else if (variantModel() === "strain") syncStrainPicker(sf, cur);
    else syncVariantTiles(st, sf, cur);
    if (S.syncSorts) S.syncSorts();
    syncCarousel(sf);
    /* Förpackning: 1 st + riktiga paketsteg (eller spärrad plan i
       granskningsläge). Inget steg -> ingen väljare, bara antal. */
    var steps = PK.steps;
    var packs = st.querySelector(".hz8-pp__packs");
    packs.hidden = !steps.length || !anyBuyable;
    packs.classList.toggle("is-review", steps.some(function (x) { return x.review; }));
    if (B.step && !currentStep()) { B.step = ""; B.pack = 1; }
    if (steps.length) {
      var unit1 = tierUnit(v, 1);
      var stepName = function (x) { return x.kind === "collection" ? "Hela kollektionen" : x.kind === "threeForTwo" ? "3 för 2" : x.qty + " st"; };
      var cards = [{ qty: 1, one: true }].concat(steps);
      var html = cards.map(function (x) {
        var on = stepKey(x) === (B.step || "1"), body, aria;
        if (x.one) { body = '<span class="hz8-pp__pack-qty">1 st</span><span class="hz8-pp__pack-total">' + (unit1 != null ? kr(unit1) : "") + "</span>"; aria = "1 st"; }
        else if (x.review) {
          body = '<span class="hz8-pp__pack-qty">' + esc(stepName(x)) + "</span>" + (x.kind === "collection" ? '<span class="hz8-pp__pack-unit">' + x.qty + " st, en av varje</span>" : "") + '<span class="hz8-pp__pack-missing">Paketprodukt saknas</span>';
          aria = stepName(x) + ", paketprodukt saknas, kan inte köpas än";
        } else {
          var saved = unit1 != null ? x.qty * unit1 - x.price : 0;
          body = '<span class="hz8-pp__pack-qty">' + esc(stepName(x)) + '</span><span class="hz8-pp__pack-total">' + esc(x.formatted) + '</span><span class="hz8-pp__pack-unit">' + kr(x.price / x.qty) + "/st</span>" + (saved >= 0.5 ? '<span class="hz8-pp__pack-save">Spara ' + kr(saved) + "</span>" : "");
          aria = stepName(x) + ", " + x.formatted;
        }
        return '<button type="button" role="radio" class="hz8-pp__pack' + (x.review ? " is-review" : "") + '" data-qty="' + x.qty + '" data-key="' + esc(stepKey(x)) + '" aria-checked="' + on + '" tabindex="' + (on ? 0 : -1) + '" aria-label="' + esc(aria) + '">' + body + "</button>";
      }).join("");
      var list = packs.querySelector(".hz8-pp__packlist");
      if (list.__html !== html) { list.innerHTML = html; list.__html = html; }
      var note = packs.querySelector(".hz8-pp__pknote");
      var nt = packs.classList.contains("is-review") ? "Granskningsläge: paketen kan inte köpas än – paketprodukterna finns inte i Nyehandel." : "";
      if (note.textContent !== nt) note.textContent = nt;
      note.hidden = !nt;
    }
    /* Byte i strainkarusellen fyller platserna så länge kunden inte själv
       ändrat någon plats. */
    if (builderActive() && B.__cur !== cur) { B.__cur = cur; if (isBuyable(v)) fillSlots(cur, false); }
    renderBuilder(st);
    renderUpsells(st, anyBuyable);
    renderSum(st);
    renderCta(st, anyBuyable);
    if (S.updateReport) S.updateReport(st, packMode() || builderActive());
  }

  function renderBuilder(st) {
    var host = st.querySelector(".hz8-pp__builder");
    var on = builderActive();
    host.hidden = !on;
    if (!on) return;
    var size = B.pack;
    var step = currentStep();
    var all = builderOptions(), opts = all.filter(function (o) { return o.ok; });
    var cur = step.kind === "family" ? String(readProductId()) : currentValue();
    var curOpt = all.filter(function (o) { return o.id === cur; })[0];
    if (step.kind === "collection") B.slots = all.map(function (o) { return o.id; }).slice(0, size);
    if (!B.slots.length) fillSlots(curOpt && curOpt.ok ? cur : (opts[0] && opts[0].id), true);
    while (step.kind !== "collection" && B.slots.length < size) B.slots.push(B.manual ? "" : (B.slots[0] || ""));
    B.slots = B.slots.slice(0, size);
    /* Val som inte längre är köpbara töms; aldrig fler av en strain än lagret. */
    if (step.kind !== "collection") B.slots = B.slots.map(function (val) { return val && opts.some(function (o) { return o.id === val; }) ? val : ""; });
    var ps = packState();
    host.classList.toggle("is-review", !!step.review);
    host.querySelector(".hz8-pp__btitle").textContent = step.kind === "collection" ? "Hela kollektionen · " + size + " st" : (step.kind === "family" && PK.familyName ? PK.familyName + " · " : "") + "Ditt " + size + "-pack";
    /* Mobil (V5): byggaren hopfälld som "Bygg ditt N-pack" när paketet är
       komplett med en strain; öppen så fort något kräver ett val. */
    var attention = ps.missing.length > 0 || ps.mixed || B.manual;
    var collapsed = MOBILE.matches && !B.open && !attention;
    host.classList.toggle("is-collapsed", collapsed);
    var tg = host.querySelector(".hz8-pp__btoggle");
    tg.setAttribute("aria-expanded", String(!collapsed));
    tg.querySelector(".hz8-pp__btoggle-t").textContent = "Bygg ditt " + size + "-pack";
    var cnt = host.querySelector(".hz8-pp__count"), t = ps.done + " av " + size + " valda";
    if (cnt.textContent !== t) cnt.textContent = t;
    var fill = host.querySelector(".hz8-pp__fill");
    var curOk = !!(curOpt && curOpt.ok && curOpt.stock >= size) && step.kind !== "collection";
    var ft = "Alla som " + (curOpt ? curOpt.name : "");
    if (fill.textContent !== ft) fill.textContent = ft;
    fill.hidden = !curOk || (ps.single === cur && !ps.missing.length);
    var ol = host.querySelector(".hz8-pp__slots");
    var html = B.slots.map(function (val, idx) {
      var nm = val ? optName(val) : "Välj " + label();
      /* Kollektion: en av varje -- ingen väljare per plats. */
      if (step.kind === "collection") {
        var o0 = all.filter(function (o) { return o.id === val; })[0];
        return '<li class="hz8-pp__slot is-set is-fixed' + (o0 && !o0.ok ? " is-out" : "") + '"><span class="hz8-pp__slotnum" aria-hidden="true">' + (idx + 1) + '</span><span class="hz8-pp__slotname">' + esc(nm) + (o0 && !o0.ok ? " (slut i lager)" : "") + "</span></li>";
      }
      return '<li class="hz8-pp__slot' + (val ? " is-set" : "") + '"><span class="hz8-pp__slotnum" aria-hidden="true">' + (idx + 1) + "</span>" +
        '<span class="hz8-pp__slotname" aria-hidden="true">' + esc(nm) + "</span>" +
        '<span class="hz8-pp__slotedit" aria-hidden="true">' + (val ? "Ändra" : "Välj") + ICON.chev + "</span>" +
        '<select id="hz8-pp-slot-' + idx + '" data-slot="' + idx + '" aria-label="Plats ' + (idx + 1) + " av " + size + ", " + esc(label()) + '">' + '<option value="">Välj ' + esc(label()) + "</option>" +
        all.map(function (o) {
          var used = B.slots.filter(function (x, j) { return x === o.id && j !== idx; }).length;
          var full = o.ok && o.id !== val && used >= o.stock;
          var off = !o.ok || full;
          return '<option value="' + esc(o.id) + '"' + (o.id === val ? " selected" : "") + (off ? " disabled" : "") + ">" + esc(o.name) + (!o.ok ? " (slut i lager)" : full ? " (inga fler i lager)" : "") + "</option>";
        }).join("") + "</select></li>";
    }).join("");
    if (ol.__html !== html) {
      var active = document.activeElement && ol.contains(document.activeElement) ? document.activeElement.getAttribute("data-slot") : null;
      ol.innerHTML = html; ol.__html = html;
      if (active != null) { var again = ol.querySelector('select[data-slot="' + active + '"]'); if (again) again.focus({ preventScroll: true }); }
    }
    var note = host.querySelector(".hz8-pp__mixnote");
    var nt = step.review ? "Granskningsläge: paketet kan inte köpas än. Paketprodukten saknas i Nyehandel." : "";
    if (note.textContent !== nt) note.textContent = nt;
    note.hidden = !nt;
  }

  function renderSum(st) {
    var v = currentVariant();
    var price = st.querySelector(".hz8-pp__price"), unit = st.querySelector(".hz8-pp__unit"), save = st.querySelector(".hz8-pp__save"), cmp = st.querySelector(".hz8-pp__cmp");
    /* Paketval (TASK 20): paketets eget pris, ordinarie överstruket och
       verklig besparing -- bara för verifierade paket. */
    if (packMode()) {
      var ps0 = upSize(), pr0 = upPrices(ps0);
      price.classList.toggle("is-missing", false);
      upSet(price, "textContent", ps0.formatted || "");
      upSet(unit, "textContent", ps0.verified ? "" : "(förhandsvisning)");
      upSet(save, "textContent", pr0.save ? "Spara " + kr(pr0.save) : "");
      cmp.hidden = !pr0.save;
      if (pr0.save) upSet(cmp, "textContent", kr(pr0.ord));
      return;
    }
    var step = builderActive() ? currentStep() : null;
    price.classList.toggle("is-missing", !!(step && step.review));
    if (step) {
      /* Paket: paketproduktens eget pris -- eller inget pris alls när
         paketprodukten saknas (granskningsläge). Aldrig beräknat. */
      var u1 = tierUnit(v, 1);
      var pt = step.review ? "Paketpris saknas" : step.formatted;
      if (price.textContent !== pt) price.textContent = pt;
      var ut = step.review ? "" : "(" + kr(step.price / step.qty) + "/st)";
      if (unit.textContent !== ut) unit.textContent = ut;
      var sv = !step.review && u1 != null && step.qty * u1 - step.price >= 0.5 ? "Spara " + kr(step.qty * u1 - step.price) : "";
      if (save.textContent !== sv) save.textContent = sv;
      cmp.hidden = true;
      return;
    }
    /* Utan paket: valt antal. Summan är det Nyehandels varukorg tar för
       raden (plattformens eget pris för antalet) -- ingen besparing visas. */
    var qty = B.qty, u = tierUnit(v, qty);
    if (u == null) u = parseKr((document.getElementById("product-price") || {}).textContent);
    var priceTxt = u != null ? kr(u * qty) : "";
    if (price.textContent !== priceTxt) price.textContent = priceTxt;
    if (unit.textContent) unit.textContent = "";
    if (save.textContent) save.textContent = "";
    /* Jämförelsepris bara när Nyehandel har ett (rea) -- för 1 st. */
    var hasCmp = qty === 1 && v && v.price && v.price.has_compare_price;
    cmp.hidden = !hasCmp;
    if (hasCmp && cmp.textContent !== v.price.formatted_compare_price) cmp.textContent = v.price.formatted_compare_price;
  }

  function blockReason() {
    if (packMode()) return upSize().verified ? upReason() : packWord(UPS.qty) + " är en förhandsvisning och kan inte köpas.";
    var v = currentVariant();
    if (!builderActive()) return isBuyable(v) ? "" : valueName(currentValue()) + " är slut i lager. Välj en annan " + label() + ".";
    if (reviewPack()) return "Paketet kan inte köpas än – paketprodukten saknas i Nyehandel.";
    if (!builderOptions().some(function (o) { return o.ok; })) return "Inget alternativ i paketet finns i lager.";
    var ps = packState();
    if (ps.missing.length) return "Välj " + label() + " för plats " + ps.missing.join(", ").replace(/, (\d+)$/, " och $1") + ".";
    return "";
  }
  /* Köpstationen äger läget. I den fasta raden står paketstorleken vid priset. */
  function ctaLabel(anyBuyable) {
    if (packMode()) {
      var ps1 = upSize();
      if (!ps1.verified) return packWord(ps1.qty) + " kan inte köpas än";
      if (UPS.busy) return "Lägger till…";
      if (UPS.added) return "Tillagd ✓";
      if (upMissing().length) return "Välj " + labelPlural() + " för alla platser";
      if (upProblems().length) return "Ändra valen – lagret räcker inte";
      if (ps1.formatted) return "Lägg i varukorgen";
      return "Lägg " + packWord(ps1.qty) + " i varukorgen";
    }
    if (B.busy) return "Lägger till…";
    if (B.added) return "Tillagd ✓";
    if (!anyBuyable) return "Slutsåld";
    if (builderActive() && reviewPack()) return "Paket kan inte köpas än";
    if (builderActive() && packState().missing.length) return "Välj alternativ";
    if (!builderActive() && !isBuyable(currentVariant())) return "Slutsåld";
    return "Lägg i varukorgen";
  }
  function renderCta(st, anyBuyable) {
    var cta = st.querySelector(".hz8-pp__cta");
    var buyControls = document.querySelector(".product-detail__information .buy-controls");
    /* Slutsåld (hela produkten eller vald variant): ingen köpknapp, inget
       antal, ingen sticky köpzon -- Nyehandels egen bevakning ("Bevaka")
       visas i stället (TASK 10B-0/10B, R4). */
    /* 83-pdp-purchase.js:s slutsåld-beslut (html.hz8-pdp-out: ingen native
       köpknapp, eller vald variant utan köpbart lager) gäller också här --
       t.ex. när Nyehandel ersatt köpknappen efter att sidan laddats. */
    var nativeOut = document.documentElement.classList.contains("hz8-pdp-out");
    var soldOut = !packMode() && (!anyBuyable || nativeOut || (!builderActive() && !isBuyable(currentVariant())));
    document.documentElement.classList.toggle("hz8-pp-soldout", soldOut);
    var buyRow = st.querySelector(".hz8-pp__buy");
    if (buyRow) buyRow.hidden = soldOut;
    cta.hidden = soldOut;
    if (buyControls) buyControls.classList.toggle("hz8-pp-monitor", soldOut);
    /* Antal: dolt när ett paket styr antalet. */
    var q = st.querySelector(".hz8-pp__qty");
    if (q) {
      q.hidden = builderActive() || packMode();
      if (B.qty > maxQty()) B.qty = maxQty();
      var out = q.querySelector("output"); if (out.textContent !== String(B.qty)) out.textContent = String(B.qty);
      var bs = q.querySelectorAll("button");
      bs[0].disabled = B.qty <= 1; bs[1].disabled = B.qty >= maxQty();
    }
    var reason = blockReason();
    cta.setAttribute("aria-disabled", reason && !(packMode() ? UPS.busy : B.busy) ? "true" : "false");
    /* Spärrat paket (granskningsläge): riktigt avstängd -- inte klickbar,
       inte fokuserbar, inget varukorgsanrop. */
    var blockedPack = (builderActive() && reviewPack()) || (packMode() && !upSize().verified);
    if (cta.disabled !== blockedPack) cta.disabled = blockedPack;
    cta.classList.toggle("is-blocked", !!reason);
    var busy = packMode() ? UPS.busy : B.busy, added = packMode() ? UPS.added : B.added;
    cta.setAttribute("aria-busy", busy ? "true" : "false");
    var lbl = ctaLabel(anyBuyable);
    if (cta.textContent !== lbl) cta.textContent = lbl;
    cta.setAttribute("data-state", busy ? "busy" : added ? "added" : !packMode() && (!anyBuyable || (!builderActive() && !isBuyable(currentVariant()))) ? "soldout" : blockedPack ? "blocked" : reason ? "missing" : "ready");
    // Samma verifierade pris i knappen på dator och bredvid knappen på mobil.
    var pack = packMode() && upSize();
    var note = buyRow.querySelector(".hz8-pack-price");
    if (pack && pack.formatted && cta.getAttribute("data-state") === "ready") {
      if (!note) {
        note = node("div", "hz8-pack-price", '<span></span><strong></strong>');
        note.setAttribute("aria-hidden", "true");
        buyRow.insertBefore(note, cta);
      }
      note.hidden = false;
      upSet(note.firstChild, "textContent", packWord(pack.qty));
      upSet(note.lastChild, "textContent", pack.formatted);
      cta.dataset.total = pack.formatted;
      cta.setAttribute("aria-label", lbl + ", " + packWord(pack.qty) + ", " + pack.formatted);
    } else {
      if (note) note.hidden = true;
      cta.removeAttribute("data-total");
      cta.removeAttribute("aria-label");
    }
    var msg = st.querySelector(".hz8-pp__msg");
    var m = packMode() ? (UPS.msg || (reason && UPS.tried && !blockedPack ? reason : "")) : B.msg || (reason && B.tried ? reason : "");
    if (msg.textContent !== m) msg.textContent = m;
    msg.classList.toggle("is-warn", !!(m && (reason || (packMode() && !UPS.added))));
    syncAlternatives(st, soldOut);
    syncSticky();
  }

  /* Vald variant slut men andra i lager: knapp till första köpbara valet,
     bilder till alla köpbara val och variantens namn på Nyehandels Bevaka.
     Allt härleds ur aktuellt lager. Valen är riktiga variantlänkar; ett
     vanligt klick byter variant på plats, inget läggs i varukorgen. */
  /* Samma skrivning som i rullistan: "Buds – Yoda" -> "Yoda Buds". */
  function strainLabel(name) { return strainParts(name).filter(Boolean).join(" "); }
  function syncAlternatives(st, soldOut) {
    var alts = soldOut && S.product && !isBuyable(currentVariant()) ? buyableValues() : [];
    var nav = document.querySelector(".hz8-pp-alts"), go = document.querySelector(".hz8-pp-altgo");
    var monitor = document.querySelector(".product-detail__information .buy-controls .monitor__button");
    var name = soldOut && S.values.length > 1 ? strainLabel(valueName(currentValue())) : "";
    if (monitor && (monitor.getAttribute("data-hz8-variant") || "") !== name) {
      if (name) monitor.setAttribute("data-hz8-variant", name); else monitor.removeAttribute("data-hz8-variant");
    }
    if (!alts.length) { if (nav) nav.hidden = true; if (go) go.hidden = true; return; }
    if (!nav || !go) {
      nav = node("nav", "hz8-pp-alts"); go = node("a", "hz8-pp-altgo");
      /* Batteritipset (85g) ska ligga kvar direkt efter stationen. */
      var tip = st.nextElementSibling;
      (tip && tip.matches(".hz8-pair") ? tip : st).after(nav, go);
      [nav, go].forEach(function (el) {
        el.addEventListener("click", function (e) {
          var a = e.target.closest("a[data-value]");
          if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
          e.preventDefault();
          chooseValue(a.getAttribute("data-value"));
          B.msg = "";
          window.setTimeout(function () {
            syncStation();
            var cta = st.querySelector(".hz8-pp__cta");
            if (cta && !cta.hidden) cta.focus({ preventScroll: true });
          }, 60);
        });
      });
    }
    var base = location.pathname.replace(/\/+$/, "").replace(/\/\d+$/, "");
    var price = function (x) { return x.variant.price ? x.variant.price.formatted_price : ""; };
    /* Pris bara när det skiljer sig från den valda variantens. */
    var here = currentVariant(), ref = here && here.price ? here.price.formatted_price : "";
    var differs = alts.some(function (x) { return price(x) && price(x) !== ref; });
    var first = alts[0], title = "Välj " + (/^(alternativ)$/.test(label()) ? "ett annat " : "en annan ") + label() + " i lager";
    var html = '<p class="hz8-pp-alts__title">' + esc(title) + '</p><div class="hz8-pp-alts__row">' + alts.map(function (x) {
      var src = variantThumb(x.variant);
      return '<a class="hz8-pp-alts__item" data-value="' + esc(x.id) + '" href="' + esc(base + "/" + x.variant.id) + '">' +
        (src ? '<img alt="" width="58" height="58" decoding="async" src="' + esc(src) + '">' : "") +
        "<span>" + esc(strainLabel(x.name)) + "</span>" + (differs && price(x) ? "<small>" + esc(price(x)) + "</small>" : "") + "</a>";
    }).join("") + "</div>";
    if (nav.__html !== html) { nav.innerHTML = html; nav.__html = html; nav.setAttribute("aria-label", title); }
    nav.hidden = alts.length < 2;
    var text = "Visa " + strainLabel(first.name) + " · " + (differs && price(first) ? price(first) : "I lager");
    if (go.textContent !== text) go.textContent = text;
    go.setAttribute("data-value", first.id);
    go.setAttribute("href", base + "/" + first.variant.id);
    go.hidden = false;
  }

  /* Förval = första köpbara värdet, när Nyehandel förvalt ett slutsålt
     och URL:en inte pekar ut en variant (/products/<slug>/<variant-id>). */
  /* Adressen kunden gick in på. Nyehandel skriver själv in huvudvariantens
     id i adressen efter laddning, så location säger inte vad kunden valde. */
  function landingPath() {
    var nav = window.performance && performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
    try { return nav && nav.name ? new URL(nav.name).pathname : location.pathname; } catch (e) { return location.pathname; }
  }
  /* Temats lagersvar och Nyehandels variantväljare kommer i valfri ordning.
     Förvalet görs en gång, när båda finns; ett val kunden hann göra innan
     väljaren fanns utförs då i stället. */
  function settleChoice() {
    var sel = nativeSelect();
    if (!S.product || !sel || !sel.value) return;
    if (S.pending) { var id = S.pending; S.pending = null; S.settled = true; chooseValue(id); return; }
    if (S.settled) return;
    S.settled = true;
    preferBuyable();
  }
  function preferBuyable() {
    if (!S.values.length || S.chosen || /\/products\/[^/?#]+\/\d+/.test(landingPath())) return;
    if (isBuyable(currentVariant())) return;
    /* Kunden är mitt i ett val: vänta och förvälj bara om listan stängs utan val. */
    if (S.picker && S.picker.isOpen()) { S.picker.onClose = preferBuyable; return; }
    var first = S.values.filter(function (x) { return isBuyable(x.variant); })[0];
    if (first) chooseValue(first.id);
  }
  function chooseValue(id) {
    S.chosen = true; // kundens val skrivs aldrig över av förvalet
    var sel = nativeSelect();
    if (!sel || !sel.value) { S.pending = String(id); return; }
    if (sel.value === String(id)) return;
    sel.value = String(id);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    sel.dispatchEvent(new Event("input", { bubbles: true }));
  }
  function setQty(target) {
    return new Promise(function (resolve) {
      var guard = 0;
      (function step() {
        var input = nativeQty();
        var plus = document.querySelector(".buy-form .amount-input button[aria-label='Öka antalet']");
        var minus = document.querySelector(".buy-form .amount-input button[aria-label='Minska antalet']");
        if (!input || !plus || !minus) return resolve(false);
        var c = parseInt(input.value, 10) || 1;
        if (c === target) return resolve(true);
        if (guard++ > 40) return resolve(false);
        (c < target ? plus : minus).click();
        window.setTimeout(step, 40);
      })();
    });
  }
  function focusFirstMissing() {
    var idx = B.slots.slice(0, B.pack).findIndex(function (s) { return !s; });
    var el = document.querySelector('.hz8-pp__slots select[data-slot="' + (idx < 0 ? 0 : idx) + '"]');
    if (el) { el.scrollIntoView({ behavior: HZ8.reducedMotion && HZ8.reducedMotion() ? "auto" : "smooth", block: "center" }); el.focus({ preventScroll: true }); }
  }
  /* Köp: alltid via Nyehandels egen köpknapp (en variant, antal N). */
  function buy() {
    var st = document.querySelector(".hz8-pp");
    if (packMode()) return buyUpsell();
    if (B.busy) return;
    B.added = false;
    var reason = blockReason();
    if (reason) {
      B.tried = true; B.msg = "";
      syncStation();
      if (builderActive() && packState().missing.length) focusFirstMissing();
      return;
    }
    if (builderActive()) { var step = currentStep(); if (!step || step.review) return; return buyPackage(step); }
    var target = builderActive() ? packState().single : currentValue();
    var qty = builderActive() ? B.pack : B.qty;
    /* Bekräftelse ur Nyehandels egen varukorg (Vuex): "Tillagd" bara när
       antalet faktiskt ökat. Utan store: native-knappens eget flöde. */
    var store = HZ8.store && HZ8.store();
    var countNow = function () { var c = store && store.state && store.state.cart && store.state.cart.cart; return c ? +(c.quantity_count || 0) : null; };
    var before = countNow();
    B.busy = true; B.msg = ""; syncStation();
    if (target && S.values.length) chooseValue(target);
    wait(target && S.values.length ? 350 : 0).then(function () { return setQty(qty); }).then(function (ok) {
      var nb = nativeBuy();
      if (!ok || !nb || nb.disabled) throw new Error("native");
      nb.click();
      var tries = 0;
      return new Promise(function (resolve, reject) {
        (function poll() {
          var now = countNow();
          if (before === null || (now !== null && now > before)) return resolve();
          if (++tries > 30) return reject(new Error("not-added"));
          window.setTimeout(poll, 150);
        })();
      });
    }).then(function () {
      B.busy = false; B.tried = false; B.added = true;
      window.clearTimeout(B.addedT);
      B.addedT = window.setTimeout(function () { B.added = false; syncStation(); }, 2600);
      var what = (qty > 1 ? qty + " st " : "") + (target && S.values.length ? valueName(target) : "");
      B.msg = (what.trim() ? what.trim() + " har" : "Produkten har") + " lagts i varukorgen.";
      syncStation();
      window.setTimeout(function () { B.msg = ""; syncStation(); }, 5000);
    }).catch(function () {
      /* Läs om lagret: tog varan slut under tiden säger köpzonen det i
         stället för "försök igen" (TASK 10B-0-skyddet stoppade köpet). */
      B.busy = false; B.msg = ""; syncStation();
      loadState().then(function () {
        var gone = !isBuyable(target && S.values.length ? S.byOption[target] : currentVariant()) || document.documentElement.classList.contains("hz8-pdp-out");
        B.msg = gone ? (target && S.values.length ? valueName(target) : "Produkten") + " har tagit slut och kunde inte läggas i varukorgen." : "Det gick inte att lägga i varukorgen. Försök igen.";
        syncStation();
      }, function () { B.msg = "Det gick inte att lägga i varukorgen. Försök igen."; syncStation(); });
    });
    if (st) st.setAttribute("data-last", String(qty));
  }

  /* Paket: EN rad i Nyehandels varukorg -- paketproduktens variant med
     valda platser (packageProductVariants), så att Nyehandel sätter
     paketpriset och drar lagret. Bara för steg som verifierats i varukorg
     och kassa (PACKAGE_PRODUCTS verified: true). "Tillagd" först när
     varukorgens antal faktiskt ökat. */
  /* Nyehandels verifierade format (TASK 19, pilot 263): en post per plats
     {id: vald variant, pivot_id: paketradens verkliga pivot_id}. Servern
     slår själv ihop samma variant till en post med antal. Servern svarar
     406 {cart_item_data_is_invalid} på fel produkt/pivot/antal platser och
     kapar antalet till barnvarianternas lager (då ökar korgen inte). */
  function packagePayload(step, variantIds) {
    if (!step.pivots || step.pivots.length !== variantIds.length) return null;
    return { product_variant_id: step.variantId, quantity: 1, meta: { data: { packageProductVariants: variantIds.map(function (vid, i) { return { id: +vid, pivot_id: step.pivots[i] }; }) } } };
  }
  HZ8.packagePayload = packagePayload;
  /* Ett anrop för både förpackningssteg och paketkort: löser först när
     varukorgens antal faktiskt ökat, annars fel med kundtext (userMsg)
     ur serverns besked. Öppnar minicarten vid lyckat köp. */
  function postPackage(step, variantIds, packName) {
    var body = packagePayload(step, variantIds);
    if (!body) { var e0 = new Error("pivots"); e0.userMsg = "Paketet kan inte köpas just nu – paketets platser kunde inte läsas."; return Promise.reject(e0); }
    var store = HZ8.store && HZ8.store();
    var count = function () { var c = store && store.state && store.state.cart && store.state.cart.cart; return c ? +(c.quantity_count || 0) : null; };
    var before = count();
    return fetch("/frontend-api/cart/item", { method: "POST", credentials: "same-origin", headers: HZ8.apiHeaders(), body: JSON.stringify(body) })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (d) {
          if (!r.ok) { var e = new Error(r.status); e.status = r.status; e.data = d || {}; throw e; }
          return store && store.dispatch ? store.dispatch("cart/reload") : null;
        });
      })
      .then(function () { return wait(300); })
      .then(function () {
        if (before !== null && !(count() > before)) { var e = new Error("capped"); e.capped = true; throw e; }
        if (store && store.dispatch) store.dispatch("cart/open");
      })
      .catch(function (e) {
        var d = (e && e.data) || {};
        if (!e.userMsg) e.userMsg = e.capped ? "Lagret räcker inte till ett " + packName + " till med de här valen. Varukorgen är oförändrad."
          : d.cart_item_data_is_invalid ? "Paketvalet godkändes inte av butiken. Välj " + labelPlural() + " igen."
          : d.available != null ? "Det finns inte tillräckligt i lager för det här paketet."
          : "Det gick inte att lägga paketet i varukorgen. Försök igen.";
        throw e;
      });
  }
  function buyPackage(step) {
    if (B.busy || !step || step.review || !step.verified) return;
    var all = builderOptions();
    var rows = B.slots.map(function (id) { var o = all.filter(function (x) { return x.id === id; })[0]; return o && o.ok ? o.variant.id : null; });
    if (rows.some(function (x) { return !x; })) { B.tried = true; syncStation(); return; }
    var packName = (step.kind === "collection" ? "Hela kollektionen" : step.qty + "-pack");
    B.busy = true; B.added = false; B.msg = ""; syncStation();
    postPackage(step, rows, packName).then(function () {
      B.busy = false; B.added = true; B.tried = false; B.msg = packName + " har lagts i varukorgen.";
      window.clearTimeout(B.addedT); B.addedT = window.setTimeout(function () { B.added = false; syncStation(); }, 2600);
      syncStation();
    }, function (e) {
      B.busy = false; B.msg = e.userMsg; syncStation();
      /* Läs om lagret så att byggarens spärrar följer serverns besked. */
      loadState().then(syncStation, function () { });
    });
  }

  /* ================= Lagerspärr för paket (TASK 20 v4) =================
     KLIENTSPÄRR -- ersätter INTE servervalidering. Bakgrund: Nyehandels
     server godtog Tinky Winky × 5 i paket 267 trots lager 3 (2026-11-11),
     så servern kan inte ensam hindra överförsäljning via paket. Spärren:
       - räknar antal per vald variant över alla platser × paketantal,
       - lägger till det som redan ligger i varukorgen (vanliga rader och
         paketdelar ur meta.data.packageProductVariants),
       - jämför med variantens lager (bara spårat lager; always_orderable
         och ospårat räknas som obegränsat),
       - körs live i väljarna OCH färskt (ny product/state + omläst korg)
         direkt före varje varukorgsanrop, på PDP:n och i minicartens
         "Ändra" (84-cart.js via HZ8.packageStock).
     Den kan inte se andra kunders samtidiga köp och skyddar inte mot
     direkta API-anrop -- lagret måste också valideras i Nyehandel/ordern. */
  function cartItemsNow() { var st = HZ8.store && HZ8.store(); var c = st && st.state && st.state.cart && st.state.cart.cart; return (c && c.items) || []; }
  function reservedInCart(items, excludeItemId) {
    var m = {};
    (items || []).forEach(function (it) {
      if (excludeItemId != null && String(it.id) === String(excludeItemId)) return;
      var q = +it.quantity || 0;
      var parts = it.meta && it.meta.data && it.meta.data.packageProductVariants;
      if (Array.isArray(parts) && parts.length) parts.forEach(function (x) { var id = String(x.id || x.product_variant_id); m[id] = (m[id] || 0) + (+x.quantity || 1) * q; });
      else if (it.variant_id != null) { var k = String(it.variant_id); m[k] = (m[k] || 0) + q; }
    });
    return m;
  }
  function variantLabel(v) { return v ? (v.option_values || []).map(function (o) { return o.name; }).join(" · ") : ""; }
  /* Problem för ett paketval: [{id, name, want, stock, inCart, soldOut}]. */
  function stockProblems(variants, slotVariantIds, packQty, reserved) {
    var want = {}, order = [];
    (slotVariantIds || []).forEach(function (id) { if (!id) return; id = String(id); if (!(id in want)) { want[id] = 0; order.push(id); } want[id] += packQty || 1; });
    var out = [];
    order.forEach(function (id) {
      var v = (variants || []).filter(function (x) { return String(x.id) === id; })[0];
      var inCart = reserved[id] || 0;
      if (!v || !HZ8.variantOrderable(v)) { out.push({ id: id, name: variantLabel(v), want: want[id], stock: 0, inCart: inCart, soldOut: true }); return; }
      if (!v.track_inventory || v.always_orderable) return;
      var stock = Math.max(0, v.available_stock || 0);
      if (want[id] + inCart > stock) out.push({ id: id, name: variantLabel(v), want: want[id], stock: stock, inCart: inCart, soldOut: stock === 0 });
    });
    return out;
  }
  function stockMessage(problems, short) {
    return problems.map(function (p) {
      var n = short ? short(p.name) : p.name;
      if (p.soldOut) return n + " är slut i lager.";
      var left = Math.max(0, p.stock - p.inCart);
      if (p.inCart) return n + ": " + p.stock + " kvar i lager och " + p.inCart + " ligger redan i din varukorg – du kan välja högst " + left + " till.";
      return n + ": bara " + p.stock + " kvar i lager – du har valt " + p.want + ".";
    }).join(" ");
  }
  /* Färsk kontroll direkt före varukorgsanropet: nytt lager + omläst korg. */
  function freshStockCheck(baseId, slotVariantIds, packQty, excludeItemId) {
    var st = HZ8.store && HZ8.store();
    var cartReady = st && st.dispatch ? Promise.resolve(st.dispatch("cart/reload")).catch(function () { return null; }) : Promise.resolve();
    return Promise.all([fetchState(baseId), cartReady]).then(function (r) {
      var vs = (r[0] && r[0].product && r[0].product.variants) || [];
      return { variants: vs, problems: stockProblems(vs, slotVariantIds, packQty, reservedInCart(cartItemsNow(), excludeItemId)) };
    });
  }
  HZ8.packageStock = { reserved: function (ex) { return reservedInCart(cartItemsNow(), ex); }, problems: stockProblems, check: freshStockCheck, message: stockMessage };

  /* ================= Paketval (TASK 20) =================
     EN köpmodul: "Välj paket" (1 st | 3-pack | 5-pack ...) och under den
     antingen produktens vanliga strainval (1 st) eller byggaren för valt
     paket. Stationens enda köpknapp (och stickybaren, som speglar den)
     köper det som är valt -- aldrig två byggare eller två köpknappar.
     Storlekar:
       - verifierade (PACKAGE_PRODUCTS display "upsell"): riktig
         Nyehandel-paketartikel med lästa pivot_id, köpbar;
       - förhandsvisade (PACKAGE_PREVIEW, bara ?hz8-pkg-review=1): pris
         ur referensprodukten, märkt "Förhandsvisning", knappen avstängd.
     Växling 3 <-> 5: valda platser behålls i ordning, nya fylls utifrån
     tillgängligt lager. Bilder = Nyehandels egen variantbild. Ordinarie
     pris = summan av platsernas styckpriser. Inga serie- eller produktnamn
     i koden. */
  var NUMWORD = { 2: "två", 3: "tre", 4: "fyra", 5: "fem", 6: "sex", 9: "nio", 10: "tio" };
  var NBH = "‑"; /* hårt bindestreck: "3-pack" bryts aldrig */
  var UPS = { qty: 0, slots: [], busy: false, added: false, tried: false, msg: "" };
  function upSizes() { return PK.upsells || []; }
  function packWord(q) { return q + NBH + "pack"; }
  /* avail = lager minus det som redan ligger i varukorgen (lagerspärren). */
  function upOptions() {
    var res = reservedInCart(cartItemsNow());
    return S.values.map(function (x) {
      var stock = stockOf(x.variant), inCart = x.variant ? res[String(x.variant.id)] || 0 : 0;
      return { id: x.id, name: x.name, ok: isBuyable(x.variant), stock: stock, inCart: inCart, avail: stock === Infinity ? Infinity : Math.max(0, stock - inCart), variant: x.variant };
    });
  }
  function upOpt(id) { return upOptions().filter(function (o) { return o.id === id; })[0] || null; }
  /* En storlek kan bara väljas när platserna faktiskt kan fyllas. */
  function upFillable(qty) {
    var n = 0;
    upOptions().forEach(function (o) { if (o.ok) n += Math.min(o.avail, qty); });
    return !!S.product && S.values.length > 0 && n >= qty;
  }
  function slotVariantIds() { return UPS.slots.map(function (id) { var o = id && upOpt(id); return o && o.variant ? o.variant.id : (id ? "?" + id : ""); }); }
  function upProblems() {
    return S.product ? stockProblems(S.product.variants || [], slotVariantIds(), 1, reservedInCart(cartItemsNow())) : [];
  }
  function shortName(n) { return strainParts(n)[0]; }
  function upSize() { return UPS.qty ? upSizes().filter(function (s) { return s.qty === UPS.qty && upFillable(s.qty); })[0] || null : null; }
  function packMode() { return !!upSize(); }
  /* "Gelato - Indica" -> ["Gelato", "Indica"]; övriga namn oförändrade.
     TASK 26: 5 g-familjebaser har formatet först ("Buds – Yoda Ice Cream",
     "Hasch – KitKat", samma prefixmodell som 02-shared.js läser) ->
     ["Yoda Ice Cream", "Buds"], så att strainnamnet inte kapas i platserna
     och formatet står som undertext. */
  function formatPrefix(name) {
    var pre = String(name || "").match(/^(buds|blommor|hasch|hash)\s*[–—-]\s*(.+)$/i);
    return pre ? [pre[2].trim(), pre[1].charAt(0).toUpperCase() + pre[1].slice(1).toLowerCase()] : null;
  }
  function strainParts(name) {
    var pre = formatPrefix(name);
    if (pre) return pre;
    /* "Crazy Dog (Buds)" -> ["Crazy Dog", "Buds"] (pre-rolls). */
    var par = String(name || "").match(/^(.+?)\s*\((buds|blommor|hasch|hash)\)\s*$/i);
    if (par) return [par[1].trim(), /^ha/i.test(par[2]) ? "Hasch" : "Buds"];
    var m = String(name || "").match(/^(.*?)\s*[-–]\s*(indica|sativa|hybrid)\s*$/i);
    return m ? [m[1].trim(), m[2].charAt(0).toUpperCase() + m[2].slice(1).toLowerCase()] : [String(name || "").trim(), ""];
  }
  function variantThumb(v) {
    if (!v || !v.image_id || !S.product) return "";
    var img = (S.product.images || []).filter(function (i) { return i.id === v.image_id; })[0];
    return img ? img.thumb_url || img.image_url || "" : "";
  }
  /* EN lista för rullista, bildrad och "Strains och analys". ownImg = bilden
     är kopplad till just den strainen och ingen annan. */
  function strainItems() {
    var n = {}, base = HZ8.path(location.href).split("?")[0].replace(/\/\d+$/, "");
    S.values.forEach(function (x) { var i = x.variant && x.variant.image_id; if (i) n[i] = (n[i] || 0) + 1; });
    return S.values.map(function (x) {
      var v = x.variant, sp = strainParts(x.name), img = variantThumb(v);
      return { id: String(x.id), full: x.name, name: sp[0], fmt: sp[1], v: v, ok: v ? isBuyable(v) : null, watch: !!(v && v.watchable),
        img: img, ownImg: !!img && n[v.image_id] === 1, href: v && +v.id > 0 ? HZ8.link(base + "/" + v.id) : "" };
    });
  }
  /* Gemensamt styckpris (alla varianter samma) -- annars null. */
  function commonUnit() {
    var units = upOptions().map(function (o) { return tierUnit(o.variant, 1); });
    return units.length && units.every(function (u) { return u != null && u === units[0]; }) ? units[0] : null;
  }
  /* Byte av paket: behåll valda platser och fyll nya platser med tillgängliga
     strains. Börja med den valda, sedan övriga köpbara i visningsordning. */
  function setPack(q) {
    UPS.msg = ""; UPS.added = false; UPS.tried = false;
    UPS.qty = q;
    if (!q) { UPS.slots = []; return; }
    UPS.slots = UPS.slots.slice(0, q);
    var opts = upOptions(), cur = currentValue();
    var ordered = opts.filter(function (o) { return o.id === cur; }).concat(opts.filter(function (o) { return o.id !== cur; }));
    while (UPS.slots.length < q) {
      var next = ordered.filter(function (o) {
        return o.ok && UPS.slots.filter(function (id) { return id === o.id; }).length < o.avail;
      })[0];
      UPS.slots.push(next ? next.id : "");
    }
  }
  /* Okända val töms. Slutsålda val och val över lagret töms INTE tyst --
     de markeras och spärrar köpet med ett begripligt fel (lagerspärren). */
  function upNormalize(q) {
    var opts = upOptions();
    while (UPS.slots.length < q) UPS.slots.push("");
    UPS.slots = UPS.slots.slice(0, q).map(function (id) { return id && opts.some(function (x) { return x.id === id; }) ? id : ""; });
  }
  function upPrices(size) {
    var same = commonUnit(), sum = 0, ok = true;
    UPS.slots.forEach(function (id) { var o = id && upOpt(id), u = o ? tierUnit(o.variant, 1) : same; if (u == null) ok = false; else sum += u; });
    var ord = ok ? sum : null;
    return { ord: ord, save: size.verified && ord != null && size.price != null && ord - size.price >= 0.5 ? ord - size.price : 0 };
  }
  function upMissing() { var m = []; UPS.slots.forEach(function (v, i) { if (!v) m.push(i + 1); }); return m; }
  function upReason() {
    var m = upMissing();
    if (m.length) return "Välj " + label() + " för plats " + m.join(", ").replace(/, (\d+)$/, " och $1") + ".";
    var pr = upProblems();
    return pr.length ? stockMessage(pr, shortName) : "";
  }
  /* Platser över lagret: de sista platserna med en variant som inte räcker. */
  function overSlots() {
    var over = {}, pr = upProblems();
    pr.forEach(function (p) {
      var allowed = p.soldOut ? 0 : Math.max(0, p.stock - p.inCart), seen = 0;
      UPS.slots.forEach(function (id, i) { var o = id && upOpt(id); if (o && o.variant && String(o.variant.id) === p.id) { seen++; if (seen > allowed) over[i] = true; } });
    });
    return over;
  }
  function upSet(el, prop, v) { if (el[prop] !== v) el[prop] = v; }
  // Flytta vyn enbart vid ett aktivt paketval och håll väljaren synlig.
  function revealPack(st) {
    window.requestAnimationFrame(function () {
      var mod = st.querySelector(".hz8-up"), choice = st.querySelector(".hz8-pp__choice");
      if (!mod || mod.hidden || !choice) return;
      if (!window.matchMedia("(max-width: 1023px)").matches) {
        var cta = st.querySelector(".hz8-pp__cta");
        var gap = cta && cta.getBoundingClientRect().bottom + 16 - window.innerHeight;
        if (gap > 0) window.scrollBy({top: Math.min(gap, Math.max(0, choice.getBoundingClientRect().top - 100)), behavior: reduced() ? "instant" : "smooth"});
        return;
      }
      var buy = st.querySelector(".hz8-pp__buy");
      if (!buy || buy.hidden) return;
      var safe = sticky ? parseFloat(getComputedStyle(sticky).bottom) || 10 : 10;
      var delta = Math.min(buy.getBoundingClientRect().bottom + safe - window.innerHeight,
        choice.getBoundingClientRect().top - 84);
      if (delta > 2) window.scrollBy({top: delta, behavior: reduced() ? "instant" : "smooth"});
    });
  }
  function renderUpsells(st, anyBuyable) {
    var choice = st.querySelector(".hz8-pp__choice"), mod = st.querySelector(".hz8-up");
    if (!upSizes().length) {
      if (choice) choice.remove(); if (mod) mod.remove();
      UPS.qty = 0; st.classList.remove("hz8-pp--pack");
      return;
    }
    var strains = st.querySelector(".hz8-pp__strains");
    if (!choice) {
      choice = node("fieldset", "hz8-pp__group hz8-pp__choice");
      choice.innerHTML = '<legend class="hz8-pp__legend">Välj paket</legend><div class="hz8-pc__list" role="radiogroup" aria-label="Välj paket"></div>';
      strains.parentNode.insertBefore(choice, strains);
      choice.addEventListener("click", function (e) {
        var b = e.target.closest(".hz8-pc");
        if (!b || b.getAttribute("aria-disabled") === "true") return;
        var qty = +b.getAttribute("data-qty");
        if (qty === UPS.qty) return;
        setPack(qty); B.msg = ""; B.added = false; syncStation();
        if (qty) revealPack(st);
      });
      choice.addEventListener("keydown", function (e) {
        var it = e.target.closest(".hz8-pc");
        if (!it || ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"].indexOf(e.key) === -1) return;
        var items = Array.prototype.filter.call(choice.querySelectorAll(".hz8-pc"), function (x) { return x.getAttribute("aria-disabled") !== "true"; });
        var nx = items[(items.indexOf(it) + (e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length];
        e.preventDefault(); nx.click(); window.setTimeout(function () { var again = choice.querySelector('.hz8-pc[data-qty="' + nx.getAttribute("data-qty") + '"]'); if (again) again.focus(); }, 40);
      });
    }
    if (!mod) {
      mod = node("div", "hz8-up");
      mod.setAttribute("role", "group"); mod.setAttribute("aria-labelledby", "hz8-up-t");
      mod.innerHTML = '<div class="hz8-up__top"><p class="hz8-up__title" id="hz8-up-t"></p></div>' +
        '<p class="hz8-up__lede"></p><ol class="hz8-up__slots" role="list"></ol><p class="hz8-up__sum" aria-live="polite"></p><p class="hz8-up__note" hidden></p>';
      strains.parentNode.insertBefore(mod, strains.nextSibling);
      installPackModes(mod);
      mod.addEventListener("change", function (e) {
        var s = e.target.closest("select[data-upslot]");
        if (!s) return;
        UPS.slots[+s.getAttribute("data-upslot")] = s.value; UPS.msg = ""; UPS.added = false; syncStation();
      });
    }
    /* ?hz8-pack=N (från paketsidans omdirigering): förvälj storleken en gång. */
    if (!UPS.paramDone && S.values.length) {
      UPS.paramDone = true;
      var want = +(location.search.match(/[?&]hz8-pack=(\d+)/) || [])[1] || 0;
      if (want && upSizes().some(function (x) { return x.qty === want; }) && upFillable(want)) setPack(want);
    }
    if (UPS.qty && !packMode()) UPS.qty = 0; /* storleken gick inte längre att fylla */
    choice.hidden = !anyBuyable;
    renderChoice(choice);
    var on = packMode();
    st.classList.toggle("hz8-pp--pack", on);
    mod.hidden = !on;
    if (on) renderModule(mod);
    else UPS.editing = false;
  }
  function installPackModes(mod) {
    var modes = node("div", "hz8-modes",
      '<button type="button" data-mode="same">Samma ' + esc(label()) + '</button>' +
      '<button type="button" data-mode="mix">Blanda själv</button>');
    mod.prepend(modes);
    var single = node("label", "hz8-pack-one",
      '<span></span><b>Byt ' + ICON.chev + '</b><select aria-label="Välj samma ' + esc(label()) + ' för hela paketet"></select>');
    modes.after(single);
    single.querySelector("select").addEventListener("change", function (event) {
      var opt = upOpt(event.target.value);
      if (!opt || !opt.ok || opt.avail < UPS.qty) { syncStation(); return; }
      UPS.slots = UPS.slots.map(function () { return opt.id; });
      UPS.msg = ""; UPS.added = false;
      chooseValue(opt.id);
      syncStation();
    });
    mod.addEventListener("click", function (e) {
      var mode = e.target.closest("[data-mode]");
      if (!mode) return;
      if (mode.dataset.mode === "same") {
        var cur = samePackValue(), option = upOpt(cur);
        if (!option || !option.ok || option.avail < UPS.qty) return;
        UPS.slots = UPS.slots.map(function () { return cur; });
        UPS.msg = ""; UPS.added = false;
      }
      UPS.editing = mode.dataset.mode === "mix";
      syncStation();
      if (UPS.editing) revealPack(mod.closest(".hz8-pp"));
    });
  }
  /* Paketkort: 1 st + varje storlek. Pris, styckpris och verklig
     besparing (bara verifierade); förhandsvisning märks tydligt. */
  function renderChoice(choice) {
    var unit = tierUnit(currentVariant(), 1);
    if (unit == null) unit = commonUnit();
    var cards = [{ qty: 0, one: true }].concat(upSizes());
    var oneDetail = nameParts(productName()).size.replace(/ /g, "\u00a0") || "Valfri " + label();
    var html = cards.map(function (s) {
      var on = s.one ? !packMode() : UPS.qty === s.qty && packMode();
      var off = !s.one && !upFillable(s.qty);
      var body;
      if (s.one) body = '<span class="hz8-pc__q">1 st</span><span class="hz8-pc__p">' + (unit != null ? kr(unit) : "") + '</span><span class="hz8-pc__u">' + esc(oneDetail) + "</span>";
      else {
        var same = commonUnit(), save = s.verified && same != null && s.qty * same - s.price >= 0.5 ? s.qty * same - s.price : 0;
        body = '<span class="hz8-pc__q">' + packWord(s.qty) + '</span><span class="hz8-pc__p">' + esc(s.formatted || "") + '</span><span class="hz8-pc__u">' + (s.price != null ? kr(Math.round(s.price / s.qty)) + "/st" : "") + "</span>" +
          (off ? '<span class="hz8-pc__tag">Inte i lager</span>' : !s.verified ? '<span class="hz8-pc__tag is-preview">Förhandsvisning</span>' : save ? '<span class="hz8-pc__save">Spara ' + kr(save) + "</span>" : "");
      }
      var aria = s.one ? "1 st" + (unit != null ? ", " + kr(unit) : "") : packWord(s.qty) + ", " + (s.formatted || "") + (!s.verified ? ", förhandsvisning, kan inte köpas" : "");
      if (s.one) aria += ", " + oneDetail;
      if (!s.one && s.verified && s.price != null) aria += ", " + kr(Math.round(s.price / s.qty)) + " per styck";
      if (save && !off) aria += ", spara " + kr(save);
      return '<button type="button" role="radio" class="hz8-pc' + (s.verified || s.one ? "" : " is-preview") + '" data-qty="' + s.qty + '" aria-checked="' + on + '" tabindex="' + (on ? 0 : -1) + '"' + (off ? ' aria-disabled="true"' : "") + ' aria-label="' + esc(aria) + '">' + body + "</button>";
    }).join("");
    var list = choice.querySelector(".hz8-pc__list");
    if (list.__html !== html) {
      var hadFocus = document.activeElement && list.contains(document.activeElement);
      list.innerHTML = html; list.__html = html;
      if (hadFocus) { var f0 = list.querySelector('[aria-checked="true"]'); if (f0) f0.focus({ preventScroll: true }); }
    }
  }
  /* Ett bildbyte får inte göra om kundens färdigvalda paket. */
  function samePackValue() {
    var first = UPS.slots[0];
    return !UPS.editing && first && UPS.slots.every(function (x) { return x === first; }) ? first : currentValue();
  }
  function syncPackModes(mod, opts, q) {
    var cur = samePackValue(), curOpt = upOpt(cur);
    var enough = !!(curOpt && curOpt.ok && curOpt.avail >= q);
    var same = enough && UPS.slots.every(function (x) { return x === cur; });
    var compact = same && !UPS.editing && !upReason();
    mod.querySelector('[data-mode="same"]').disabled = !enough;
    mod.querySelector('[data-mode="same"]').setAttribute("aria-pressed", String(compact));
    mod.querySelector('[data-mode="mix"]').setAttribute("aria-pressed", String(!compact));
    mod.classList.toggle("is-single", compact);
    var one = mod.querySelector(".hz8-pack-one");
    one.hidden = !compact;
    if (compact) {
      var pick = one.querySelector("select");
      upSet(one.querySelector("span"), "textContent", q + " × " + shortName(curOpt.name));
      var choices = opts.map(function (o) {
        var unavailable = !o.ok || o.avail < q;
        return '<option value="' + esc(o.id) + '"' + (unavailable ? ' disabled' : '') + '>' +
          esc(o.name) + (unavailable ? ' (för få i lager)' : '') + '</option>';
      }).join("");
      if (pick.__choices !== choices) { pick.innerHTML = choices; pick.__choices = choices; }
      pick.value = cur;
    }
    mod.querySelector(".hz8-up__slots").hidden = compact;
  }
  function renderModule(mod) {
    var size = upSize(), q = size.qty;
    upNormalize(q);
    var opts = upOptions(), missing = upMissing(), lbl = label(), lbls = labelPlural();
    mod.classList.toggle("is-preview", !size.verified);
    upSet(mod.querySelector(".hz8-up__title"), "textContent", "Bygg ditt " + packWord(q));
    upSet(mod.querySelector(".hz8-up__lede"), "textContent", "Välj " + (NUMWORD[q] || q) + " " + lbls + " – samma eller olika.");
    syncPackModes(mod, opts, q);
    /* Platser: synlig rad + osynlig native <select> över hela raden. */
    var ol = mod.querySelector(".hz8-up__slots");
    ol.setAttribute("data-n", String(q));
    var over = overSlots();
    var html = UPS.slots.map(function (val, idx) {
      var o = val && upOpt(val), parts = o ? strainParts(o.name) : ["Välj " + lbl, ""], src = o ? variantThumb(o.variant) : "";
      return '<li class="hz8-up__slot' + (val ? " is-set" : " is-empty") + ((UPS.tried && !val) || over[idx] ? " is-warn" : "") + (over[idx] ? " is-over" : "") + '">' +
        '<span class="hz8-up__num" aria-hidden="true">' + (idx + 1) + "</span>" +
        '<span class="hz8-up__img" aria-hidden="true">' + (src ? '<img src="' + esc(src) + '" alt="" width="48" height="48" loading="lazy" decoding="async">' : '<span class="hz8-up__plus"></span>') + "</span>" +
        '<span class="hz8-up__name" aria-hidden="true"><span>' + esc(parts[0]) + "</span>" + (parts[1] ? "<small>" + esc(parts[1]) + "</small>" : "") + "</span>" +
        '<span class="hz8-up__edit" aria-hidden="true">' + (val ? "Byt" : "Välj") + ICON.chev + "</span>" +
        '<select data-upslot="' + idx + '" aria-label="Plats ' + (idx + 1) + " av " + q + ", " + esc(lbl) + '"><option value="">Välj ' + esc(lbl) + "</option>" +
        opts.map(function (x) {
          /* Lagerspärr i väljaren: andra platser + varukorgen räknas in. */
          var used = UPS.slots.filter(function (y, j) { return y === x.id && j !== idx; }).length;
          var full = x.ok && x.id !== val && used >= x.avail;
          var why = !x.ok ? " (slut i lager)" : full ? (x.inCart ? " (inga fler – " + x.inCart + " i varukorgen)" : " (inga fler i lager)") : "";
          return '<option value="' + esc(x.id) + '"' + (x.id === val ? " selected" : "") + ((!x.ok || full) && x.id !== val ? " disabled" : "") + ">" + esc(x.name) + why + "</option>";
        }).join("") + "</select></li>";
    }).join("");
    if (ol.__html !== html) {
      var active = document.activeElement && ol.contains(document.activeElement) ? document.activeElement.getAttribute("data-upslot") : null;
      ol.innerHTML = html; ol.__html = html;
      if (active != null) { var again = ol.querySelector('select[data-upslot="' + active + '"]'); if (again) again.focus({ preventScroll: true }); }
    }
    /* Vad som läggs i korgen: paket, antal, innehåll (totalpriset står
       direkt under, i stationens prisrad). */
    var groups = [], seen = {};
    UPS.slots.forEach(function (id) { if (!id) return; if (!(id in seen)) { seen[id] = groups.length; groups.push([id, 0]); } groups[seen[id]][1]++; });
    var head = "Läggs i varukorgen: " + packWord(q) + ", " + q + " st";
    var stockTxt = !missing.length ? upReason() : "";
    var tail = missing.length || stockTxt ? upReason() : groups.map(function (g) { return g[1] + " × " + strainParts((upOpt(g[0]) || {}).name)[0]; }).join(", ");
    var sum = mod.querySelector(".hz8-up__sum"), sh = "<strong>" + esc(head) + "</strong><span>" + esc(tail) + "</span>";
    if (sum.__html !== sh) { sum.innerHTML = sh; sum.__html = sh; }
    sum.classList.toggle("is-warn", !!((missing.length && UPS.tried) || stockTxt));
    var note = mod.querySelector(".hz8-up__note");
    var nt = size.verified ? "" : "Designförhandsvisning: " + packWord(q) + " finns inte som fungerande paketartikel i Nyehandel och kan inte köpas. Priset " + (size.formatted || "") + " kommer från den importerade produkten " + (size.refSku || "") + " och är inte verifierat.";
    upSet(note, "textContent", nt); note.hidden = !nt;
  }
  function focusFirstUpMissing() {
    var idx = UPS.slots.findIndex(function (s) { return !s; });
    var el = document.querySelector('.hz8-up select[data-upslot="' + (idx < 0 ? 0 : idx) + '"]');
    if (el) { el.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "center" }); el.focus({ preventScroll: true }); }
  }
  function buyUpsell() {
    var size = upSize();
    if (UPS.busy || !size || !size.verified) return;
    UPS.added = false;
    if (upMissing().length) { UPS.tried = true; UPS.msg = ""; syncStation(); focusFirstUpMissing(); return; }
    if (upProblems().length) { UPS.tried = true; UPS.msg = ""; syncStation(); return; }
    var rows = UPS.slots.map(function (id) { var o = upOpt(id); return o && o.variant ? o.variant.id : null; });
    if (rows.some(function (x) { return !x; })) { UPS.tried = true; syncStation(); return; }
    var packName = size.qty + "-pack";
    UPS.busy = true; UPS.msg = ""; syncStation();
    /* Färsk lagerkontroll (lagret kan ha ändrats sedan sidan laddades):
       vid problem skickas INGET till varukorgen. */
    freshStockCheck(readProductId(), rows, 1).then(function (chk) {
      if (chk.problems.length) {
        var e0 = new Error("stock"); e0.userMsg = stockMessage(chk.problems, shortName) + " Varukorgen är oförändrad."; e0.stock = true; throw e0;
      }
      return postPackage(size, rows, packName);
    }).then(function () {
      UPS.busy = false; UPS.added = true; UPS.tried = false; UPS.msg = packName + " har lagts i varukorgen.";
      window.clearTimeout(UPS.addedT); UPS.addedT = window.setTimeout(function () { UPS.added = false; syncStation(); }, 2600);
      window.clearTimeout(UPS.msgT); UPS.msgT = window.setTimeout(function () { if (!UPS.busy && !UPS.added) { UPS.msg = ""; syncStation(); } }, 5000);
      syncStation();
    }, function (e) {
      UPS.busy = false; UPS.msg = e.userMsg; syncStation();
      loadState().then(syncStation, function () { });
    });
  }
  /* Granskningsskripten läser paketvalets läge härifrån. */
  HZ8.packageUpsells = function () {
    var s = upSize();
    return { sizes: upSizes().map(function (x) { return { qty: x.qty, verified: x.verified, price: x.formatted, packageId: x.packageId || null, ref: x.ref || null }; }), selected: s ? s.qty : 1, slots: UPS.slots.slice(), missing: upMissing() };
  };

  /* ---- Strainkarusell ---- */
  function reduced() { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; }
  /* Rulla in ett kort horisontellt (aldrig vertikalt: scrollTo på raden,
     inte scrollIntoView). */
  function revealTile(track, tile, smooth) {
    if (!track || !tile) return;
    var t = track.getBoundingClientRect(), r = tile.getBoundingClientRect(), left = null;
    /* Mål = en snappunkt (kortstart), annars snäpper raden tillbaka och
       kortet blir delvis dolt. Höger: minsta kortstart där kortet ryms. */
    var starts = Array.prototype.map.call(track.children, function (c) { return c.offsetLeft - track.firstElementChild.offsetLeft; });
    var max = track.scrollWidth - track.clientWidth;
    if (r.left < t.left) left = tile.offsetLeft - track.firstElementChild.offsetLeft;
    else if (r.right > t.right + 1) {
      var need = track.scrollLeft + (r.right - t.right) + 2;
      left = starts.filter(function (x) { return x >= need; })[0];
      if (left == null || left > max) left = max;
    }
    if (left !== null) track.scrollTo({ left: left, behavior: smooth && !reduced() ? "smooth" : "auto" });
  }
  function revealSelected(sf, smooth) {
    var track = sf.querySelector(".hz8-pp__tiles");
    revealTile(track, track && track.querySelector('.hz8-pp__tile[aria-pressed="true"], .hz8-pp__tile[aria-current]'), smooth);
  }
  function syncCarousel(sf) {
    var track = sf.querySelector(".hz8-pp__tiles");
    if (!track) return;
    var max = track.scrollWidth - track.clientWidth;
    var atStart = track.scrollLeft <= 2, atEnd = track.scrollLeft >= max - 2;
    sf.querySelectorAll(".hz8-pp__carbtn").forEach(function (b) {
      var off = max <= 2 || (b.getAttribute("data-dir") === "-1" ? atStart : atEnd);
      if (b.disabled !== off) b.disabled = off;
    });
    sf.classList.toggle("is-scrollable", max > 2);
    sf.classList.toggle("is-at-start", atStart);
    sf.classList.toggle("is-at-end", atEnd);
  }
  function bindCarousel(st) {
    var sf = st.querySelector(".hz8-pp__strains"), track = sf.querySelector(".hz8-pp__tiles");
    var raf = 0;
    track.addEventListener("scroll", function () { if (!raf) raf = window.requestAnimationFrame(function () { raf = 0; syncCarousel(sf); }); }, { passive: true });
    window.addEventListener("resize", function () { syncCarousel(sf); revealSelected(sf, false); }, { passive: true });
    sf.addEventListener("click", function (e) {
      var b = e.target.closest(".hz8-pp__carbtn");
      if (!b || b.disabled) return;
      var card = track.querySelector(".hz8-pp__tile");
      var step = card ? (card.getBoundingClientRect().width + 8) * Math.max(1, Math.floor(track.clientWidth / (card.getBoundingClientRect().width + 8)) - 1) : track.clientWidth * .8;
      track.scrollBy({ left: +b.getAttribute("data-dir") * step, behavior: reduced() ? "auto" : "smooth" });
    });
    /* Tangentbord: vänster/höger flyttar fokus, Home/End första/sista,
       Enter/Space väljer (vanlig knapp). */
    track.addEventListener("keydown", function (e) {
      var tile = e.target.closest(".hz8-pp__tile");
      if (!tile) return;
      var tiles = Array.prototype.slice.call(track.querySelectorAll(".hz8-pp__tile"));
      var i = tiles.indexOf(tile), n = null;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") n = tiles[Math.min(tiles.length - 1, i + 1)];
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") n = tiles[Math.max(0, i - 1)];
      else if (e.key === "Home") n = tiles[0];
      else if (e.key === "End") n = tiles[tiles.length - 1];
      if (!n) return;
      e.preventDefault();
      if (!tile.matches("a")) tiles.forEach(function (t) { t.tabIndex = t === n ? 0 : -1; });
      n.focus({ preventScroll: true });
      revealTile(track, n, true);
    });
    track.addEventListener("focusin", function (e) { var t = e.target.closest(".hz8-pp__tile"); if (t) revealTile(track, t, true); });
  }

  function bindStation(st) {
    st.addEventListener("click", function (e) {
      var tile = e.target.closest(".hz8-pp__tile");
      if (tile && tile.hasAttribute("data-value")) {
        if (tile.getAttribute("aria-disabled") === "true") return;
        chooseValue(tile.getAttribute("data-value"));
        B.msg = ""; window.setTimeout(function () { syncStation(); revealTile(tile.parentNode, tile, true); }, 60); return;
      }
      var pack = e.target.closest(".hz8-pp__pack");
      if (pack) {
        var n = +pack.getAttribute("data-qty"), key = pack.getAttribute("data-key") || String(n);
        B.pack = n; B.step = key === "1" ? "" : key; B.msg = ""; B.tried = false;
        B.slots = []; B.manual = false;
        syncStation(); return;
      }
      var qb = e.target.closest(".hz8-pp__qbtn");
      if (qb) { B.qty = Math.max(1, Math.min(maxQty(), B.qty + +qb.getAttribute("data-step"))); B.msg = ""; B.added = false; syncStation(); return; }
      var info = e.target.closest(".hz8-pp__info");
      if (info) { var hp = st.querySelector(".hz8-pp__help"); hp.hidden = !hp.hidden; info.setAttribute("aria-expanded", String(!hp.hidden)); return; }
      if (e.target.closest(".hz8-pp__fill")) { fillSlots(currentValue(), true); B.msg = ""; syncStation(); return; }
      if (e.target.closest(".hz8-pp__cta")) buy();
    });
    st.addEventListener("change", function (e) {
      var s = e.target.closest("select[data-slot]");
      if (!s) return;
      B.slots[+s.getAttribute("data-slot")] = s.value; B.manual = true; B.msg = ""; B.added = false; syncStation();
    });
    /* Piltangenter i radiogrupperna (roving tabindex). */
    st.addEventListener("keydown", function (e) {
      // Paketväljarens egen lyssnare har redan bytt val och ritat om knapparna.
      if (e.defaultPrevented) return;
      var item = e.target.closest('[role="radio"]');
      if (!item || ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"].indexOf(e.key) === -1) return;
      var group = item.parentNode;
      var items = Array.prototype.filter.call(group.querySelectorAll('[role="radio"]'), function (b) { return b.getAttribute("aria-disabled") !== "true"; });
      var i = items.indexOf(item), d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
      var nx = items[(i + d + items.length) % items.length];
      if (!nx) return;
      e.preventDefault(); nx.click(); window.setTimeout(function () { var again = group.querySelector('[data-value="' + nx.getAttribute("data-value") + '"], [data-key="' + nx.getAttribute("data-key") + '"]'); (again || nx).focus(); }, 80);
    });
  }

  /* ---------------- Sticky köpbar (mobil) ----------------
     Spegel av köpstationen, inget eget köpsystem: pris och val läses ur
     stationens state, knappen anropar samma buy() som ordinarie CTA och
     visar samma etikett (ctaLabel). Visas när ordinarie CTA lämnat vyn
     uppåt, döljs över meny, varukorg, sök och andra modala lager. */
  var sticky = null;
  function overlayOpen() {
    if (document.querySelector("#cart-side-wrap.is-active, #hz8MobileDrawer.is-open, .hz8-mobile-drawer.is-open, .hz8-msearch.is-open, #sidebar.is-active, .hz8-psheet.is-open, .modal.is-active")) return true;
    return Array.prototype.some.call(document.querySelectorAll('[aria-modal="true"], dialog[open]'), function (d) {
      if (d.closest("[inert]") || !d.getClientRects().length) return false;
      var cs = getComputedStyle(d); return cs.visibility !== "hidden" && cs.display !== "none" && +cs.opacity > 0;
    });
  }
  function buildSticky() {
    sticky = node("div", "hz8-pp-sticky");
    sticky.setAttribute("role", "region");
    sticky.setAttribute("aria-label", "Snabbköp");
    sticky.innerHTML = '<img class="hz8-pp-sticky__img" alt="" width="44" height="44" hidden>' +
      '<p class="hz8-pp-sticky__sum" id="hz8-sticky-summary"><span class="hz8-pp-sticky__price"></span><span class="hz8-pp-sticky__sel"></span></p>' +
      '<button type="button" class="hz8-pp-sticky__cta" aria-describedby="hz8-sticky-summary">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3 9h18l-2 10a2 2 0 0 1-2 1.5H7A2 2 0 0 1 5 19zM8 9l4-6 4 6M10 13v3.5M14 13v3.5"/></svg>' +
      '<span>Lägg i varukorgen</span></button>';
    sticky.setAttribute("aria-hidden", "true");
    sticky.inert = true;
    document.body.appendChild(sticky);
    sticky.querySelector("button").addEventListener("click", function () {
      var cta = document.querySelector(".hz8-pp__cta");
      if (!cta || cta.hidden) return;
      var state = cta.getAttribute("data-state");
      if ((state === "missing" || state === "blocked") && builderActive()) {
        if (state === "missing") focusFirstMissing();
        else { var b0 = document.querySelector(".hz8-pp__builder"); if (b0) { b0.scrollIntoView({ block: "center", behavior: reduced() ? "auto" : "smooth" }); var s0 = b0.querySelector("select"); if (s0) s0.focus({ preventScroll: true }); } }
        B.tried = true; syncStation(); return;
      }
      if (state === "soldout") {
        /* Vald strain slutsåld: till strainvalet, fokus på valt kort. */
        if (S.picker) { S.picker.button.scrollIntoView({ block: "center", behavior: "auto" }); S.picker.open(); return; }
        var t = document.querySelector('.hz8-pp__tile[aria-pressed="true"]') || document.querySelector(".hz8-pp__tile");
        if (t) { t.scrollIntoView({ block: "center", behavior: reduced() ? "auto" : "smooth" }); t.focus({ preventScroll: true }); }
        return;
      }
      buy();
    });
    /* Visa efter köpdelen eller när ett valt paket skjuter ut knappen. Scroll + rAF i stället för
       IntersectionObserver: ett snabbt hopp förbi knappen (ankare,
       tangentbord, återställd scroll) byter aldrig "synlig"-läget och
       gav då ingen observer-händelse. */
    var sraf = 0;
    var check = function () {
      sraf = 0;
      var cta = document.querySelector(".hz8-pp__cta");
      if (!cta) return;
      var side = ctaSide(cta);
      if (sticky.__side !== side || sticky.__mobile !== window.matchMedia("(max-width: 1023px)").matches) syncSticky();
    };
    window.addEventListener("scroll", function () { if (!sraf) sraf = window.requestAnimationFrame(check); }, { passive: true });
    /* Tangentbordsfokus under baren: flytta upp kontrollen ovanför den
       (Chrome räknar inte scroll-padding vid fokusnavigering). Nästa frame:
       efter browserns egen fokusscroll, som också kan tända baren. */
    document.addEventListener("focusin", function () { window.requestAnimationFrame(uncoverFocus); });
    window.addEventListener("resize", function () { if (!sraf) sraf = window.requestAnimationFrame(check); }, { passive: true });
    check();
    /* Meny/varukorg öppnas via klassbyten -- följ dem (throttlat). */
    var raf = 0;
    new MutationObserver(function () { if (!raf) raf = window.requestAnimationFrame(function () { raf = 0; syncSticky(); }); })
      .observe(document.body, { attributes: true, subtree: true, attributeFilter: ["class", "aria-modal", "open", "inert"] });
    /* Modala lager som tonar ut (t.ex. samtyckesrutan) är fortfarande synliga
       när klassen byts -- kontrollera igen när övergången är klar. */
    document.addEventListener("transitionend", function () { if (!raf) raf = window.requestAnimationFrame(function () { raf = 0; syncSticky(); }); }, { passive: true });
  }
  function uncoverFocus() {
    var el = document.activeElement;
    if (!sticky || !sticky.classList.contains("is-on") || !el || el === document.body || sticky.contains(el)) return;
    // Ett ankarmål kan vara högre än skärmen. Att försöka frilägga
    // hela omdömessektionen avbryter då hoppet till dess rubrik.
    if (el.id === "omdomen") return;
    var r = el.getBoundingClientRect(), top = sticky.getBoundingClientRect().top;
    if (r.bottom > top - 8 && r.top < window.innerHeight) window.scrollBy({ top: r.bottom - top + 16, behavior: "instant" });
  }
  function ctaSide(cta) {
    var bottom = cta.getBoundingClientRect().bottom;
    return bottom <= 0 ? -1 : bottom > window.innerHeight ? 1 : 0;
  }
  function syncSticky() {
    if (!sticky) return;
    var st = document.querySelector(".hz8-pp");
    var cta = st && st.querySelector(".hz8-pp__cta");
    /* Längre ned tar kapitelnavigeringen över platsen -- aldrig båda. */
    sticky.__mobile = window.matchMedia("(max-width: 1023px)").matches;
    sticky.__side = cta ? ctaSide(cta) : 0;
    var outside = sticky.__side < 0 || (sticky.__side > 0 && st.classList.contains("hz8-pp--pack"));
    var show = !!(outside && cta && !cta.hidden && cta.getAttribute("data-state") !== "blocked" && sticky.__mobile && !overlayOpen() && !document.documentElement.classList.contains("hz8-ppnav-deep") && !document.documentElement.classList.contains("hz8-pp-nearfoot") && !document.documentElement.classList.contains("hz8-pp-to-product"));
    if (cta) {
      var docked = show && sticky.__side > 0 && document.activeElement !== cta;
      cta.classList.toggle("is-docked", docked);
      sticky.classList.toggle("is-package", !!cta.dataset.total);
    }
    if (!show && !sticky.classList.contains("is-on")) return;
    if (sticky.classList.contains("is-on") !== show) {
      sticky.classList.toggle("is-on", show);
      sticky.setAttribute("aria-hidden", show ? "false" : "true");
      sticky.inert = !show;
      if (show) uncoverFocus();
    }
    document.documentElement.classList.toggle("hz8-pp-sticky-on", show);
    if (!st) return;
    var p = st.querySelector(".hz8-pp__price").textContent;
    var pe = sticky.querySelector(".hz8-pp-sticky__price"); if (pe.textContent !== p) pe.textContent = p;
    /* Produktens riktiga huvudbild som miniatyr (dekorativ). */
    var main = document.querySelector("#product-slides .slide.active img") || document.querySelector("#product-slides img"), im = sticky.querySelector(".hz8-pp-sticky__img"), src = main && (main.currentSrc || main.src);
    if (src && im.getAttribute("src") !== src) { im.src = src; im.hidden = false; }
    /* Val: strain och paket ur stationens state (ingen egen tolkning). */
    var parts = [];
    if (packMode()) parts.push(packWord(UPS.qty));
    else {
      /* Författade PDP:er (85c) med formatprefix ("Buds – Yoda Ice Cream"):
         bara strainnamnet, som på 2 ml-referensen -- annars trycks
         knappen till två rader på mobil. Övriga PDP:er oförändrade. */
      if (S.values.length > 1 && !(builderActive() && packState().mixed)) { var vn = valueName(builderActive() && packState().single ? packState().single : currentValue()); parts.push(strainParts(vn)[0]); }
      if (builderActive() ? B.pack > 1 : B.qty > 1) parts.push((builderActive() ? B.pack : B.qty) + " st");
    }
    var sel = parts.join(" · "), se = sticky.querySelector(".hz8-pp-sticky__sel");
    if (se.textContent !== sel) se.textContent = sel;
    var b = sticky.querySelector("button");
    var state = cta.getAttribute("data-state") || "ready";
    var caption = b.querySelector("span");
    var text = packMode() && state === "ready" ? "Lägg i varukorgen" : cta.textContent;
    if (caption.textContent !== text) caption.textContent = text;
    /* "Välj alternativ" är en handling (för till väljaren) -- inte inaktiv.
       "Slutsåld" ser inaktiv ut men leder ändå till strainvalet. */
    b.setAttribute("aria-disabled", /^(soldout|blocked)$/.test(cta.getAttribute("data-state")) ? "true" : "false");
    b.setAttribute("aria-busy", cta.getAttribute("aria-busy") || "false");
    b.setAttribute("data-state", state);
  }

  /* ---------------- Produktteater ---------------- */
  function buildTheatre() {
    var media = document.querySelector(".product-detail__media");
    if (!media || media.classList.contains("hz8-pp-theatre")) return;
    media.classList.add("hz8-pp-theatre");
    /* TASK 17B: bildtypen (transparent/white/embedded/environment) sätts av
       det gemensamma bildsystemet (03a-product-media.js) för den aktiva
       bilden -- scenens R2A/R2B styrs av den i 96-product-media.css. */
    if (HZ8.productMedia) HZ8.productMedia.sync(media, media.querySelector("#product-slides .slide img"));
    var thumbs = media.querySelectorAll("#product-thumbnails .thumb");
    media.classList.toggle("has-thumbs", thumbs.length > 1);
    /* TASK 17B: det oskarpa "ekot" av bilden bakom den skarpa är borttaget
       -- det gav en brun slöja runt inbakade bakgrunder. Scenens djup
       kommer nu bara ur de godkända botaniska assetsen. */
    /* Trasig/saknad bild: neutral brunn med samma mått (ingen ersättningsbild). */
    media.querySelectorAll("#product-slides img").forEach(function (img) {
      var mark = function () { media.classList.add("hz8-pp-img-broken"); };
      img.addEventListener("error", mark);
      if (img.complete && !img.naturalWidth) mark();
    });
    if (HZ8.productShadow) HZ8.productShadow(media);
    if (thumbs.length > 1) {
      var row = media.querySelector("#product-thumbnails");
      row.setAttribute("role", "group");
      row.setAttribute("aria-label", "Produktbilder");
      /* Strainprodukter får pilar och markering av strainraden (85i) när
         varianterna är lästa. Misslyckas läsningen används den här. */
      if (variantModel() !== "strain") HZ8.productArrows(media, row, ICON.arrow, false);
      else S.nativeArrows = function () { HZ8.productArrows(media, row, ICON.arrow, false); };
      /* Nyehandels galleri byter klass även när sidan saknar valbara
         varianter. Den globala innehållsbevakningen ser inte det bytet. */
      new MutationObserver(syncThumbs).observe(row, {
        subtree: true, attributes: true, attributeFilter: ["class"]
      });
      syncThumbs();
      thumbs.forEach(function (t, i) {
        t.setAttribute("role", "button");
        t.tabIndex = 0;
        t.setAttribute("aria-label", "Visa bild " + (i + 1) + " av " + thumbs.length);
        t.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); t.click(); } });
      });
    }
  }
  function syncThumbs() {
    document.querySelectorAll(".hz8-pp-theatre #product-thumbnails .thumb").forEach(function (t) {
      var active = t.classList.contains("active");
      if (String(active) === t.getAttribute("aria-pressed")) return;
      t.setAttribute("aria-pressed", String(active));
      if (active) revealTile(t.parentNode, t, false);
    });
  }

  /* ---------------- Under köpet (PDP facit V5) ----------------
     Läsordning: Kort om produkten (köpdelens vänstra kolumn, under
     bilden) -> fyra SEO-säkra <details> (innehållet i DOM från start,
     fungerar utan JS) -> Passar till -> Omdömen -> Liknande produkter ->
     kategorier -> Kundservice. Statiska plattformsnoder (produkttexten,
     Liknande produkter, kategorier, kundservice) flyttas; Vue-ägda
     komponenter (accordion, native recensioner) lämnas orörda och döljs. */
  function productName() { return ((document.querySelector(".product-detail__information h1") || {}).textContent || (S.product && S.product.name) || "").replace(/ /g, " ").trim(); }
  /* Specifikationer: produkttextens egna rader i originalordning. Bara det
     som saknas där läses ur produktnamnet (halt, mängd, produkttyp). */
  function specFacts(rows) {
    var np = nameParts(productName()), has = function (re) { return rows.some(function (r) { return re.test(r[0]); }); };
    var brand = ((document.querySelector(".product-detail__information .brand a") || {}).textContent || "").trim().toLowerCase();
    var out = rows.filter(function (r) { return !/^(varumärke|tillverkare|producent|märke)$/i.test(r[0]) || r[1].trim().toLowerCase() !== brand; });
    if (np.type && !/\d/.test(np.type) && np.type.toLowerCase() !== brand && !has(/produkttyp|^typ$|format/i)) out.unshift(["Produkttyp", np.type]);
    if (np.content && !has(/cannabinoid|innehåll\b|halt|cbd|thc|cbn|cbg/i)) out.push(["Cannabinoid", np.content]);
    if (np.size && variantModel() !== "size" && !has(/mängd|volym|vikt|storlek/i)) out.push([/g$/i.test(np.size) ? "Vikt" : "Volym", np.size]);
    return out;
  }
  var MOBILE = window.matchMedia("(max-width: 767px)");
  function deliveryHtml() {
    var R = HZ8.commerce && HZ8.commerce.rules, lines = HZ8.commerce && HZ8.commerce.deliveryLines ? HZ8.commerce.deliveryLines() : [];
    var free = lines.filter(function (l) { return /^Fri frakt/.test(l); })[0], fee = lines.filter(function (l) { return /frakt under/.test(l); })[0];
    var se = lines.some(function (l) { return /Sverige/.test(l); });
    var items = [];
    /* Nästa informationsnivå efter köpstationens korta rader: samma
       verifierade regler (HZ8.commerce, köp- och leveransvillkoren), inga
       nya löften eller leveranstider. */
    var ship = (free && R ? "Fraktfritt från " + R.freeShippingFrom + " kr" + (fee && R.shippingFee ? ", annars " + R.shippingFee + " kr." : ".") : "") + (se ? (free ? " " : "") + "Vi skickar från Sverige och levererar endast inom Sverige." : "");
    if (ship) items.push(["truck", "Frakt och leverans", ship]);
    if (lines.some(function (l) { return /^Diskret/.test(l); })) items.push(["parcel", "Förpackning", "Paketet är diskret förpackat."]);
    items.push(["ret", "Retur", "14 dagars ångerrätt enligt distansavtalslagen. Returfrakten betalas av kunden."]);
    return '<ul class="hz8-acc__del">' + items.map(function (r) { return '<li><span class="hz8-acc__delico">' + ICON[r[0]] + "</span><div><h3>" + esc(r[1]) + "</h3><p>" + esc(r[2]) + "</p></div></li>"; }).join("") + "</ul>" +
      '<p class="hz8-acc__links"><a href="' + esc(HZ8.link("/sv/page/kop-och-leveransvillkor")) + '">Köp- och leveransvillkor</a><a href="' + esc(HZ8.link("/sv/page/faq")) + '">Vanliga frågor</a></p>';
  }
  /* Produkttextens egna rubriker hamnar under H2 Produktfakta: en nivå
     ned (h2 -> 3, h3 -> 4). Rubriken som bara upprepar produktnamnet
     ("Beskrivning av <namn>") döljs. */
  function adoptDescription(article, intro) {
    var name = productName().toLowerCase();
    article.querySelectorAll("h1, h2, h3, h4, h5").forEach(function (h) {
      var t = h.textContent.replace(/\s+/g, " ").trim().toLowerCase();
      if (/^beskrivning av /.test(t) && t.indexOf(name.slice(0, 12)) !== -1) { h.hidden = true; return; }
      var lv = +h.tagName.charAt(1);
      h.setAttribute("role", "heading"); h.setAttribute("aria-level", lv <= 2 ? "3" : "4");
    });
    /* Ingressen står överst i Produktfakta; samma stycke i den långa
       texten tas bort (texten finns kvar i DOM, en gång). */
    if (intro) {
      var norm = function (el) { return el.textContent.replace(/\s+/g, " ").trim(); };
      var paras = Array.prototype.map.call(intro.matches("p") ? [intro] : intro.querySelectorAll("p"), norm).filter(Boolean);
      article.querySelectorAll("p").forEach(function (p) { if (paras.indexOf(norm(p)) !== -1) p.remove(); });
      var heads = Array.prototype.map.call(article.querySelectorAll("h1, h2, h3, h4"), norm);
      intro.querySelectorAll("h1, h2, h3, h4, h5").forEach(function (h) { if (heads.indexOf(norm(h)) !== -1) { h.hidden = true; h.setAttribute("aria-hidden", "true"); } });
      intro.querySelectorAll("br").forEach(function (br) { br.remove(); });
    }
  }
  function specRows(article) {
    var rows = [], seen = {};
    article.querySelectorAll("li").forEach(function (li) {
      var strong = li.querySelector("strong, b"); if (!strong) return;
      var lab = strong.textContent.replace(/[:：]\s*$/, "").trim(), val = li.textContent.replace(strong.textContent, "").replace(/^\s*[:：-]\s*/, "").trim();
      if (lab && val && lab.length < 40 && val.length < 140 && !seen[lab.toLowerCase()]) { seen[lab.toLowerCase()] = 1; rows.push([lab, val]); }
    });
    return rows;
  }
  /* Produkttextens "Produktinformation:"-lista visas som fakta/innehåll --
     listan (och dess etikett) döljs i texten när varje rad blivit en
     faktarad, annars samma uppgifter två gånger. */
  function hideSpecList(article) {
    article.querySelectorAll("ul, ol").forEach(function (list) {
      var lis = list.querySelectorAll(":scope > li");
      if (!lis.length || Array.prototype.some.call(lis, function (li) { return !li.querySelector("strong, b"); })) return;
      list.hidden = true;
      var prev = list.previousElementSibling;
      while (prev && prev.tagName === "BR") prev = prev.previousElementSibling;
      if (prev && /^(produktinformation|specifikationer|fakta)\s*:?$/i.test(prev.textContent.trim())) prev.hidden = true;
    });
  }
  /* Kort om produkten: de första meningarna ur den verifierade ingressen
     (hela stycket står överst i Produktfakta) -- aldrig klippt mitt i en
     mening, ingen fade.
     Meningarna delas från textens början och bara vid . ! ? följt av
     blanksteg och versal (eller textslut). Punkt inne i ett ord/tal
     ("Magic Sauce 3.0", "1.5 g") och vanliga förkortningar ("t.ex.",
     "ca.") är aldrig en meningsgräns. Inget tecken hoppas över: utdraget
     är alltid ett exakt prefix av texten. */
  var ABBR = /(?:^|[\s(])(?:t\.ex|bl\.a|m\.m|m\.fl|o\.s\.v|d\.v\.s|osv|dvs|ca|inkl|exkl|resp|ev|st|kl|nr|tex|ex|obs|jfr)\.$/i;
  function sentences(text) {
    var t = String(text || "").replace(/\s+/g, " ").trim();
    var out = [], start = 0, re = /[.!?]+(?=\s+["'”»(]?[A-ZÅÄÖÉ0-9]|\s*$)/g, m;
    while ((m = re.exec(t))) {
      var end = m.index + m[0].length;
      if (m[0] === "." && ABBR.test(t.slice(start, end))) continue;
      out.push(t.slice(start, end).trim());
      start = end;
    }
    if (start < t.length && t.slice(start).trim()) out.push(t.slice(start).trim());
    return out;
  }
  function excerpt(text) {
    var parts = sentences(text);
    if (!parts.length) return "";
    var out = parts[0];
    for (var i = 1; i < parts.length; i++) { if ((out + " " + parts[i]).length > 200) break; out += " " + parts[i]; }
    return out;
  }
  /* Produkter utan egen FAQ-familj (85f): butikens egna publicerade svar ur
     /sv/page/faq, ordagrant, plus de två köpsvar som gäller alla varor.
     Frågor om labb, THC och laglighet bara för cannabinoidprodukter. */
  function storeFaq(goods) {
    var pick = (goods ? [/labbtestade/i, /THC-halten/i, /lagliga i Sverige/i] : []).concat([/Hur snabbt/i, /diskret/i, /åldersgräns/i]);
    var common = HZ8.pdpFaq && HZ8.pdpFaq.common ? HZ8.pdpFaq.common : [];
    return fetch(HZ8.link("/sv/page/faq"), { credentials: "same-origin" }).then(function (r) { return r.ok ? r.text() : ""; }).then(function (html) {
      var doc = new DOMParser().parseFromString(html || "", "text/html");
      var all = Array.prototype.slice.call(doc.querySelectorAll("details"));
      return pick.map(function (re) { return all.filter(function (d) { var q = d.querySelector("summary"); return q && re.test(q.textContent); })[0]; }).filter(Boolean).map(function (d, i) {
        var clean = (d.querySelector(".nh-faq__a") || d).cloneNode(true), q2 = clean.querySelector("summary"); if (q2) q2.remove();
        /* Bara text, <strong> och riktiga länkar följer med. */
        clean.querySelectorAll("*").forEach(function (el) { if (!/^(STRONG|B|A|EM|BR)$/.test(el.tagName)) el.replaceWith.apply(el, el.childNodes); else Array.prototype.slice.call(el.attributes).forEach(function (at) { if (!(el.tagName === "A" && at.name === "href")) el.removeAttribute(at.name); }); });
        return { key: "s" + i, q: d.querySelector("summary").textContent.replace(/\s+/g, " ").trim(), a: clean.innerHTML.replace(/\s+/g, " ").trim() };
      });
    }).catch(function () { return []; }).then(function (list) {
      return list.concat(common.map(function (c, i) { return { key: "c" + i, q: c.q, a: c.a }; }));
    });
  }

  /* Butikens egen bästsäljarlista: reserv när produkten saknar format,
     serie och varumärke att hämta liknande varor från. */
  function bestsellerCards() {
    if (!HZ8.bestsellerSource) return Promise.resolve([]);
    return HZ8.fetchPage("/sv/page/vara-bastsaljare", HZ8.bestsellerSource).then(function (bs) {
      var src = bs.cat ? "/sv/categories/" + bs.cat : bs.source;
      if (!src) return [];
      if (!bs.fixed) src += (src.indexOf("?") === -1 ? "?" : "&") + "sort=popular";
      return HZ8.fetchPage(src, HZ8.categoryCards);
    }).catch(function () { return []; });
  }

  /* Produktens plats i katalogkartan ur dess egna kategorilänkar:
     format (Alla Vapes, Alla Carts ...) och serie (seriehubb eller serie x
     format). Formatet kommer i första hand ur formatlänken, annars ur en
     serie x format-länk. Seriedestinationen är katalogkartans etablerade
     route för serie + format -- även när den är en filtrerad formatsida
     (t.ex. Magic Sauce Carts = Alla Carts filtrerad på serien). Legacy-
     serier (HZ8.catalog.discoverable) och påhittade destinationer används
     aldrig. Aldrig ur produktnamnet. */
  function productContexts() {
    var formats = {}, series = {}, comboFormats = [];
    if (!HZ8.catalog) return { formats: [], series: null, format: null, route: null };
    document.querySelectorAll(".related-categories a[href]").forEach(function (a) {
      var c = HZ8.catalog.contextFor(a.href);
      if (!c) return;
      if (c.type === "format" && c.format) formats[c.format.key] = c.format;
      if (c.type === "combo" && c.format) comboFormats.push(c.format);
      if ((c.type === "combo" || c.type === "series-hub") && c.series && HZ8.catalog.discoverable(c.series)) series[c.series.name] = c.series;
    });
    var fmts = Object.keys(formats).map(function (k) { return formats[k]; });
    var format = fmts[0] || comboFormats[0] || null;
    var names = Object.keys(series);
    var s = names.length === 1 ? series[names[0]] : null; // flera serier = ingen säker serie
    var route = s && format && s.routes[format.key] ? s.routes[format.key] : null;
    return { formats: fmts, series: s, format: format, route: route };
  }
  function family() {
    var id = readProductId();
    return matchesCatalogue(id) && HZ8.pdpFaq && HZ8.pdpFaq.family(id) || null;
  }
  /* Första riktiga stycket, rad för rad: en rubrikrad utan punkt som bara
     skiljs med <br> får inte klistras ihop med meningen efter. */
  function leadText(p) {
    var c = p.cloneNode(true);
    c.querySelectorAll("br").forEach(function (b) { b.replaceWith("\n"); });
    c.querySelectorAll("a,button").forEach(function (a) { if (/^läs mer/i.test(a.textContent.trim())) a.remove(); });
    var rows = c.textContent.split("\n").map(function (t) { return t.replace(/\s+/g, " ").trim(); }).filter(Boolean);
    while (rows.length > 1 && !/[.!?:]$/.test(rows[0])) rows.shift();
    return excerpt(rows.join(" "));
  }

  /* Innehållsposten för en produkt utan författad text (85c). Allt räknas
     fram ur produktens egna uppgifter: korttext, specifikationsrader,
     variantmodell, kategorier och varumärke. Inga produkt-ID:n och ingen ny
     produkttext -- en ny import får samma sida utan kodändring. */
  function defaultRecord() {
    var fam = family(), ctx = productContexts(), np = nameParts(productName());
    var fixed = fam && HZ8.pdpContent && HZ8.pdpContent.families && HZ8.pdpContent.families[fam.key];
    var short = document.querySelector(".product-detail__information .short-description");
    var article = document.querySelector("#product-information article.product-description");
    var firstP = function (root) { return root ? Array.prototype.filter.call(root.querySelectorAll("p"), function (p) { return p.textContent.trim().length > 40; })[0] || null : null; };
    var lead = firstP(short) || firstP(article);
    if (fixed && fixed.repair) lead = fixed.repair(productName(), lead, article, firstP);
    /* Uppradade "Etikett: värde" är specifikationer, ingen ingress. */
    var listy = function (t) { return /^(produktinformation|specifikation)/i.test(t) || (t.match(/[A-ZÅÄÖ][a-zåäö-]+(?: [a-zåäö-]+)?:/g) || []).length > 2; };
    var teaser = lead ? leadText(lead) : "";
    if (listy(teaser)) {
      var prose = Array.prototype.filter.call(article ? article.querySelectorAll("p") : [], function (p) { var t = p.textContent.trim(); return t.length > 60 && /[.!?]/.test(t) && !listy(t); })[0];
      teaser = prose ? leadText(prose) : "";
    }
    /* Korttext som inte står i den långa texten får inte försvinna. */
    if (article && lead && !article.contains(lead)) {
      /* Korttexten är ofta samma text, avkortad och utan radbrytningar.
         Bara meningar som verkligen saknas i den långa texten räknas. */
      var norm = function (t) { return t.toLowerCase().replace(/[^a-zåäö0-9]/g, ""); }, long = norm(article.textContent);
      var copy = lead.cloneNode(true);
      copy.querySelectorAll("a,button").forEach(function (a) { if (/^läs mer/i.test(a.textContent.trim())) a.remove(); });
      var unique = copy.textContent.split(/[.!?:…\n]+/).map(norm).some(function (t) { return t.length > 12 && long.indexOf(t.slice(0, 40)) === -1; });
      /* Har produkten en egen lång text läses den först; korttexten ligger
         sist i Full produktinformation så att inget innehåll försvinner. */
      if (unique) {
        copy.classList.add("hz8-pcx-short");
        (article.querySelector(":scope > .content") || article)[long.length > 200 ? "append" : "prepend"](copy);
      }
    }
    var strain = variantModel() === "strain";
    var goods = strain || !!(fam && /^(cart|vape|buds|hash|hasch|flower|mix)$/.test(fam.fmt)) || /\d\s*%/.test(np.content);
    var f = ctx.format, brand = document.querySelector(".product-detail__information .brand a[href]");
    var sources = [ctx.route, f && f.href].filter(Boolean);
    if (!sources.length && brand) sources.push(brand.getAttribute("href"));
    return {
      auto: true, goods: goods,
      summary: fixed ? { h: fixed.h, text: typeof fixed.text === "function" ? fixed.text(productName()) : fixed.text } : { h: "Om produkten", text: teaser.length <= 260 ? teaser : "" },
      cues: ["content", "size", "pack", "strains", "type"],
      strains: strain ? { h: "Strains och analys", lead: "Välj en strain för att visa den i köpdelen.", formats: true } : null,
      analysis: {},
      chapter: { h: "Om " + productName(), specsH: "Specifikationer", fullH: "Full produktinformation", fullNote: "Produkttexten i butiken", auto: 900 },
      series: fam && /^cookies-(buds|dual)$/.test(fam.key) && f && f.href ? f.href : "",
      more: { h: "Liknande produkter", sources: sources, preferBrand: true, formats: f ? [f.key] : null, exclude: /\bTHCA-?B\b|\bTHCaB\b/i,
        all: f && f.href ? { href: f.href, label: "Alla " + f.label.toLowerCase() } : null, limit: 10 },
      reviews: { h: "Kundomdömen" }
    };
  }

  function buildBelow(detail) {
    if (document.querySelector(".hz8-ppc")) return;
    var host = node("div", "hz8-ppc hz8-ppc--authored");
    detail.parentNode.insertBefore(host, detail.nextSibling);
    /* Den framräknade posten behöver variantlistan, och Vue fyller den
       ibland efter temats start. Vänta på product/state (högst 2,5 s). */
    var done = false, chapters = function () {
      if (done || !host.isConnected) return;
      done = true;
      if (!S.values.length) domValues();
      HZ8.pdpChapters(host, authored() || defaultRecord(), kit());
      host.removeAttribute("aria-busy");
    };
    if (authored()) chapters();
    else {
      host.setAttribute("aria-busy", "true");
      S.stateReady = chapters;
      window.setTimeout(chapters, 2500);
    }

    /* Bra tillsammans med: i köpstationen, bara när 83-pdp-purchase hittar
       verifierad kompatibilitet (cart -> CCELL-batteri). Dold vid 3/5-pack. */
    var fit = node("div", "hz8-pp__fit"); fit.hidden = true;
    var st0 = document.querySelector(".hz8-pp"); if (st0) st0.appendChild(fit);
    var tries = 0, moveCompat = function () {
      var c = document.querySelector(".hz8-pdp-compat");
      if (!c || !st0) { if (tries++ < 20) window.setTimeout(moveCompat, 500); return; }
      if (c.parentNode === fit) return;
      fit.appendChild(c); fit.hidden = false;
      var t = c.querySelector(".hz8-prail__title, h2"); if (t) t.textContent = "Bra tillsammans med";
    };
    moveCompat();
  }

  /* Ett gemensamt ankare för båda mallarna, efter fakta och sorter men
     före andra produkter. All text finns redan när betygslänken visas. */
  function mountReviews(before, title) {
    var rev = node("div", "hz8-ppc__reviews" + (title ? " hz8-pcx-rev" : ""));
    rev.id = "omdomen";
    rev.tabIndex = -1;
    rev.hidden = true;
    before.before(rev);
    var count = +((((document.querySelector(".accordion-button#product-reviews") || {}).textContent || "").match(/\((\d+)\)/) || [])[1] || 0);
    loadReviews(count).then(function (reviews) {
      if (!rev.isConnected) return;
      var list = S.reviews = reviews || [];
      if (!list.length) { rev.remove(); syncStation(); return; }
      var picks = pickReviews(list);
      var rest = list.filter(function (r) { return picks.indexOf(r) === -1; });
      rev.innerHTML = reviewsHtml(list, title, picks);
      var cta = document.querySelector(".nh-review-cta a[href]");
      if (cta) rev.querySelector(".hz8-pr__foot").insertAdjacentHTML("beforeend", '<a class="hz8-pr__leave" href="' + esc(cta.getAttribute("href")) + '" target="_blank" rel="noopener">' + esc(cta.textContent.trim()) + "</a>");
      var all = rev.querySelector(".hz8-pr__all"), full = rev.querySelector(".hz8-pr__full");
      if (!rest.length) {
        full.remove();
        all.remove();
        if (!cta) rev.querySelector(".hz8-pr__foot").remove();
      } else {
        full.innerHTML = rest.map(function (r) { return reviewItem(r); }).join("");
        var more = (picks.length ? "Läs ytterligare " : "Läs ") + rest.length + (rest.length === 1 ? " omdöme" : " omdömen");
        all.firstChild.textContent = more + " ";
        all.addEventListener("click", function () {
          full.hidden = !full.hidden;
          all.firstChild.textContent = full.hidden ? more + " " : "Visa färre omdömen ";
          all.setAttribute("aria-expanded", String(!full.hidden));
        });
      }
      rev.hidden = false;
      syncStation();
      if (location.hash === "#omdomen") rev.scrollIntoView({ block: "start" });
    });
  }


  /* Utvalda omdömen: det senaste högst betygsatta och det senaste med
     lägre betyg. Varumärkesregel (CLAUDE.md): texter med rus-/effekt-
     eller hälsopåståenden lyfts inte fram här -- de finns kvar orörda i
     den fullständiga recensionslistan. */
  var EFFECT_WORDS = /smak|njut|skit|jävl|fan\b|sten(ad|ade)|hög\b|high|kick|rus|ångest|sömn|sova|smärt|värk|medicin|potent|effekt|tryck|bloss|peek|peak|pigg|mysig|satisfaction|stark|svag|lugn|avslapp|indika|sativa|soffan|natten/i;
  /* Publicerbara: inga effekt-/hälsopåståenden, inget "smak", inget
     olämpligt språk. Senaste med lägre betyg först om ett sådant finns,
     annars de två senaste. Finns inga: bara fördelning + länk. */
  function pickReviews(list) {
    var seen = {};
    var ok = list.filter(function (r) {
      var key = String(r.review || "").replace(/\s+/g, " ").trim().toLowerCase();
      if (!key || key.length <= 12 || EFFECT_WORDS.test(key) || seen[key]) return false;
      seen[key] = true; // samma text inskickad två gånger visas en gång
      return true;
    }).sort(function (a, b) { return String(b.created_at).localeCompare(String(a.created_at)); });
    var low = ok.filter(function (r) { return r.rating < 5; })[0];
    var top = ok.filter(function (r) { return r.rating === 5; });
    return (low ? [top[0], low, top[1]] : top.slice(0, 3)).filter(Boolean);
  }
  function fmtDate(iso) {
    var d = new Date(iso);
    return isNaN(d) ? "" : d.toLocaleDateString("sv-SE", { day: "numeric", month: "short", year: "numeric" });
  }
  /* Ett omdöme -- kundens text oförändrad. Ingen "verifierat köp" eller
     köpt strain (finns inte i datan). */
  function reviewItem(r, card) {
    var initial = String(r.anonymous ? "?" : r.name || "?").trim().charAt(0).toUpperCase();
    return '<li class="' + (card ? "hz8-pr__card" : "hz8-pr__row") + '"><div class="hz8-pr__who"><span class="hz8-pr__av" aria-hidden="true">' + esc(initial) + '</span><div><span class="hz8-pr__stars" role="img" aria-label="' + r.rating + ' av 5"><span style="width:' + (r.rating * 20) + '%"></span></span>' +
      '<span class="hz8-pr__meta">' + esc(r.anonymous || !r.name ? "Anonym" : r.name) + " · " + esc(fmtDate(r.created_at)) + "</span></div></div><p>" + esc(r.review) + "</p>" + (r.store_reply ? '<p class="hz8-pr__reply"><span>Svar från butiken:</span> ' + esc(r.store_reply) + "</p>" : "") + "</li>";
  }
  function reviewsHtml(list, title, picks) {
    if (!list || !list.length) return "";
    var n = list.length;
    var dist = [5, 4, 3, 2, 1].map(function (s) { return [s, list.filter(function (r) { return Math.round(r.rating) === s; }).length]; });
    var avg = list.reduce(function (a, r) { return a + r.rating; }, 0) / n;
    var a = avg.toFixed(1).replace(".", ",");
    return '<section class="hz8-pr" id="hz8-pr" aria-labelledby="hz8-pr-title"><div class="hz8-pr__head"><h2 id="hz8-pr-title">' + ICON.star + esc(title || "Omdömen") + "</h2><p>" + a + " (" + n + ")</p></div>" +
      '<div class="hz8-pr__body"><div class="hz8-pr__dist"><ul aria-label="Betygsfördelning">' + dist.map(function (d) {
        var pct = Math.round(d[1] / n * 100);
        return '<li><span class="hz8-pr__s">' + d[0] + ' <span aria-hidden="true">★</span><span class="hz8-visually-hidden"> stjärnor</span></span><span class="hz8-pr__bar" aria-hidden="true"><span style="width:' + pct + '%"></span></span><span class="hz8-pr__n">' + pct + ' %<span class="hz8-visually-hidden"> (' + d[1] + " omdömen)</span></span></li>";
      }).join("") + "</ul></div>" +
      (picks.length ? '<ul class="hz8-pr__cards">' + picks.map(function (r) { return reviewItem(r, true); }).join("") + "</ul>" : "") + "</div>" +
      '<div class="hz8-pr__foot"><button type="button" class="hz8-pr__all" aria-expanded="false" aria-controls="hz8-pr-full">Läs alla ' + n + " omdömen " + ICON.arrow + "</button></div>" +
      '<ul class="hz8-pr__full" id="hz8-pr-full" hidden></ul></section>';
  }

  /* ---- Analys (TASK 10B §7) ----
     En PDF visas bara när den är VERIFIERAD för just den här produkten
     (eller vald variant): Nyehandel-filen är byte-identisk med en
     WooCommerce-fil vars filnamn anger samma strain
     (theme8/review/universal-pdp-build-2026-10/ANALYSIS-VERIFIED.md,
     ur Task 10A ANALYSIS-DOCUMENT-MAP.md). Batch-/destillatfiler (copy-
     beslut saknas), fel strain, okända filer, bloggartiklar och
     myndighetsrapporter visas aldrig som analys. Saknas verifierad PDF:
     "Labbrapport skickas på begäran". Länken läses alltid ur produktens
     egen text -- tas den bort i admin försvinner den här också. */
  /* TASK 17: efter migreringen länkar produkterna nya filer (COA_<strain>-
     <halt>-<serie>_...pdf). Verifierad = länktexten är en labbrapport och
     filnamnets strain är produktens (enkel) eller variantens (variabel)
     strain -- runs/docs.json, registry.mjs. Batch-/destillatfiler, fel
     strain (bl.a. Tinky Winky-COA på andra Magic Sauce-buds) och Magic
     Sauce 10 ml (bara engångsvape-COA:er, inte verifierat för refill)
     ingår inte. Filerna ligger på www.hazey.se (WooCommerce) -- se
     LAUNCH-BLOCKERS i REPORT.md. */
  var VERIFIED_DOCS = {
    132: {"doc": "COA_Yoda-Ice-Cream-50-MS_1160_A7W3N6C4.pdf"},
    134: {"doc": "COA_Gorilla-Cookies-50-MS_1160_F6D1R5Y1.pdf"},
    146: {"doc": "COA_Tinky-Winky-50-MS_1160_N2I7S7A1.pdf"},
    155: {"doc": "COA_Samourai-Jack-50-MS_1160_U8F7J3X6.pdf"},
    168: {"doc": "COA_Khalifa-Kush-50-MS_1160_I8Z6M0V2.pdf"},
    172: {"doc": "COA_Donny-Burger-50-MS_1160_R7S1Y8D4.pdf"},
    175: {"doc": "COA_Crazy-Dog-50-MS_1160_U1A3S8G7.pdf"},
    209: {"doc": "COA_Cosmic-Trip-50-D10_1190_R8A0Z6V9.pdf"},
    211: {"doc": "COA_Porn-Star-OG-50-D10_1190_D7X9L1S8.pdf"},
    214: {"doc": "COA_Skywalker-OG-50-D10_1190_U2M4T5N3.pdf"},
    216: {"doc": "COA_Rosinella-60-D10_1190_M7L5P0D2.pdf"},
    218: {"doc": "COA_Silk-Road-60-D10_1194_U3S8V1L4.pdf"},
    223: {"doc": "COA_White-Widow-50-D10_1190_I3W6L1C2.pdf"},
    234: {"doc": "COA_Blue-Diamond-60-D10_1194_T8Y0M7A3.pdf"},
    235: {"doc": "COA_Purple-Storm-60-D10_1194_D5M4I1N6.pdf"},
    254: {"variants": {"Cotton Candy": "COA_Disposable-Vape-pen-Cotton-Candy-99-D10_1999_Z1C2P0K9.pdf", "Lemon Cheese": "COA_Disposable-Vape-pen-Lemon-Cheese-99-D10_1999_D2C9P0L8.pdf", "Maui Mango": "COA_Disposable-Vape-pen-Maui-Mango-99-D10_1999_U9F6Z5Y2.pdf", "Cherry Sour": "COA_Disposable-Vape-pen-Cherry-Sour-99-D10_1999_C7I3N4R8.pdf", "Kiwi Sorbet": "COA_Disposable-Vape-pen-Kiwi-Sorbet-99-D10_1999_J4E9O7G6.pdf"}},
    261: {"variants": {"Gorilla Cookies": "COA_Disposable-Vape-pen-Gorilla-Cookies-99-MS_1180_Y5E2S8J2.pdf", "Crazy Dog": "COA_Disposable-Vape-pen-Crazy-Dog-99-MS_1180_U2H9C2M6.pdf", "High Pepito": "COA_Disposable-Vape-pen-High-Pepito-99-MS_1180_P8L7U2C4.pdf", "Samurai Jack": "COA_Disposable-Vape-pen-Samurai-Jack-99-MS_1180_O8T4F2N1.pdf", "Yoda Ice Cream": "COA_Disposable-Vape-pen-Yoda-Ice-Cream-99-MS_1180_D4A1K3S9.pdf"}},
    262: {"variants": {"Gorilla Cookies": "COA_Disposable-Vape-pen-Gorilla-Cookies-99-MS_1180_Y5E2S8J2.pdf", "Crazy Dog": "COA_Disposable-Vape-pen-Crazy-Dog-99-MS_1180_U2H9C2M6.pdf"}}
  };
  /* Granskade och nekade: 10 ml refill länkar engångsvapens rapporter och
     pre-rolls länkar budsens. Visas inte förrän ägaren sagt ja. */
  var DOC_HOLD = { 252: true, 257: true };
  var DOC_LINK = /\.pdf(\?|#|$)/i;
  /* Labbdokument = PDF vars länktext är en analys (LABBTEST, LABBRAPPORT,
     Labbtestat destillat, COA, certifikat). Andra PDF:er (t.ex.
     Folkhälsomyndighetens rapport) är inte analys och lämnas orörda. */
  var LAB_TEXT = /labb|analys|\bcoa\b|certifikat|certificate/i;
  function textLinks() {
    return Array.prototype.slice.call(document.querySelectorAll("#product-page .short-description a[href], #product-information a[href], .hz8-acc__text a[href], .hz8-acc__lead a[href]"));
  }
  function fileOf(href) { return String(href || "").split(/[?#]/)[0].split("/").pop(); }
  /* Klassning: "variant" (PDF följer vald strain), "product" (en PDF för
     produkten) eller "request" (Labbrapport skickas på begäran). */
  function analysisProfile() {
    var rule = VERIFIED_DOCS[readProductId()] || null;
    var links = textLinks().filter(function (a) { return DOC_LINK.test(a.getAttribute("href")) && LAB_TEXT.test(a.textContent) && !/folkhalsomyndigheten/i.test(a.href); });
    var byFile = {}; links.forEach(function (a) { if (!byFile[fileOf(a.href)]) byFile[fileOf(a.href)] = a; });
    var map = {};
    if (rule && rule.variants) {
      Object.keys(rule.variants).forEach(function (k) { if (byFile[rule.variants[k]]) map[k] = byFile[rule.variants[k]].href; });
    }
    /* Ny eller ändrad produkt utan granskad rad: en rapport kopplas bara
       när BÅDE länktexten och filnamnet anger exakt en av produktens
       strains. Produkter i DOC_HOLD är granskade och nekade. */
    if (!DOC_HOLD[readProductId()] && S.values.length > 1) {
      var flat = function (t) { return String(t).toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, ""); };
      var auto = {}, count = {};
      S.values.forEach(function (x) {
        var key = flat(strainParts(x.name)[0]); if (key.length < 4) return;
        links.forEach(function (a) {
          if (flat(fileOf(a.href)).indexOf(key) === -1 || flat(a.textContent).indexOf(key) === -1) return;
          if (auto[x.name] === a.href) return;
          auto[x.name] = a.href; count[x.name] = (count[x.name] || 0) + 1;
        });
      });
      Object.keys(count).forEach(function (k) { if (count[k] > 1) delete auto[k]; });
      Object.keys(auto).forEach(function (k) { if (!map[k]) map[k] = auto[k]; });
    }
    if (Object.keys(map).length) return { kind: "variant", byValue: map, links: links };
    if (rule && rule.doc) {
      var hit = [].concat(rule.doc).map(function (f) { return byFile[f]; }).filter(Boolean)[0];
      if (hit) return { kind: "product", href: hit.href, links: links };
    }
    return { kind: "request", links: links };
  }
  function analysisHref(prof) {
    prof = prof || S.analysis;
    if (!prof) return "";
    if (prof.kind === "product") return prof.href;
    if (prof.kind === "variant") return prof.byValue[valueName(currentValue())] || "";
    return "";
  }
  /* Overifierade PDF-länkar i produkttexten (fel strain, batch, okänt)
     döljs -- de är inte produktens analys. Verifierade ligger kvar. */
  function hideUnverifiedDocs(prof) {
    var ok = {};
    if (prof.kind === "product") ok[fileOf(prof.href)] = true;
    if (prof.kind === "variant") Object.keys(prof.byValue).forEach(function (k) { ok[fileOf(prof.byValue[k])] = true; });
    prof.links.forEach(function (a) {
      if (ok[fileOf(a.href)]) return;
      a.hidden = true; a.setAttribute("data-hz8-unverified-doc", "");
      /* Listpunkt/stycke som bara bar länken döljs också. */
      var box = a.closest("li, p");
      if (box && box.textContent.replace(/\s+/g, " ").trim() === a.textContent.replace(/\s+/g, " ").trim()) box.hidden = true;
    });
  }
  function build() {
    var info = document.querySelector(".product-detail__information");
    var detail = document.querySelector(".product-detail");
    var h1 = info && info.querySelector("h1");
    if (!info || !detail || !h1 || info.querySelector(".hz8-pp")) return;
    document.documentElement.classList.add("hz8-pdp-pilot");
    /* Nyehandel dubbelkodar "&" i vissa namn -- visa den riktiga texten. */
    if (h1.textContent.indexOf("&amp;") !== -1) h1.textContent = h1.textContent.replace(/&amp;/g, "&");
    /* Radbrytning: bindestrecket följer ordet före ("45% -" / "Faraoh"),
       så att ingen rad börjar med "-". Samma tecken, bara hårt mellanslag. */
    if (/ [-–] /.test(h1.textContent)) h1.textContent = h1.textContent.replace(/ ([-–]) /g, "\u00a0$1 ");
    /* Varumärke som eyebrow ovanför H1, länk till varumärkets riktiga
       sida (Nyehandels egen .brand-rad är dold). */
    var brandA = info.querySelector(".brand a");
    if (brandA && !info.querySelector(".hz8-pp__brand")) {
      var eb = node("a", "hz8-pp__brand"); eb.href = brandA.getAttribute("href"); eb.textContent = brandA.textContent.trim();
      h1.parentNode.insertBefore(eb, h1);
    }
    var st = node("section", "hz8-pp");
    st.setAttribute("aria-label", "Köp");
    st.innerHTML = stationHtml();
    h1.parentNode.insertBefore(st, h1.nextSibling);
    bindStation(st);
    bindCarousel(st);
    st.addEventListener("click", function (e) {
      if (!e.target.closest(".hz8-pp__btoggle")) return;
      B.open = e.target.closest(".hz8-pp__btoggle").getAttribute("aria-expanded") !== "true";
      syncStation();
    });
    /* Reservera bildytan före galleriets första mätning. Paketpriserna
       kommer senare och får inte flytta nästa bild in i bildfönstret. */
    var family = matchesCatalogue(readProductId()) && PACKAGE_TABLE[readProductId()];
    detail.classList.toggle("hz8-pp-room", !!family && family.packs.some(function (pack) {
      return pack.verified && pack.display === "upsell";
    }));
    buildTheatre();
    /* Nyehandels slider räknar bildbredd i px vid start -- räkna om efter
       pilotlayouten (samma resize-hantering som vid fönsterändring). */
    window.dispatchEvent(new Event("resize"));
    window.setTimeout(function () { window.dispatchEvent(new Event("resize")); }, 400);
    buildBelow(detail);
    if (HZ8.pdpPairing && matchesCatalogue(readProductId())) HZ8.pdpPairing(st, readProductId(), productName(), authored());
    buildSticky();
    syncStation();
    HZ8.watch(function () {
      syncStation(); syncThumbs();
    });
    var sel = nativeSelect();
    if (sel) sel.addEventListener("change", function () { window.setTimeout(function () { syncStation(); }, 60); });
    /* Slutsåld-beslutet från 83 (klass på <html>) ändrar köpzonen direkt. */
    var wasOut = null;
    new MutationObserver(function () {
      var out = document.documentElement.classList.contains("hz8-pdp-out");
      if (out !== wasOut) { wasOut = out; syncStation(); }
    }).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    window.addEventListener("resize", syncSticky, { passive: true });
    /* Bakåt/framåt och bfcache: stationen följer Nyehandels variant-URL. */
    ["popstate", "pageshow"].forEach(function (ev) { window.addEventListener(ev, function () { window.setTimeout(function () { syncStation(); }, 120); }); });
  }

  /* Författat innehåll per produkt-id (85c). Bara när adaptern är på. */
  // Ett återanvänt ID får inte dra in ett annat sortiments paket eller text.
  function matchesCatalogue(id) {
    var item = PACKAGE_TABLE[id];
    return !item || location.pathname.split("/").slice(0, 4).join("/") === item.home;
  }
  function authored() {
    var T = HZ8.pdpContent, id = readProductId();
    return T && matchesCatalogue(id) && T[id] || null;
  }
  /* Det 85c-kapitlen behöver ur adaptern -- samma data och samma
     kontroller som köpstationen, ingen egen produktläsning. */
  function kit() {
    return {
      S: S, esc: esc, node: node, ICON: ICON, kr: kr, MOBILE: MOBILE, assetBase: ASSET_BASE,
      productId: readProductId, productName: productName, nameParts: nameParts, verifiedDocs: S.analysis = analysisProfile(),
      chooseValue: chooseValue, currentValue: currentValue, valueName: valueName, strainParts: strainParts,
      isBuyable: isBuyable, variantThumb: variantThumb, tierUnit: tierUnit, currentVariant: currentVariant,
      commonUnit: commonUnit, packSizes: upSizes, packFillable: upFillable,
      adoptDescription: adoptDescription, specRows: specRows, hideSpecList: hideSpecList, specFacts: specFacts,
      strainItems: strainItems, variantModel: variantModel, hideUnverifiedDocs: hideUnverifiedDocs,
      deliveryInfo: deliveryHtml, storeFaq: storeFaq, bestsellerCards: bestsellerCards,
      setPages: function (pages) { S.pages = pages; syncStation(); },
      mountReviews: mountReviews,
      productContexts: productContexts, syncStation: syncStation, toStation: function () {
        var st = document.querySelector(".hz8-pp__strains") || document.querySelector(".hz8-pp");
        if (st) st.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
        var on = document.querySelector('.hz8-pp__strains .hz8-variant-trigger, .hz8-pp__strains [aria-pressed="true"]');
        if (on) on.focus({ preventScroll: true });
      }
    };
  }

  /* Kapabilitetsprofilen (läses av granskningsskripten och 10C-batcherna). */
  HZ8.pdpProfile = function () {
    var vs = S.values.length ? S.values.map(function (x) { return x.variant; }) : ((S.product && S.product.variants) || []);
    var n = vs.filter(isBuyable).length;
    return {
      id: readProductId(), adapter: true, loaded: !!S.product,
      variantModel: variantModel(), optionName: S.optionName, optionLabel: label(),
      stock: !vs.length ? "unknown" : n === 0 ? "sold-out" : n < vs.length ? "partial" : "in-stock",
      selected: valueName(currentValue()) || null, selectedBuyable: isBuyable(currentVariant()),
      analysis: S.analysis ? S.analysis.kind : null, analysisHref: analysisHref() || null,
      packages: packageProfile ? packageProfile() : null
    };
  };
  var packageProfile; // sätts av paketdelen ovan (TASK 10B-3)

  /* 83-pdp-purchase.js (slutsåld-skyddet) läser om lagret efter ett köp. */
  HZ8.pdpRefresh = function () { return loadState().then(function () { syncStation(); }).catch(function () {}); };

  var ASSET_BASE = "";
  HZ8.register("pdp-pilot", function (context) {
    if (context.page !== "product" || !HZ8.isPdpPilot()) return;
    ASSET_BASE = context.assetBase || "";
    document.documentElement.classList.add("hz8-pdp-pilot");
    /* Författad produkt (85c): egen scen och eget ljus (85e-css). */
    document.documentElement.classList.add("hz8-pdp-authored");
    var contexts = productContexts();
    var format = HZ8.cardTypeOf(productName()) || (contexts.format && contexts.format.key);
    if (format === "buds") document.documentElement.classList.add("hz8-pdp-buds-stage");
    domValues();
    build();
    /* Stationen och bildplattan visas när strainlistan/datan finns (eller
       senast efter 2,5 s) -- inget synligt hopp när Vue fyller listan. */
    var built = Date.now();
    var ready = function () {
      var left = 520 - (Date.now() - built); // efter sliderns sista omräkning (resize vid 0 och 400 ms)
      if (left > 0) return window.setTimeout(ready, left);
      syncStation();
      var sf0 = document.querySelector(".hz8-pp__strains");
      if (sf0) { revealSelected(sf0, false); syncCarousel(sf0); }
      window.requestAnimationFrame(function () { document.documentElement.classList.add("hz8-pp-ready"); });
    };
    var t0 = Date.now();
    (function poll() {
      if (S.values.length || S.product || !nativeSelect() && document.querySelector(".buy-form, .buy-controls")) {
        if (!S.values.length) domValues();
        return window.setTimeout(ready, 60);
      }
      if (Date.now() - t0 > 2500) return ready();
      window.setTimeout(poll, 50);
    })();
    /* API-svaret förfinar lager per strain, pristrappa per variant och
       variantnamn; misslyckas det fortsätter stationen på sidans egen data. */
    loadState().then(function () { if (S.stateReady) S.stateReady(); syncStation(); return loadPackages(); }).catch(function () { if (S.stateReady) S.stateReady(); if (S.nativeArrows && !S.strip) S.nativeArrows(); });
  });
})();
