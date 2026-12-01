/* Central kategori- och relationskarta (format x serie x tillverkare).

   EN källa för kategorisidornas format-/serienavigation, seriehubbarnas
   produktrader och framtida tillverkar-/startsidesrader.

   - Härleds ur headerns verifierade kategorikarta (HZ8.navContent,
     05-header.js): grupp-CTA = formatets egen sida, SERIER-länkar =
     serie x format-routes. Headern och den här kartan kan därför aldrig
     säga emot varandra.
   - Kompletteras bara med verifierade routes som headern saknar
     (inventerade 2026-09-28 mot Theme 8-previewen, alla HTTP 200):
     carts-kombinationer, seriernas egna hubbsidor och Nyehandels
     native "Serie"-attributvärde.
   - INGA produktantal eller tillverkare hårdkodas: antal läses vid
     körning ur respektive sidas #products_count (HZ8.categoryInfo),
     tillverkare ur Nyehandels egen filterpanel (Varumärke) på sidan.
   - Taxonomierna hålls isär: FORMAT (vapes, carts, buds, hasch,
     batterier), SERIE (Magic Sauce, THCaB, ...), TILLVERKARE (Varumärke).
     Cannabinoid-/CBD-familjen (headerns "CBD"-grupp) är en egen dimension
     och ingår inte i format-/serienavigationen. */
(function () {
  "use strict";

  var HZ8 = window.HZ8;
  var BASE = "https://hazeyse.nyehandel.se/sv/categories/";

  /* Formatens ordning i navigationen. `from` pekar på var i headerns
     karta formatets egen sida finns. Ett format utan route i headern
     (Pre-rolls: ingen kategori i Nyehandel än) utelämnas helt. */
  /* `family` = vilka produkttyper som är grannar i den lokala navigeringen
     på en formatsida (Alla Vapes visar Vapes/Carts/Refill/Batterier, inte
     Buds). Refillvätska = alla-liquids (TASK 17). Volym är aldrig en
     produkttyp -- den hör till filterpanelen. */
  var FORMAT_DEFS = [
    { key: "vapes", label: "Vapes", group: "vapes", cta: true, family: "vape" },
    { key: "carts", label: "Carts", group: "vapes", formatLabel: "Carts", family: "vape" },
    { key: "refill", label: "Refillvätska", group: "vapes", formatLabel: "Refill/Liquid 10 ml", family: "vape", seriesless: true },
    { key: "buds", label: "Buds", group: "buds", cta: true, family: "plant" },
    { key: "hasch", label: "Hasch", group: "hasch", cta: true, family: "plant" },
    { key: "batterier", label: "Batterier & tillbehör", short: "Batterier", group: "vapes", formatLabel: "510-batterier & tillbehör", seriesless: true, family: "vape" }
  ];

  /* Serier: namn som i headern + verifierade tillägg. `attr` = Nyehandels
     native Serie-attribut (för filter-routes), `hub` = seriens egen
     kategorisida (null = ingen finns). `extra` = verifierade serie x
     format-routes som headern inte listar. */
  var SERIES_DEFS = [
    /* TASK 17 (2026-11-03): hubbar och extra routes = de importerade
       kategorierna som speglar WooCommerce. De gamla hubbarna (thca,
       thcb, core, 10-oh-thc) och Serie-filtren finns inte kvar som
       kunddestinationer (tomma resp. borttagna). */
    { name: "Magic Sauce", attr: "Magic Sauce", hub: "magic-sauce", extra: { carts: "ms-carts" } },
    /* THCaB = WooCommerce "THCA-B". Bara vape och cart finns; carten
       ligger i thcab-vapes (ingen egen carts-kategori). */
    { name: "THCaB", hub: "thca-b" },
    /* THCbA = WooCommerce "THCbA". thcb/thcb-vapes är den äldre
       THCB-serien och används inte. */
    { name: "THCbA", hub: "thcba" },
    /* Core-familjen = WooCommerce "Hero Vapes" (Core-vapen, High Life,
       El Gringo). Den gamla /core-kategorin är tom. */
    /* TASK 26k: High Life buds (high-life-buds) listas inte i headern men
       är familjens buds-kategori (high-life-hash kommer från headern). */
    { name: "Core", attr: "Core", hub: "hero-vapes", extra: { buds: "high-life-buds" } },
    /* D10 = Magic Farmers egen formula, egen serie (d10-1 = importerad
       "D10"). Aldrig 10-OH-THC: den gamla 10-oh-thc-kopplingen är borttagen. */
    { name: "D10", hub: "d10-1" },
    /* TASK 26k: Nano11 Hash (Zkittlez Mousse) listas inte i headern. */
    { name: "Nano-11", aliases: ["Nano11"], attr: "Nano11", hub: "nano-11", extra: { hasch: "nano11-hash" } },
    /* `legacy` (TASK 04, beslut 2026-10-27; TASK 17): kategorin finns kvar
       men är ingen kunddestination -- THCV är pausad (bara sökbar/slut i
       WooCommerce), HHCPM/THCNM är tomma. Används bara av upptäckts-
       modulen (inga automatiska nya länkar dit). */
    { name: "THCV", hub: "thcv", legacy: true },
    { name: "HHCPM", hub: "hhcpm", legacy: true },
    { name: "THCNM", hub: "thcnm", legacy: true }
  ];

  function norm(label) { return String(label || "").toLowerCase().replace(/[^a-z0-9åäö]/g, ""); }
  function abs(route) { return /^https?:/.test(route) ? route : BASE + route; }

  var built = null;
  function build() {
    if (built) return built;
    var nav = HZ8.navContent || {};
    var formats = FORMAT_DEFS.map(function (d) {
      var group = nav[d.group] || {};
      var href = null;
      if (d.cta && group.cta) href = group.cta.href;
      (group.groups || []).forEach(function (g) {
        (g.links || []).forEach(function (l) { if (d.formatLabel && l.label === d.formatLabel && l.href) href = l.href; });
      });
      return { key: d.key, label: d.label, short: d.short || d.label, href: href, seriesless: !!d.seriesless, family: d.family };
    }).filter(function (f) { return !!f.href; });

    var series = SERIES_DEFS.map(function (d) {
      var names = [d.name].concat(d.aliases || []).map(norm);
      var routes = {};
      FORMAT_DEFS.forEach(function (fd) {
        var group = nav[fd.group];
        if (!group || fd.seriesless || fd.key === "carts") return;
        (group.groups || []).forEach(function (g) {
          if (!/serier/i.test(g.heading || "")) return;
          (g.links || []).forEach(function (l) { if (l.href && names.indexOf(norm(l.label)) !== -1) routes[fd.key] = l.href; });
        });
      });
      Object.keys(d.extra || {}).forEach(function (k) { routes[k] = abs(d.extra[k]); });
      return { name: d.name, attr: d.attr || null, hub: d.hub ? abs(d.hub) : null, routes: routes, legacy: !!d.legacy };
    }).filter(function (s) { return Object.keys(s.routes).length || s.hub; });

    /* Katalogportalen = headerns första icke-dropdown kategorilänk med
       kategori-route ("Alla produkter"). */
    var allCat = (HZ8.navCategories || []).filter(function (c) { return !c.dropdown && !c.campaign && /\/categories\//.test(c.href || ""); })[0];
    built = { formats: formats, series: series, all: allCat ? { label: allCat.label, href: allCat.href } : null };
    return built;
  }

  function samePath(a, b) {
    var pa = HZ8.path(a), pb = HZ8.path(b);
    return pa === pb;
  }

  /* Route-matchning (2026-10-21). En route i kartan är antingen en
     dedikerad kategori (bara pathname, t.ex. /thca-vapes) eller en
     filtrerad vy av en formatrot (/hasch?filters=Serie_Magic%20Sauce).
     - pathname måste vara lika (utan avslutande /);
     - varje query-parameter som routen KRÄVER måste finnas i URL:en med
       samma värde; för filters= räcker att routens filtervärden finns
       bland URL:ens (Nyehandel lägger fler filter efter "~");
     - övriga parametrar (sort, page, preview, fler filter ...) är tillåtna.
     Värden avkodas (%20 och + = mellanslag), så Nyehandels och
     URLSearchParams olika kodning av samma värde matchar. En formatrot
     utan seriens filter matchar därför aldrig en filtrerad serie-route. */
  function decodeParam(v) {
    try { return decodeURIComponent(String(v).replace(/\+/g, " ")); } catch (e) { return String(v); }
  }
  function queryOf(href) {
    var out = {};
    try {
      var q = new URL(href, location.origin).search.replace(/^\?/, "");
      if (!q) return out;
      q.split("&").forEach(function (kv) {
        if (!kv) return;
        var i = kv.indexOf("=");
        var k = decodeParam(i === -1 ? kv : kv.slice(0, i)), v = i === -1 ? "" : decodeParam(kv.slice(i + 1));
        if (k !== "preview") out[k] = v;
      });
    } catch (e) { /* tom */ }
    return out;
  }
  function pathOnly(href) {
    try { return new URL(href, location.origin).pathname.replace(/\/+$/, ""); } catch (e) { return ""; }
  }
  function routeMatches(route, href) {
    if (!route || !href || pathOnly(route) !== pathOnly(href)) return false;
    var need = queryOf(route), have = queryOf(href);
    return Object.keys(need).every(function (k) {
      if (!(k in have)) return false;
      if (k !== "filters") return have[k] === need[k];
      var got = have[k].split("~");
      return need[k].split("~").every(function (t) { return got.indexOf(t) !== -1; });
    });
  }
  function needsQuery(route) { return Object.keys(queryOf(route)).length > 0; }

  /* Vilken kontext beskriver den aktuella URL:en?
     - "series-hub": seriens egen sida (t.ex. /magic-sauce)
     - "combo": serie x format (t.ex. /thca-vapes, /hasch?filters=Serie_...)
     - "format": formatets egen sida (t.ex. /alla-vapes)
     - null: kartan beskriver inte sidan (t.ex. CBD-familjen, tillverkare). */
  function contextFor(href) {
    var map = build();
    href = withoutSeriesState(href);
    var i, j, keys;
    if (map.all && samePath(map.all.href, href)) return { type: "all", series: null, format: null };
    /* Serie x format med obligatoriska filter först (mest specifika),
       sedan dedikerade kategorier. route + query följer med kontexten så
       att mallen vet om sidan är en riktig kategori eller en filtrerad vy. */
    for (var pass = 0; pass < 2; pass += 1) {
      for (i = 0; i < map.series.length; i += 1) {
        var s = map.series[i];
        if (pass === 1 && s.hub && samePath(s.hub, href)) return { type: "series-hub", series: s, format: null };
        keys = Object.keys(s.routes);
        for (j = 0; j < keys.length; j += 1) {
          var r = s.routes[keys[j]];
          if (needsQuery(r) === (pass === 0) && routeMatches(r, href)) return { type: "combo", series: s, format: formatByKey(keys[j]), route: r, query: pass === 0 };
        }
      }
    }
    for (i = 0; i < map.formats.length; i += 1) {
      if (samePath(map.formats[i].href, href)) return { type: "format", series: null, format: map.formats[i] };
    }
    /* Native filter, sortering eller sida i URL:en (t.ex. /alla-vapes?
       filters=Varumärke_X&sort=popular): samma sida -- matcha utan dem. */
    var bare = withoutListState(href);
    return bare !== href ? contextFor(bare) : null;
  }

  function withoutListState(href) {
    try {
      var url = new URL(href, location.origin);
      ["filters", "sort", "page"].forEach(function (k) { url.searchParams.delete(k); });
      return url.pathname + url.search;
    } catch (e) { return href; }
  }

  /* ?serie= är kategorisidornas flervalsstate (80-category.js), inte en
     egen sida -- räknas bort när sidans kontext bestäms. */
  var SERIES_PARAM = "serie";
  function withoutSeriesState(href) {
    try {
      var url = new URL(href, location.origin);
      url.searchParams.delete(SERIES_PARAM);
      return url.pathname + url.search;
    } catch (e) { return href; }
  }
  function seriesSlug(series) { return series.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }

  /* Produkttyperna i samma familj som `key`, i navigeringsordning. */
  function familyFormats(key) {
    var f = formatByKey(key);
    return build().formats.filter(function (x) { return f && x.family === f.family; });
  }

  function formatByKey(key) {
    return build().formats.filter(function (f) { return f.key === key; })[0] || null;
  }

  /* Serier som har en route i ett visst format (utom `except`). */
  function seriesWithFormat(formatKey, except) {
    return build().series.filter(function (s) { return s.routes[formatKey] && s !== except; });
  }

  /* Serier som upptäcktsmodulen får rekommendera (inte `legacy`). */
  function discoverable(series) { return !!series && !series.legacy; }

  /* Seriens mest relevanta landningssida: egen hubb, annars samma format
     som nu, annars första tillgängliga format. */
  function landingFor(series, formatKey) {
    if (series.hub) return series.hub;
    if (formatKey && series.routes[formatKey]) return series.routes[formatKey];
    var first = Object.keys(series.routes)[0];
    return first ? series.routes[first] : null;
  }

  /* Riktig filter-route för "alla produkter från tillverkaren" (server-
     filtrerad, beständig och delbar -- verifierad med Varumärke-filter). */
  function manufacturerRoute(brand) {
    return BASE + "alla-produkter?filters=" + encodeURIComponent("Varumärke_" + brand);
  }

  /* Butikens eget varumärke i Nyehandel (egna/omärkta produkter i alla
     kategorier) -- ingen tillverkare i relationsmening. */
  var HOUSE_BRANDS = ["Hazey.se"];
  function isHouseBrand(name) { return HOUSE_BRANDS.map(norm).indexOf(norm(name)) !== -1; }

  /* Cannabinoidvokabulär = etiketterna i headerns verifierade
     "CANNABINOIDER"-grupp (t.ex. CBD, CBG, CBN) -- ingen egen lista. */
  function cannabinoids() {
    var out = [];
    var nav = HZ8.navContent || {};
    Object.keys(nav).forEach(function (k) {
      (nav[k].groups || []).forEach(function (g) {
        if (!/cannabinoid/i.test(g.heading || "")) return;
        (g.links || []).forEach(function (l) { if (l.label && out.indexOf(l.label) === -1) out.push(l.label); });
      });
    });
    return out;
  }

  /* Försiktig produktfamilj för produkter utan serie: de cannabinoider
     ur vokabulären som står som egna ord i produktnamnet, i namnets
     ordning. Endast om ALLA produkter ger exakt samma uppsättning --
     annars null (anroparen faller tillbaka på en neutral etikett). */
  function familyLabel(names) {
    var vocab = cannabinoids();
    if (!vocab.length || !names.length) return null;
    var sets = names.map(function (name) {
      var found = [];
      vocab.forEach(function (c) {
        var re = new RegExp("(^|[^A-Za-z0-9])" + c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![A-Za-z0-9])");
        var m = re.exec(name);
        if (m) found.push({ c: c, at: m.index });
      });
      return found.sort(function (a, b) { return a.at - b.at; }).map(function (f) { return f.c; }).join(" + ");
    });
    return sets[0] && sets.every(function (x) { return x === sets[0]; }) ? sets[0] : null;
  }

  HZ8.catalog = {
    isHouseBrand: isHouseBrand,
    familyLabel: familyLabel,
    build: build,
    contextFor: contextFor,
    routeMatches: routeMatches,
    formatByKey: formatByKey,
    seriesWithFormat: seriesWithFormat,
    discoverable: discoverable,
    landingFor: landingFor,
    manufacturerRoute: manufacturerRoute,
    familyFormats: familyFormats,
    seriesSlug: seriesSlug,
    seriesParam: SERIES_PARAM,
    withoutSeriesState: withoutSeriesState
  };
})();
