/* Seriehubb (t.ex. /magic-sauce, /thca, /nano-11): generell mall, inget
   specialskript per serie. Anropas av 80-category.js när relations-
   kartan säger att sidan är en seriehubb.

   1. En produktrad per format som serien verkligen har (HZ8.productRail),
      källa + "Visa alla" = seriens riktiga serie x format-route. Tomma
      format ger ingen rad (formatet syns i stället frostat i formatraden).
   2. Formatkorten överst hoppar till raderna (#vapes, #carts ...);
      rubriken hamnar under headern och får fokus; bakåt/framåt följer
      hashen.
   3. Nyehandels egen produktgrid (hela serien) ligger kvar och kan
      visas med en knapp -- filter och sortering fungerar som vanligt.
   4. Efter varje formatrad: "Mer <format> från <tillverkare>" med en
      egen hylla per annan verklig serie (HZ8.relatedByManufacturer,
      samma kodväg för alla serier/tillverkare). Även på serie x
      format-sidor.
   5. Mörk masthead (headerns mörka läge styrs av 05-header.js TONE_SECTIONS). */
(function () {
  "use strict";

  var HZ8 = window.HZ8;

  function productPath(html) {
    var m = html.match(/href="([^"]*\/products\/[^"]+)"/);
    return m ? HZ8.path(m[1]).split("?")[0].replace(/\/\d+$/, "") : "";
  }

  /* Alla produkter i serien: seriens hubb (alla sidor, Nyehandels egen
     paginering) + serie x format-routen. Fångar produkter som tillhör
     serien men saknas i formatets underkategori. */
  var MAX_HUB_PAGES = 5;
  function seriesProducts(series, route) {
    var sources = [route];
    var jobs = [HZ8.fetchPage(route, HZ8.categoryCards)];
    if (series.hub) {
      jobs.push(HZ8.fetchPage(series.hub, HZ8.categoryInfo).then(function (info) {
        var pages = Math.min(MAX_HUB_PAGES, Math.max(1, Math.ceil((info.count || 1) / 25)));
        var all = [];
        for (var p = 1; p <= pages; p += 1) all.push(HZ8.fetchPage(series.hub + (p > 1 ? "?page=" + p : ""), HZ8.categoryCards));
        return Promise.all(all).then(function (lists) { return [].concat.apply([], lists); });
      }));
    }
    return Promise.all(jobs).then(function (res) { return { own: res[0], all: [].concat.apply([], res) }; });
  }

  function focusRail(key, smooth) {
    var section = document.getElementById(key);
    if (!section || !section.classList.contains("hz8-prail")) return;
    var title = section.querySelector(".hz8-prail__title");
    if (smooth !== false) section.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    if (title) title.focus({ preventScroll: true });
  }

  function cardBrand(html) {
    var m = html.match(/class="brand"[^>]*>\s*([^<]+?)\s*</);
    return m ? m[1].trim() : "";
  }

  /* ---- Generell relation, grupperad per varumärke och serie ----
     aktiv serie S, format F:
     för varje verkligt varumärke B bland S:s produkter i F
       -> B:s övriga produkter i F (formatets sida serverfiltrerad på
          Varumärke) exkl. hela S, dubbletter och kort utan pris/URL
       -> grupperas per annan verklig serie T (relationskartans T x F-
          route) = en egen namngiven hylla per T
       -> produkter utan serie -> EN reservhylla "Övriga F från B" sist
     -> en teaser "Fler F från B" per B med innehåll.
     - Varumärkets namn = Nyehandels kanoniska Varumärke (kortens .brand,
       samma värde som filtret) -- ingenting hårdkodat.
     - Flera varumärken i S gissas inte fram till ett: varje varumärke får
       sin egen, tydligt namngivna grupp. Butikens eget varumärke räknas
       inte som tillverkare.
     - Samma kodväg för alla serier/varumärken. */
  function brandRouteFor(format, brand) {
    return format.href + (format.href.indexOf("?") === -1 ? "?" : "&") + "filters=" + encodeURIComponent("Varumärke_" + brand);
  }
  function validCard(c) { return !!productPath(c.html) && /\d\s*kr/.test(c.html); }

  HZ8.relatedByManufacturer = function (opts) {
    var format = opts.format, series = opts.series, route = opts.route;
    return seriesProducts(series, route).then(function (res) {
      var counts = {};
      res.own.forEach(function (c) { var b = cardBrand(c.html); if (b && !HZ8.catalog.isHouseBrand(b)) counts[b] = (counts[b] || 0) + 1; });
      var brands = Object.keys(counts).sort(function (x, y) { return counts[y] - counts[x]; });
      if (!brands.length) return [];
      var inSeries = {};
      res.all.forEach(function (c) { inSeries[productPath(c.html)] = true; });
      var others = HZ8.catalog.build().series.filter(function (t) { return t !== series && t.routes[format.key]; });
      var seriesLists = Promise.all(others.map(function (t) {
        return HZ8.fetchPage(t.routes[format.key], HZ8.categoryCards).then(function (cards) {
          return { series: t, route: t.routes[format.key], cards: cards };
        }).catch(function () { return null; });
      }));
      return seriesLists.then(function (lists) {
        return Promise.all(brands.map(function (brand) {
          var brandRoute = brandRouteFor(format, brand);
          return HZ8.fetchPage(brandRoute, HZ8.categoryCards).catch(function () { return []; }).then(function (cands) {
            var pool = {};
            cands.forEach(function (c) {
              var path = productPath(c.html);
              if (validCard(c) && !inSeries[path] && cardBrand(c.html) === brand) pool[path] = c;
            });
            var shelves = [];
            lists.forEach(function (l) {
              if (!l) return;
              var cards = l.cards.filter(function (c) {
                var path = productPath(c.html);
                if (!pool[path]) return false;
                delete pool[path];
                return true;
              });
              if (cards.length) shelves.push({ series: l.series, route: l.route, cards: cards });
            });
            shelves.sort(function (x, y) { return y.cards.length - x.cards.length; });
            var rest = Object.keys(pool).map(function (k) { return pool[k]; });
            if (!shelves.length && !rest.length) return null;
            return buildMore({ brand: brand, format: format, series: series, shelves: shelves, rest: rest });
          });
        }));
      }).then(function (sections) { return sections.filter(Boolean); });
    }).catch(function () { return []; });
  };

  function firstImage(html) {
    var m = html.match(/<img[^>]+src="([^"]+)"/);
    return m ? m[1] : "";
  }

  var moreUid = 0;
  function cardName(html) {
    var m = html.match(/class="name"[^>]*>\s*([^<]+?)\s*</);
    return m ? m[1].trim() : "";
  }

  /* Adaptiv panel efter verkligt innehåll:
     - 1 produkt totalt: kortet direkt, ingen hyllrubrik/antal/länk.
     - 1 serie (flera produkter): seriens namn en gång, en karusell,
       "Visa alla" till seriens serie x format-route.
     - flera serier/grupper: en karusell per grupp, rubrik = gruppnamn.
     Produkter utan serie: försiktig familjeetikett ur verifierad
     cannabinoidvokabulär ("CBD + CBN Vapes"), annars "Fler vapes".
     Varumärket nämns bara i panelens rubrik. */
  function buildMore(o) {
    moreUid += 1;
    var fmt = o.format.label.toLowerCase();
    var base = "hz8-more-" + moreUid;
    var title = "Fler " + fmt + " från " + o.brand;
    var groups = o.shelves.map(function (sh) {
      return { name: sh.series.name, cards: sh.cards, href: HZ8.link(sh.route) };
    });
    if (o.rest.length) {
      var fam = HZ8.catalog.familyLabel(o.rest.map(function (c) { return cardName(c.html); }));
      groups.push({ name: fam ? fam + " " + o.format.label : "Fler " + fmt, cards: o.rest, href: null, rest: true });
    }
    var total = groups.reduce(function (n, g) { return n + g.cards.length; }, 0);
    var mode = total === 1 ? "single" : groups.length === 1 ? "one" : "multi";

    var section = document.createElement("section");
    section.className = "hz8-more hz8-more--" + mode;
    section.setAttribute("aria-labelledby", base + "-title");
    var peekCards = groups.map(function (g) { return g.cards[0]; }).slice(0, 3);
    section.innerHTML =
      '<div class="hz8-more__bar">' +
        '<div class="hz8-more__text"><span class="hz8-kicker">Samma tillverkare</span>' +
        '<h2 class="hz8-more__title" id="' + base + '-title">' + HZ8.esc(title) + "</h2></div>" +
        '<div class="hz8-more__peek" aria-hidden="true">' + peekCards.map(function (c) {
          var src = firstImage(c.html);
          return src ? '<span class="hz8-more__peek-item"><img src="' + HZ8.esc(src) + '" alt="" loading="lazy" decoding="async" width="120" height="90"></span>' : "";
        }).join("") + "</div>" +
        '<button type="button" class="hz8-more__toggle" aria-expanded="false" aria-controls="' + base + '">' +
          '<span class="hz8-more__toggle-closed"><span class="hz8-visually-hidden">' + HZ8.esc(title) + "</span></span>" +
          '<span class="hz8-more__toggle-open">Visa mindre</span>' + HZ8.icon("chevron") +
        "</button>" +
      "</div>" +
      '<div class="hz8-more__region" id="' + base + '" inert aria-hidden="true"><div class="hz8-more__inner"></div></div>';
    var inner = section.querySelector(".hz8-more__inner");
    groups.forEach(function (g, i) {
      /* Enkelläge: gruppens sanna namn (serie eller familj, t.ex.
         "CBD + CBN Vapes") som liten bildtext -- ingen hyllrubrik. Den
         neutrala reservetiketten ("Fler vapes") upprepar bara panelen och
         utelämnas. */
      if (mode === "single" && !(g.rest && /^Fler /.test(g.name))) {
        var cap = document.createElement("p");
        cap.className = "hz8-more__caption";
        cap.textContent = g.name;
        inner.appendChild(cap);
      }
      inner.appendChild(HZ8.productRail({
        id: base + "-" + i,
        className: "hz8-prail--compact hz8-more__shelf",
        title: mode === "single" ? title : g.name,
        href: mode === "single" ? null : g.href,
        bare: mode === "single",
        hideCount: true,
        cards: g.cards,
        eager: true
      }));
    });
    var region = section.querySelector(".hz8-more__region");
    var toggle = section.querySelector(".hz8-more__toggle");
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") !== "true";
      section.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      region.inert = !open;
      if (open) region.removeAttribute("aria-hidden"); else region.setAttribute("aria-hidden", "true");
    });
    return section;
  }

  /* Relaterade sektionen hämtar data först när den närmar sig viewporten. */
  function whenNear(el, fn) {
    if (!("IntersectionObserver" in window)) { fn(); return; }
    var io = new IntersectionObserver(function (entries) {
      if (entries.some(function (e) { return e.isIntersecting; })) { io.disconnect(); fn(); }
    }, { rootMargin: "700px 0px" });
    io.observe(el);
  }

  /* Headerns kontrastläge över mastheaden ägs av 05-header.js
     (TONE_SECTIONS: html.hz8-series-hub .hz8-cat-hero = mörkt läge). */

  /* Serie x format-sida (t.ex. THCA Vapes): samma relation efter
     Nyehandels grid. */
  HZ8.comboRelated = function (root, ctx) {
    if (!ctx.series || !ctx.format) return;
    var route = ctx.series.routes[ctx.format.key];
    HZ8.relatedByManufacturer({ format: ctx.format, series: ctx.series, route: route }).then(function (sections) {
      if (!sections.length) return;
      var wrap = document.createElement("div");
      wrap.className = "hz8-combo-related";
      sections.forEach(function (sec) { wrap.appendChild(sec); });
      root.insertBefore(wrap, root.querySelector(".hz8-cat-guide"));
    });
  };


  /* ======================================================================
     Seriehubb, ny riktning (pilot). Återanvändbar komponent som styrs av
     SERIES_PILOTS -- aktiv bara för serier som har en post där (i den här
     rundan: Magic Sauce, THCbA, Nano-11, Core). D10 och utvalda
     cannabinoidkategorier använder samma mall via CATEGORY_HUBS.

     Data (inget hårdkodat): seriens produkter = union av seriens egen hubb
     (alla sidor) och alla serie x format-routes i relationskartan,
     deduplicerade på kanonisk produkt-URL. Format avgörs av produktens
     egen typ i namnet ("Vape -", "Cart -", "Buds –", "Hash –" ...) och
     bara om namnet saknar typ av källans format -- Nyehandels underkate-
     gorier blandar ibland format (m-s-vapes innehåller carten, m-s-buds
     haschen). Format utan produkter visas inte. Pris, lager, bild och
     länkar kommer ur Nyehandels kort.
     ====================================================================== */
  var FORMAT_TYPES = [
    { key: "vapes", label: "Vapes", one: "Vape", test: /^vapes?\b/i, sub: "Våra vapes i {s}-serien." },
    { key: "carts", label: "Carts", one: "Cart", test: /^(cart|cartridge)s?\b/i, sub: "Våra carts i {s}-serien." },
    { key: "buds", label: "Buds", one: "Buds", test: /^(buds?|blommor)\b/i, sub: "Utvalda buds från {s}-serien." },
    { key: "hasch", label: "Hasch", one: "Hasch", test: /^(hash|hasch)\b/i, sub: "Utvalt hasch från {s}-serien." },
    { key: "prerolls", label: "Pre-rolls", one: "Pre-roll", test: /^pre-?rolls?\b/i, sub: "Våra pre-rolls i {s}-serien." }
  ];
  /* TASK 17: efter migreringen börjar många namn med serien i stället för
     typen ("Magic Sauce 50% – Pre Rolls – 1g", "7% Nano11 – Prerolled –
     1 gram", "Faraoh THCbA Vape 2ml – 3-pack"). Reserv när prefixet saknas:
     typordet som eget ord var som helst i namnet, pre-rolls först (en
     pre-roll innehåller buds eller hasch). Inget träff -> källans format. */
  var FORMAT_WORDS = [
    { key: "prerolls", test: /\bpre[\s-]?rolls?\b|\bprerolled\b/i },
    { key: "carts", test: /\b(carts?|cartridges?)\b/i },
    { key: "vapes", test: /\bvapes?\b/i },
    { key: "buds", test: /\b(buds?|blommor)\b/i },
    { key: "hasch", test: /\b(hash|hasch)\b/i }
  ];
  var SERIES_PILOTS = {
    "Magic Sauce": {
      lead: "En serie. Flera format.",
      hero: {
        dir: "series-magic-sauce-hero-2026-10/",
        wide: ["magic-sauce-hero-v4-1920x744.webp", 1920, 744],
        desk: ["magic-sauce-hero-v4-1512x664.webp", 1512, 664],
        mobile: ["magic-sauce-hero-v4-mobile-900x1802.webp", 900, 1802]
      },
      formats: ["vapes", "carts", "buds", "hasch", "prerolls"],
      /* Syskonserie hos samma tillverkare, direkt efter formatets hylla.
         Medlemskap = plattformens Serie-attribut (verifierad relation),
         inte namn/varumärke/cannabinoidkategori. Tomt -> ingen rad. */
      siblings: [{ series: "D10", format: "vapes" },
        { series: "D10", format: "buds", on: ["hub", "pdp"] },
        { series: "D10", format: "hasch", on: ["hub", "pdp"] }],
      guide: { title: "Hitta ditt format", text: "Samma serie – olika sätt att hitta rätt.", cta: "Utforska formaten" },
      script: ["Sunsets &", "Higher Horizons"]
    },
    /* Ingressen namnger formaten ur livedatan ({formats}) -- aldrig en
       fast formatlista i copyn. */
    "THCbA": {
      lead: "{formats} samlade i en tydlig serieöversikt.",
      vapeOnlyLead: "Här hittar du THCbA-vapes från Faraoh. På produktsidan ser du vilka strains som finns och kan läsa mer om innehållet.",
      hero: {
        dir: "series-thcba-hero-2026-10/",
        wide: ["thcba-hero-1920x744.webp", 1920, 744],
        desk: ["thcba-hero-1512x664.webp", 1512, 664],
        mobile: ["thcba-hero-mobile-900x1802.webp", 900, 1802],
        pos: "50% 45%",
        posTablet: "50% 78%",
        leadMobile: "min(21ch, 46vw)"
      },
      formats: ["vapes", "carts"],
      guide: { title: "Hitta ditt format", text: "Utforska serien efter format.", cta: "Utforska formaten" }
    },
    /* Bara format med riktiga produkter visas; med ett enda format
       döljs guidekortet. */
    "Nano-11": {
      lead: "{formats} från Nano-11-serien.",
      hero: {
        dir: "series-nano11-hero-2026-10/",
        wide: ["nano11-hero-1920x744.webp", 1920, 744],
        desk: ["nano11-hero-1512x664.webp", 1512, 664],
        mobile: ["nano11-hero-mobile-900x1802.webp", 900, 1802],
        pos: "50% 45%",
        posTablet: "50% 78%",
        leadMobile: "min(21ch, 46vw)"
      },
      formats: ["buds", "hasch", "prerolls"],
      guide: { title: "Upptäck serien", text: "Hela Nano-11 samlat efter format.", cta: "Se produkterna" }
    },
    /* Core-familjen: Core-vapes och familjens buds/hasch i Nyehandels
       Core-kategori. Copyn namnger inga varumärken som inte finns live. */
    "Core": {
      displayName: "Hero",
      lead: "{formats} från Hero.",
      hero: {
        dir: "series-core-family-hero-2026-10/",
        wide: ["core-family-hero-1920x744.webp", 1920, 744],
        desk: ["core-family-hero-1512x664.webp", 1512, 664],
        mobile: ["core-family-hero-mobile-900x1802.webp", 900, 1802],
        /* Bred produktgrupp (20-77 % av höjden på desktop, från 37 % av
           bredden på mobil): högre fokus och smalare mobilingress. */
        pos: "50% 8%",
        posTablet: "50% 70%",
        leadMobile: "min(21ch, 33vw)"
      },
      formats: ["vapes", "buds", "hasch"],
      guide: { title: "Utforska familjen", text: "Hela familjen samlad efter format.", cta: "Se sortimentet" }
    }
  };
  var SH_MAX_PAGES = 8;
  var SH_STOCK = "smart-filter_in-stock";
  var ARROW_SVG = '<svg class="hz8-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var LEAF_SVG = '<svg viewBox="0 0 32 32" width="40" height="40" fill="none" stroke="currentColor" stroke-width="1.05" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M8.5 25.5C9.4 15.6 15.2 8.4 24.6 5.6c-.6 9.6-6.4 16.7-16.1 19.9z"/><path d="M8.5 25.5L20.4 11.2M12.4 20.6l-3.1-1.3M14.8 17.8l-3.4-1.1M17.2 14.9l-3.2-.8M14.6 20.4l3.4.4M17 17.6l3.2.2"/><path d="M6.4 27.6l2.1-2.1"/></svg>';

  function withParam(href, kv) { return href + (href.indexOf("?") === -1 ? "?" : "&") + kv; }
  /* En källa i sin helhet (Nyehandels paginering). Misslyckas -> null. */
  function allPages(route) {
    return Promise.all([HZ8.fetchPage(route, HZ8.categoryInfo), HZ8.fetchPage(route, HZ8.categoryCards)]).then(function (first) {
      var total = first[0].count, page1 = first[1];
      if (!total || !page1.length || total <= page1.length) return page1;
      var pages = Math.min(SH_MAX_PAGES, Math.ceil(total / page1.length));
      var jobs = [];
      for (var p = 2; p <= pages; p += 1) jobs.push(HZ8.fetchPage(withParam(route, "page=" + p), HZ8.categoryCards));
      return Promise.all(jobs).then(function (rest) { return page1.concat.apply(page1, rest); });
    }).catch(function () { return null; });
  }
  function decode(t) { return String(t || "").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim(); }
  function typeOf(name) {
    var n = decode(name);
    for (var i = 0; i < FORMAT_TYPES.length; i++) if (FORMAT_TYPES[i].test.test(n)) return FORMAT_TYPES[i].key;
    for (var j = 0; j < FORMAT_WORDS.length; j++) if (FORMAT_WORDS[j].test.test(n)) return FORMAT_WORDS[j].key;
    return "";
  }
  var CATEGORY_EXTRA_FORMATS = [
    { key: "isolat", label: "Isolat" },
    { key: "other", label: "Övriga produkter" }
  ];
  function fmtDef(key) {
    return FORMAT_TYPES.concat(CATEGORY_EXTRA_FORMATS).filter(function (f) { return f.key === key; })[0];
  }
  /* Delas med serie x format-mallen (80-category.js): produkttyp ur
     produktnamnet och seriens godkända formatrad ("Våra vapes i
     {s}-serien.") -- en källa, ingen andra lista. */
  HZ8.cardTypeOf = typeOf;
  HZ8.formatSub = function (key, seriesName) { var f = fmtDef(key); return f ? f.sub.replace("{s}", seriesName) : ""; };
  function sizeOf(name) {
    var m = decode(name).match(/(\d+(?:[.,]\d+)?)\s*(ml|g|gram)\b/i);
    return m ? m[1] + " " + (/^g/i.test(m[2]) ? "g" : "ml") : "";
  }
  function joinSv(list) { return list.length < 2 ? list.join("") : list.slice(0, -1).join(", ") + " och " + list[list.length - 1]; }

  /* Seriens produkter per format. */
  function seriesUnion(series) {
    var sources = [];
    if (series.hub) sources.push({ href: series.hub, key: "" });
    Object.keys(series.routes).forEach(function (k) { sources.push({ href: series.routes[k], key: k }); });
    return Promise.all(sources.map(function (s) { return allPages(s.href); })).then(function (lists) {
      var seen = {}, byFormat = {}, hubSet = null, failed = 0;
      lists.forEach(function (cards, i) {
        if (!cards) { failed += 1; return; }
        if (sources[i].key === "") hubSet = {};
        cards.forEach(function (c) {
          var path = productPath(c.html);
          if (!validCard(c)) return;
          if (hubSet && sources[i].key === "") hubSet[path] = true;
          var key = typeOf(cardName(c.html)) || sources[i].key;
          if (!key) return;
          /* TASK 26b: en variantprodukt i flera formatkällor (bas med Typ
             Buds/Hasch) läggs i varje formats rad; expand({ format })
             behåller bara varianterna i radens format. Saknar produkten Typ
             tas extraposterna bort efter expand (som förut: en rad). */
          if (seen[path]) {
            if (seen[path] !== key && /class="has-variants"/.test(c.html) && !(byFormat[key] || []).some(function (x) { return productPath(x.html) === path; })) (byFormat[key] = byFormat[key] || []).push({ html: c.html, __extra: true });
            return;
          }
          seen[path] = key;
          (byFormat[key] = byFormat[key] || []).push(c);
        });
      });
      /* TASK 23: paketkort bort, variantprodukter -> ett kort per variant
         (04-variant-cards) -- radernas kort, antal per format och totalen
         räknar kort. raw = produktlistorna (syskonseriernas märkesanalys). */
      var keys = Object.keys(byFormat);
      return Promise.all(keys.map(function (k) { return HZ8.variantCards.expand(byFormat[k], { format: k }); })).then(function (lists) {
        lists = lists.map(function (l) { return l.filter(function (c) { return !c.__extra || (c.variant && c.variant.format); }); });
        var cards = {}, total = 0;
        keys.forEach(function (k, i) { if (lists[i].length) { cards[k] = HZ8.variantCards.settle(lists[i], ""); total += lists[i].length; } });
        return { byFormat: cards, raw: byFormat, paths: seen, hubSet: hubSet, failed: failed, total: total, sources: sources.length };
      });
    });
  }

  /* Syskonserie (t.ex. D10) hos seriens egen tillverkare, i ett format.
     Verifierat medlemskap = formatets sida filtrerad på plattformens
     Serie-attribut (samma mekanism som seriens egna carts/hasch-routes).
     Dessutom: samma varumärke som seriens egna produkter i formatet, rätt
     produkttyp, och inget som redan finns i serien. Inga träffar -> null
     (raden döljs). En cannabinoidkategori som 10-oh-thc-vapes räknas inte. */
  function siblingSeries(sib, own, inSeries) {
    var format = HZ8.catalog.formatByKey(sib.format);
    var counts = {};
    own.forEach(function (c) { var b = cardBrand(c.html); if (b && !HZ8.catalog.isHouseBrand(b)) counts[b] = (counts[b] || 0) + 1; });
    var brand = Object.keys(counts).sort(function (x, y) { return counts[y] - counts[x]; })[0];
    if (!format || !brand) return Promise.resolve(null);
    /* TASK 17: seriens egen route i formatet (t.ex. d10-vapes) när den
       finns; Serie-filtret finns inte längre i Nyehandel. */
    var sibSeries = HZ8.catalog.build().series.filter(function (s) { return s.name === sib.series; })[0];
    var route = sibSeries && sibSeries.routes[sib.format] || withParam(format.href, "filters=" + encodeURIComponent("Serie_" + sib.series));
    return allPages(route).then(function (list) {
      var seen = {};
      var cards = (list || []).filter(function (c) {
        var p = productPath(c.html);
        if (!validCard(c) || inSeries[p] || seen[p]) return false;
        seen[p] = true;
        var name = cardName(c.html);
        /* TASK 25b: inga flerpack/paketartiklar i raden, oavsett enhet
           (paketartiklarna nås via köpmodulen, inte som egna kort). */
        if (SIB_MULTI.test(decode(name))) return false;
        return cardBrand(c.html) === brand && (typeOf(name) || sib.format) === sib.format;
      });
      if (!cards.length) return null;
      /* Samma variantkort som i seriens egna hyllor: en D10-produkt med
         flera strains ska inte krympa till ett enda tillverkarkort. */
      return Promise.all([HZ8.variantCards.expand(cards, { format: sib.format }), allPages(withParam(route, "filters=" + SH_STOCK))]).then(function (r) {
        var expanded = r[0];
        if (!expanded.length) return null;
        /* Lager för raden ur syskonseriens egen I lager-lista (samma källa
           som seriehubbens lager). Okänd källa -> ingen lagerrad (aldrig
           en gissning); variantkort har sitt eget lager. */
        var stock = null;
        if (r[1]) {
          stock = { known: {}, in: {} };
          cards.forEach(function (c) { stock.known[productPath(c.html)] = true; });
          r[1].forEach(function (c) { stock.in[productPath(c.html)] = true; });
        }
        return { brand: brand, format: format, cards: HZ8.variantCards.settle(expanded, ""), series: [sib.series], stock: stock };
      });
    });
  }
  /* TASK 25c: samma kortuppställning som hubbens D10 vape-ruta (variant-
     kort: produktlinjen som överrad, strain som titel). Katalogens namn
     "D10 50% – Porn Star OG – 5g" (exakt tre delar) -> överrad "D10 50% ·
     5g", titel "Porn Star OG". Annat namnmönster -> kortet orört. Hela
     namnet finns kvar i bildens alt/title och i data-hz8-product. */
  function lineCard(c) {
    var parts = decode(cardName(c.html)).split(/\s+[–-]\s+/);
    if (parts.length !== 3 || !parts.every(Boolean)) return c;
    var box = document.createElement("template");
    box.innerHTML = c.html;
    var nameEl = box.content.querySelector(".name"), brand = box.content.querySelector(".brand");
    if (!nameEl || !brand) return c;
    nameEl.setAttribute("data-hz8-product", parts.join(" – "));
    nameEl.textContent = parts[1];
    brand.setAttribute("data-hz8-brand", decode(brand.textContent));
    brand.textContent = parts[0] + " · " + parts[2];
    var out = {};
    Object.keys(c).forEach(function (k) { out[k] = c[k]; });
    out.html = box.innerHTML.trim();
    return out;
  }
  var SIB_MULTI = /[-–]\s*\d+\s*-?\s*pack\b|\bkollektion(en)?\b/i;
  function siblingOn(sb, where) { return (sb.on || ["hub"]).indexOf(where) !== -1; }

  /* TASK 25b: tillverkarens syskonserie på en produktsida (Magic Sauce
     buds -> D10 buds, hasch -> D10 hasch). Samma relation och samma ruta
     (shMore) som seriehubbens D10-rad efter Vapes. ctx: { series (katalog-
     serien), format (formatnyckel, ur produktens typ/kategori), exclude
     (produktens egen sökväg) }. Resultat: [section] (tomt = ingen ruta). */
  HZ8.pdpSiblingShelves = function (ctx) {
    var series = ctx && ctx.series, key = ctx && ctx.format;
    var cfg = series && SERIES_PILOTS[series.name];
    var sibs = cfg ? (cfg.siblings || []).filter(function (sb) { return sb.format === key && siblingOn(sb, "pdp"); }) : [];
    var route = series && series.routes[key];
    if (!sibs.length || !route) return Promise.resolve([]);
    return allPages(route).then(function (list) {
      if (!list) return [];
      var inSeries = {};
      list.forEach(function (c) { inSeries[productPath(c.html)] = true; });
      var own = list.filter(function (c) { return (typeOf(cardName(c.html)) || key) === key; });
      return Promise.all(sibs.map(function (sb) {
        return siblingSeries(sb, own, inSeries).then(function (extra) {
          if (!extra) return null;
          if (ctx.exclude) extra.cards = extra.cards.filter(function (c) { return productPath(c.html) !== ctx.exclude; });
          extra.cards = extra.cards.map(lineCard);
          return extra.cards.length ? shMore(extra, series, function () { return null; }) : null;
        }, function () { return null; });
      }));
    }).then(function (secs) { return (secs || []).filter(Boolean); });
  };

  function assetUrl(file) { return (window.HZ8_ASSET_BASE || "") + file; }

  function shHero(root, cfg) {
    var h = cfg.hero;
    var hero = document.createElement("section");
    hero.className = "hz8-sh-hero hz8-sh-hero--clay";
    hero.setAttribute("data-hz8-tone", "light");
    hero.setAttribute("aria-labelledby", "hz8-sh-h1");
    hero.innerHTML =
      '<picture class="hz8-sh-hero__art" aria-hidden="true">' +
        '<source media="(min-width: 1600px)" srcset="' + HZ8.esc(assetUrl(h.dir + h.wide[0])) + '" width="' + h.wide[1] + '" height="' + h.wide[2] + '">' +
        '<source media="(min-width: 768px)" srcset="' + HZ8.esc(assetUrl(h.dir + h.desk[0])) + '" width="' + h.desk[1] + '" height="' + h.desk[2] + '">' +
        '<img src="' + HZ8.esc(assetUrl(h.dir + h.mobile[0])) + '" alt="" width="' + h.mobile[1] + '" height="' + h.mobile[2] + '" decoding="async" fetchpriority="high">' +
      "</picture>" +
      '<div class="hz8-sh-hero__plaster" aria-hidden="true"></div>' +
      '<div class="hz8-sh-hero__scrim" aria-hidden="true"></div>' +
      '<div class="hz8-sh-hero__inner">' +
        '<div class="hz8-sh-hero__copy"><p class="hz8-sh-hero__lead"></p><p class="hz8-sh-hero__count" aria-live="polite"></p></div>' +
        '<aside class="hz8-sh-guide" aria-labelledby="hz8-sh-guide-title"><span class="hz8-sh-guide__emblem" aria-hidden="true">' + LEAF_SVG + "</span>" +
          '<div class="hz8-sh-guide__body"><p class="hz8-sh-guide__title" id="hz8-sh-guide-title">' + HZ8.esc(cfg.guide.title) + "</p>" +
          '<p class="hz8-sh-guide__text">' + HZ8.esc(cfg.guide.text) + "</p>" +
          '<a class="hz8-sh-cta" href="' + HZ8.esc(cfg.guide.href || "#hz8-sh-nav") + '"><span>' + HZ8.esc(cfg.guide.cta) + "</span>" + ARROW_SVG + "</a></div></aside>" +
        /* Dekor (sigill + skript) bara för serier med godkänd sådan. */
        (cfg.script ? '<div class="hz8-sh-decor" aria-hidden="true">' +
          '<p class="hz8-sh-decor__script">' + cfg.script.map(HZ8.esc).join("<br>") + "</p></div>" : "") +
      "</div>";
    /* Valfri seriespecifik bildfokus och mobil ingressbredd (data, inte
       en CSS-fork); utan värden gäller Magic Sauce-standarden. */
    if (h.pos) hero.style.setProperty("--sh-art-pos", h.pos);
    if (h.posMobile) hero.style.setProperty("--sh-art-pos-clay-m", h.posMobile);
    if (h.posTablet) hero.style.setProperty("--sh-art-pos-t", h.posTablet);
    if (h.leadMobile) hero.style.setProperty("--sh-lead-m", h.leadMobile);
    var copy = hero.querySelector(".hz8-sh-hero__copy");
    /* Brödsmulor: Nyehandels egna länkar (klon -- originalet i plattformens
       DOM rörs inte, döljs bara i piloten). */
    var crumbs = document.querySelector(".designer-breadcrumbs nav.breadcrumb");
    if (crumbs) {
      var c = crumbs.cloneNode(true);
      c.removeAttribute("id");
      c.querySelectorAll("[id]").forEach(function (e) { e.removeAttribute("id"); });
      if (cfg.displayName) {
        var nativeTitle = root.querySelector("article.category-description h1");
        if (nativeTitle) c.querySelectorAll("*").forEach(function (label) {
          if (!label.childElementCount && label.textContent.trim() === nativeTitle.textContent.trim()) label.textContent = cfg.displayName;
        });
      }
      copy.insertBefore(c, copy.firstChild);
    }
    /* Sidans enda H1 (kategorins egen, serverrenderade) flyttas in. */
    var h1 = root.querySelector("article.category-description h1");
    if (h1 && cfg.displayName) h1.textContent = cfg.displayName;
    if (h1) { h1.id = "hz8-sh-h1"; copy.insertBefore(h1, copy.querySelector(".hz8-sh-hero__lead")); }
    /* En mall med {formats} fylls först när datan finns (under
       beredskapsmasken, samtidigt som antalet). */
    hero.querySelector(".hz8-sh-hero__lead").textContent = cfg.lead.indexOf("{formats}") === -1 ? cfg.lead : "";
    return hero;
  }

  function shNavHtml(id, label, extraClass) {
    return '<nav class="hz8-sh-nav' + (extraClass ? " " + extraClass : "") + '" id="' + id + '" aria-label="' + HZ8.esc(label) + '"><ul class="hz8-sh-nav__list" role="list"></ul></nav>';
  }
  function navItems(list, items) {
    list.innerHTML = items.map(function (it) {
      return '<li><a class="hz8-sh-chip" href="#' + it.id + '" data-sh="' + it.key + '"' + (it.key === "all" ? ' aria-current="true"' : "") + '>' + HZ8.esc(it.label) +
        '<span class="hz8-sh-chip__n" aria-hidden="true">' + it.n + '</span><span class="hz8-visually-hidden">, ' + HZ8.esc(HZ8.countLabel(it.n)) + "</span></a></li>";
    }).join("");
  }

  /* Kortens egenskapschips (typ + volym/vikt ur namnet) och lagerrad
     (Nyehandels I lager-filter på seriens hubb). Lagerraden finns från
     start med reserverad höjd -- inget skift när datan kommer. */
  function decorateCards(scope, stock) {
    scope.querySelectorAll(".product-card").forEach(function (card) {
      var details = card.querySelector(".details"), wrapper = card.querySelector(".details-wrapper"), nameEl = card.querySelector(".name");
      if (!details || !wrapper) return;
      if (nameEl && nameEl.textContent.indexOf("&amp;") !== -1) nameEl.textContent = decode(nameEl.textContent);
      card.querySelectorAll("img[alt], img[title], [aria-label]").forEach(function (el) { ["alt", "title", "aria-label"].forEach(function (a) { var v = el.getAttribute(a); if (v && v.indexOf("&amp;") !== -1) el.setAttribute(a, decode(v)); }); });
      var name = nameEl ? nameEl.textContent : "";
      if (!details.querySelector(".hz8-pcardchips")) {
        var shelf = card.closest(".hz8-sh-category-hub .hz8-sh-shelf[data-sh]");
        var f = fmtDef(shelf ? shelf.dataset.sh : typeOf(name));
        var product = shelf && nameEl && nameEl.getAttribute("data-hz8-product");
        var size = sizeOf(product || name);
        var chips = [f && f.one, size].filter(Boolean);
        var row = document.createElement("p");
        row.className = "hz8-pcardchips";
        row.innerHTML = chips.map(function (t) { return '<span class="hz8-pcardchip">' + HZ8.esc(t) + "</span>"; }).join("");
        details.appendChild(row);
      }
      /* Trasig produktbild: neutral bildbrunn (samma mått, inget skift). */
      var img = card.querySelector(".product-card__image img");
      if (img && !img.hasAttribute("data-hz8-watch")) {
        img.setAttribute("data-hz8-watch", "");
        var broken = function () { var w = img.closest(".product-card__image"); if (w) w.classList.add("hz8-img-broken"); };
        img.addEventListener("error", broken);
        if (img.complete && !img.naturalWidth && img.getAttribute("src")) broken();
      }
      var stars = card.querySelector(".rating .nh-stars[title]");
      if (stars && !stars.parentNode.querySelector(".hz8-prate")) {
        var avg = parseFloat(stars.getAttribute("title"));
        if (avg > 0) { var rate = document.createElement("span"); rate.className = "hz8-prate"; rate.textContent = avg.toFixed(1).replace(".", ","); stars.insertAdjacentElement("afterend", rate); }
      }
      var st = details.querySelector(".hz8-pstock");
      if (!st) { st = document.createElement("p"); st.className = "hz8-pstock is-pending"; st.setAttribute("aria-hidden", "true"); details.appendChild(st); }
      if (!stock && card.getAttribute("data-hz8-instock") === null) return;
      var a = card.querySelector("a.product-card__image[href], .details a[href]");
      var path = a ? HZ8.path(a.getAttribute("href")).split("?")[0].replace(/\/\d+$/, "") : "";
      /* Utanför seriehubbens lagerkälla (t.ex. tillverkarens övriga):
         ingen gissning -- raden tas bort i stället för att stå tom. */
      /* TASK 23: variantkortets eget lager går före produktens. */
      var vAttr = card.getAttribute("data-hz8-instock");
      if (vAttr === null && !stock.known[path]) { st.hidden = true; return; }
      var inStock = vAttr !== null ? vAttr === "1" : !!stock.in[path];
      st.classList.remove("is-pending"); st.removeAttribute("aria-hidden");
      /* Bara vid ändring -- en ovillkorlig skrivning är en DOM-mutation
         som startar nästa HZ8.watch-omgång i en evig loop (TASK 01C). */
      var label = inStock ? "I lager" : "Slutsåld";
      if (st.textContent !== label) st.textContent = label;
      st.classList.toggle("is-out", !inStock);
      card.classList.toggle("hz8-is-soldout", !inStock);
      if (!inStock && !wrapper.querySelector(".hz8-psold")) {
        var sold = document.createElement("span");
        sold.className = "hz8-psold"; sold.textContent = "Slutsåld";
        sold.setAttribute("role", "button"); sold.setAttribute("aria-disabled", "true");
        sold.setAttribute("aria-label", "Slutsåld: " + name.trim());
        wrapper.appendChild(sold);
      }
    });
  }

  /* Hyllans rubrik: rälsens h2 med seriens namn; disclosure-rälsen får
     h4 (under disclosurens h3). */
  function retitle(rail, tag) {
    var t = rail.querySelector(".hz8-prail__title");
    if (!t || t.tagName.toLowerCase() === tag) return;
    var n = document.createElement(tag);
    Array.prototype.forEach.call(t.attributes, function (a) { n.setAttribute(a.name, a.value); });
    n.innerHTML = t.innerHTML;
    t.parentNode.replaceChild(n, t);
  }

  var shUid = 0;
  function shMore(extra, series, stock, opts) {
    opts = opts || {};
    shUid += 1;
    var base = "hz8-sh-more-" + shUid;
    var fmt = extra.format.label.toLowerCase();
    var title = (opts.compact && fmt === "hasch" ? "Mer " : "Fler ") + fmt + " från " + extra.brand;
    var support = "Upptäck " + joinSv(extra.series) + "-serien från " + extra.brand + ".";
    /* Små seriemärken (t.ex. D10) bara för verkliga serier i datan. */
    var tags = opts.compact ? "" : extra.series.slice(0, 2).map(function (n) { return '<span class="hz8-sh-more__tag">' + HZ8.esc(n) + "</span>"; }).join("");
    var sec = document.createElement("section");
    sec.className = "hz8-sh-more";
    sec.setAttribute("aria-labelledby", base + "-t");
    /* Vänsteridentitet: en riktig produktbild ur raden (ingen logotyp
       finns verifierad). */
    var peek = extra.cards.slice(0, 1).map(function (c) { var s = firstImage(c.html); return s ? '<span class="hz8-sh-more__peek-i"><img src="' + HZ8.esc(s) + '" alt="" width="64" height="64" loading="lazy" decoding="async"></span>' : ""; }).join("");
    sec.innerHTML =
      '<h3 class="hz8-sh-more__h"><button type="button" class="hz8-sh-more__btn" aria-expanded="false" aria-controls="' + base + '" aria-labelledby="' + base + '-t"' +
        (opts.compact ? '>' : ' aria-describedby="' + base + '-s">') +
        (peek ? '<span class="hz8-sh-more__peek" aria-hidden="true">' + peek + "</span>" : "") +
        '<span class="hz8-sh-more__txt"><span class="hz8-sh-more__row"><span class="hz8-sh-more__t" id="' + base + '-t">' + HZ8.esc(title) + "</span>" + tags + "</span>" +
          (opts.compact ? "" : '<span class="hz8-sh-more__s" id="' + base + '-s">' + HZ8.esc(support) + '<span class="hz8-visually-hidden"> ' + HZ8.esc(HZ8.countLabel(extra.cards.length)) + ".</span></span>") + "</span>" +
        '<span class="hz8-sh-more__chev" aria-hidden="true">' + HZ8.icon("chevron") + "</span></button></h3>" +
      '<div class="hz8-sh-more__region" id="' + base + '" role="region" aria-labelledby="' + base + '-t" hidden></div>';
    var btn = sec.querySelector("button"), region = sec.querySelector(".hz8-sh-more__region"), built = false;
    btn.addEventListener("click", function () {
      var open = btn.getAttribute("aria-expanded") !== "true";
      btn.setAttribute("aria-expanded", String(open));
      sec.classList.toggle("is-open", open);
      if (open && !built) {
        built = true;
        var rail = HZ8.productRail({ id: base + "-rail", className: opts.railClass || "hz8-sh-shelf hz8-sh-shelf--sub", title: extra.brand + " " + extra.format.label, bare: true, hideCount: true, cards: extra.cards, eager: true });
        retitle(rail, "h4");
        region.appendChild(rail);
        /* Radens egen lagerkälla (syskonserien) går före hubbens. */
        decorateCards(region, extra.stock || stock());
      }
      region.hidden = !open;
    });
    return sec;
  }

  function overlayOpen() {
    return !!(document.body.classList.contains("hz8-scroll-locked") ||
      document.querySelector("#hz8MobileDrawer.is-open, .hz8-msearch.is-open, #cart-side-wrap.is-active, .upselling-sidebar__container.is-active, .hz8-choice, .hz8-sheet.is-open"));
  }

  /* Djuplänk till ett format: asynkront innehåll ovanför målet (bilder,
     syskonrader) ändrar höjd efter första scrollen, så målet hamnade för
     högt -- under en synlig header. Hubbens faktiska layout bevakas
     (ResizeObserver) och målet justeras till sin scroll-margin-top
     (headerreserv + luft) vid varje storleksändring. Avslutas när layouten
     varit stilla en kort stund eller direkt när besökaren själv scrollar
     (hjul, touchdrag, tangentbord) -- ett klick, t.ex. på cookiebannern,
     avbryter inte. Taket är bara en säkerhetsspärr. */
  function holdAnchor(target) {
    var area = target.closest(".hz8-sh") || document.body;
    var done = false, quiet = 0, cap = 0, raf = 0, ro = null;
    var INPUT = ["wheel", "touchmove", "keydown"];
    function align() {
      raf = 0;
      if (done) return;
      var want = parseFloat(window.getComputedStyle(target).scrollMarginTop) || 0;
      var delta = target.getBoundingClientRect().top - want;
      if (Math.abs(delta) > 1) window.scrollTo({ top: window.scrollY + delta, behavior: "instant" });
    }
    function stop() {
      if (done) return;
      done = true;
      if (ro) ro.disconnect();
      window.clearTimeout(quiet); window.clearTimeout(cap);
      INPUT.forEach(function (ev) { window.removeEventListener(ev, stop, true); });
    }
    function settle() { window.clearTimeout(quiet); quiet = window.setTimeout(stop, 600); }
    INPUT.forEach(function (ev) { window.addEventListener(ev, stop, { capture: true, passive: true }); });
    target.scrollIntoView({ block: "start", behavior: "instant" });
    if ("ResizeObserver" in window) {
      ro = new ResizeObserver(function () { if (!raf) raf = window.requestAnimationFrame(align); settle(); });
      ro.observe(area);
    }
    settle();
    cap = window.setTimeout(stop, 8000);
  }

  function fitSeriesHero(hero) {
    /* Putsens kant följer textkolumnens verkliga högerkant (mätt), inte
       fotots crop. */
    var copy = hero.querySelector(".hz8-sh-hero__copy");
    function syncPlaster() {
      /* På seriens desktop ligger puts och dekor på fasta CSS-linjer. */
      if (document.documentElement.classList.contains("hz8-collection") &&
          window.matchMedia("(min-width: 1180px)").matches) return;
      var hr = hero.getBoundingClientRect();
      var right = 0;
      copy.querySelectorAll(":scope > *").forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (el.offsetParent && r.width) right = Math.max(right, r.left + (el.tagName === "H1" ? Math.min(r.width, el.scrollWidth) : r.width));
      });
      /* H1:ans text kan vara smalare än blocket: mät textens egen bredd. */
      var h1 = copy.querySelector("h1");
      if (h1) { var rg = document.createRange(); rg.selectNodeContents(h1); var tr = rg.getBoundingClientRect(); right = Math.max(right, tr.right); }
      var lead = copy.querySelector(".hz8-sh-hero__lead");
      if (lead) { var rg2 = document.createRange(); rg2.selectNodeContents(lead); right = Math.max(right, rg2.getBoundingClientRect().right); }
      hero.style.setProperty("--sh-pe", Math.round(right - hr.left) + "px");
      /* Samma kant relativt den centrerade innerytan (dekor och quizkort
         positioneras där; --sh-pe gäller putsen som täcker hela heron). */
      var inner = hero.querySelector(".hz8-sh-hero__inner");
      if (inner) hero.style.setProperty("--sh-pi", Math.round(right - inner.getBoundingClientRect().left) + "px");
      /* Säker zon under den delade headern: headerns underkant i vila + luft. */
      var m = document.querySelector("#store-header .main");
      if (m && window.scrollY < 4) {
        var gap = window.matchMedia("(max-width: 767px)").matches ? 16 : 24;
        hero.style.setProperty("--sh-top", Math.round(m.getBoundingClientRect().bottom - hr.top + gap) + "px");
      }
    }
    syncPlaster();
    window.requestAnimationFrame(syncPlaster);
    window.addEventListener("load", syncPlaster);
    if ("ResizeObserver" in window) new ResizeObserver(function () { window.requestAnimationFrame(syncPlaster); }).observe(copy);
    window.addEventListener("resize", function () { window.requestAnimationFrame(syncPlaster); }, { passive: true });
  }

  /* Hubbar som återanvänder Alla Vapes produktfria kustmotiv. CBD:s
     budskategori bekräftar även medlemskap för produkter utan typ i namn
     eller länk. Den ger inga extra produkter till CBD-hubbens sortiment. */
  var CATEGORY_HUBS = {
    "/sv/categories/d10-1": { name: "D10" },
    "/sv/categories/cbd": { name: "CBD", buds: "/sv/categories/cbd-buds-1" },
    "/sv/categories/h4cbd": { name: "H4CBD" },
    "/sv/categories/cbn": { name: "CBN" }
  };
  var CBD_COAST = {
    dir: "coastal-guide/", wide:["meadow.webp",2098,749], desk:["meadow.webp",2098,749],
    mobile:["meadow.webp",2098,749], pos:"52% 55%", posMobile:"67% 50%"
  };
  var COAST_HERO = {
    dir: "category-vapes-hero-2026-10/",
    wide: ["category-vapes-sunset-v4-1920.webp", 1920, 640],
    desk: ["category-vapes-sunset-v4-1512.webp", 1512, 560],
    mobile: ["category-vapes-sunset-v4-mobile.webp", 900, 1600],
    pos: "50% 30%",
    posMobile: "50% 18%"
  };

  /* Cannabinoidkategorier har ett eget verifierat sortiment men ingen
     serie i relationskartan. Utgå bara från deras egna produktkort.
     Typen på en verklig variant går före grundproduktens etikett. */
  function categoryUnion(series, config) {
    return Promise.all([
      allPages(series.hub),
      config.buds ? allPages(config.buds) : []
    ]).then(function (lists) {
      var seen = {}, buds = {};
      (lists[1] || []).forEach(function (c) { buds[productPath(c.html)] = true; });
      var base = (lists[0] || []).filter(function (card) {
        var path = productPath(card.html);
        if (!validCard(card) || seen[path]) return false;
        seen[path] = true;
        return true;
      });
      return HZ8.variantCards.expand(base).then(function (cards) {
        var byFormat = {};
        cards.forEach(function (card) {
          var path = card.path || productPath(card.html);
          var name = card.product || cardName(card.html);
          var slug = path.split("/").pop();
          var key = (card.variant && card.variant.format) || typeOf(name) || typeOf(slug);
          if (!key && /\b(isolat|isolate)\b/i.test(name + " " + slug)) key = "isolat";
          if (!key) key = buds[path] ? "buds" : "other";
          (byFormat[key] = byFormat[key] || []).push(card);
        });
        Object.keys(byFormat).forEach(function (key) { byFormat[key] = HZ8.variantCards.settle(byFormat[key], ""); });
        return { byFormat: byFormat, hubSet: seen, total: cards.length };
      });
    });
  }

  /* Samma kontroll används för CBD-buds och för produktens tillval.
     Kategorien innehåller även andra format. */
  HZ8.isCbdBud = function (name, path, brand) {
    var text = name + " " + path;
    return /\bcbd\b/i.test(text) && !/\b(pre[ -]?roll(?:ed|s)?|isolat[e]?|hasch|hash|cart[s]?|vapes?|batteri|oil|olja|paket|pack)\b/i.test(text)
      && (/\b(buds|blommor)\b/i.test(text) || /\bCBD\s*30\s*%/i.test(name) && /\b3[,.]5\s*g\b/i.test(name) && /\bcookies\b/i.test(path + " " + (brand || "")));
  };

  function subjectNav(nav, hero) {
    var topics = [
      {
        abbr: "CBD",
        name: "cannabidiol",
        lead: "På en etikett kan CBD stå för sig eller tillsammans med till exempel CBN.",
        more: "CBD och CBDA hör ihop. I hampaplantan bildas först CBDA (cannabidiolsyra), som kan omvandlas till CBD. I en labbrapport kan de därför stå på varsin rad. Står det i stället CBD och CBN är det två olika cannabinoider.",
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC9225410/"
      },
      {
        abbr: "CBN",
        name: "cannabinol",
        lead: "CBN har ett annat ursprung än CBD.",
        more: "CBN kan bildas när THC bryts ned i kontakt med syre. CBD bildas i stället från CBDA (cannabidiolsyra). Om ett analysintyg visar en halt för CBN behöver du läsa raden för THC separat för att se om även det ämnet har mätts.",
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC9225410/"
      },
      {
        abbr: "CBG",
        name: "cannabigerol",
        lead: "CBG och CBD har ett gemensamt ursprung i hampaplantan.",
        more: "I plantan finns CBGA (cannabigerolsyra). Det kan omvandlas till CBG eller ingå i växtens bildning av CBDA, som i sin tur kan bli CBD. På etiketten är det värt att läsa hela namnet. CBG och CBG9 är olika beteckningar.",
        url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8669157/"
      },
      {
        abbr: "THC-V",
        name: "tetrahydrocannabivarin",
        lead: "THC-V skrivs också THCV. Det är ett annat ämne än THC.",
        more: "Skillnaden sitter i en liten del av molekylen som kallas sidokedja. Hos THC-V har den tre kolatomer, hos THC fem. I en labbrapport behöver du därför leta efter just THCV. Ett värde för THC säger inget om halten THCV.",
        url: "https://pubs.acs.org/doi/full/10.1021/acs.jcim.3c01054"
      }
    ];
    var guide = document.createElement("section");
    guide.className = "hz8-subject-guide";
    guide.setAttribute("aria-label","Ämnesguide");
    guide.innerHTML = '<div class="hz8-field-nav" role="group" aria-label="Välj ämne"><strong>Ämnesguide</strong></div>' +
      '<div class="hz8-field-copy"><div><h2></h2><p></p></div><div class="hz8-field-more">' +
      '<details><summary>Så läser du en labbrapport</summary><p>Jämför produktnamn och sort med rapporten. Kontrollera analysdatum, vilka ämnen som mätts och vilken enhet som används.</p></details>' +
      '<details><summary>Vad står på etiketten?</summary><p>Leta efter ämnesnamn och halter. Gram och milliliter anger mängden i förpackningen. Procent anger andelen av ett ämne.</p></details></div></div>';
    var buttons = guide.firstChild;
    var info = guide.querySelector(".hz8-field-copy > div");
    info.setAttribute("aria-live","polite");
    var more = document.createElement("details");
    more.className = "hz8-field-read";
    more.innerHTML = '<summary></summary><p></p><a target="_blank" rel="noopener noreferrer"></a>';
    info.appendChild(more);
    var paths = ['<path d="M5 2h10l4 4v16H5zM14 2v6h5M9 17v-2m3 2v-5m3 5v-7"/>','<path d="M3 12l9-9h9v9l-9 9z"/><circle cx="16.5" cy="7.5" r="1.25"/>'];
    guide.querySelectorAll(".hz8-field-more summary").forEach(function (summary,i) {
      summary.insertAdjacentHTML("afterbegin", '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" width="30" height="30" aria-hidden="true">' + paths[i] + '</svg>');
    });
    function select(i) {
      var t = topics[i];
      buttons.querySelectorAll("button").forEach(function (b,j) { b.setAttribute("aria-pressed",String(i === j)); });
      guide.querySelector("h2").textContent = "Vad är " + t.abbr + "?";
      guide.querySelector("p").textContent = t.abbr + " står för " + t.name + ". " + t.lead;
      more.querySelector("summary").textContent = "Läs mer om " + t.abbr;
      more.querySelector("p").textContent = t.more;
      var source = more.querySelector("a");
      source.href = t.url;
      source.textContent = "Faktakälla om " + t.abbr + " (på engelska) ↗";
    }
    topics.forEach(function (topic,i) {
      var b = document.createElement("button");
      b.type = "button"; b.textContent = topic.abbr;
      b.addEventListener("click",function () { select(i); });
      buttons.appendChild(b);
    });
    select(0);
    nav.before(guide);
    var link = document.createElement("a");
    link.className = "hz8-field-jump"; link.href = "#hz8-sh-nav"; link.textContent = "Se sortimentet ↓";
    hero.querySelector(".hz8-sh-hero__copy").appendChild(link);
    nav.tabIndex = -1;
  }

  /* Nya gridden visas först när alla sidor kan verifieras. Den vanliga
     listan används för plattformens egna filter- och pagineringslänkar. */
  HZ8.mountLabel = function (root) {
    var path = location.pathname.replace(/\/$/, "");
    var buds = path === "/sv/categories/cbd-buds-1";
    if (!buds && !/^\/sv\/brand\/[^/]+$/.test(path)) return false;
    var container = root.querySelector(".designer-category");
    var article = root.querySelector(buds ? "article.category-description" : "article.brand-description");
    var crumb = document.querySelector(".designer-breadcrumbs .breadcrumb li:last-child");
    var h1 = root.querySelector("h1");
    var name = buds ? "CBD-buds" : ((h1 || crumb || {}).textContent || "").trim();
    if (!name || !container || !article) return false;
    var grid = root.querySelector("#category-products");
    var brandArt = {
      dir: "coastal-guide/", wide:["cliffs.webp",2098,749],
      desk:["cliffs.webp",2098,749], mobile:["cliffs.webp",2098,749],
      pos:"50% 62%", posMobile:"67% 50%"
    };
    var hero = shHero(root, { hero: buds ? CBD_COAST : brandArt, lead: "", guide: {
      title: name, text: "", cta: "Visa produkter", href: "#hz8-sortiment"
    } });
    hero.querySelector(".hz8-sh-guide").remove();
    var copy = hero.querySelector(".hz8-sh-hero__copy");
    if (!h1) { h1 = document.createElement("h1"); h1.textContent = name; }
    h1.id = "hz8-sh-h1"; h1.classList.add("title");
    if (buds) h1.textContent = name;
    var kicker = document.createElement("p");
    kicker.className = "hz8-label-kicker";
    kicker.textContent = buds ? "Kollektion" : "Varumärke";
    copy.insertBefore(h1, copy.querySelector(".hz8-sh-hero__lead"));
    copy.insertBefore(kicker, h1);
    var html = document.documentElement;
    html.classList.add("hz8-sh-masthead","hz8-collection","hz8-label");
    root.prepend(hero);
    fitSeriesHero(hero);

    var shelf = document.createElement("div");
    shelf.className = "hz8-label-tools"; shelf.id = "hz8-sortiment";
    var before = container.querySelector(".category-sort");
    var count = document.createElement("h2"); count.textContent = "Sortiment";
    shelf.appendChild(count);
    if (before) before.before(shelf); else container.before(shelf);
    if (buds) {
      var hub = document.createElement("a");
      hub.href = HZ8.link("/sv/categories/cbd");
      hub.textContent = "Till CBD-sidan →";
      shelf.appendChild(hub);
    }
    var subtitle = hero.querySelector(".hz8-sh-hero__lead");
    if (!article.textContent.trim() && !article.querySelector("img,video,a")) article.hidden = true;
    var last = "";
    function refresh() {
      if (!hero.isConnected || shelf.hidden) return;
      var entries = [], current = root.querySelector("#category-products");
      if (current) current.querySelectorAll(".product-card").forEach(function (el) {
        var a = el.querySelector('a[href*="/products/"]');
        var path = a && a.pathname;
        if (!path || HZ8.retiredProductCard(el) || el.classList.contains("hz8-pack-card")) return;
        var title = (el.querySelector(".name") || {}).textContent || "";
        var skip = buds && !HZ8.isCbdBud(title, path, (el.querySelector(".brand") || {}).textContent);
        if (buds) el.parentNode.classList.toggle("hz8-off-format", skip);
        if (skip) return;
        entries.push({name:title, path:path});
      });
      var signature = entries.map(function (e) { return e.path; }).join("|") + "/" + !!root.querySelector(".pagination a");
      if (last === signature) return;
      last = signature;
      var formats = [], map = [
        [/\b(batteri|batterier|510-battery)\b/i, "batterier"],
        [/\bpre[ -]?roll(?:s|ed)?\b/i, "pre-rolls"], [/\b(carts?|cartridges?)\b/i,"carts"],
        [/\b(vapes?|engångsvape)\b/i,"vapes"],[/\b(blommor|buds)\b/i,"buds"],
        [/\b(hasch|hash)\b/i,"hasch"], [/\b(isolat|isolate)\b/i,"isolat"]
      ];
      entries.forEach(function (e) {
        var match = map.find(function (m) { return m[0].test(e.name + " " + e.path); });
        if (match && formats.indexOf(match[1]) === -1) formats.push(match[1]);
      });
      var label = formats.length > 1 ? joinSv(formats.slice(0,3)) : "";
      var series = entries.some(function (e) { return /magic[ -]sauce/i.test(e.name); }) &&
        entries.some(function (e) { return /\bd10\b/i.test(e.name); });
      subtitle.textContent = buds ? "Jämför sorter, förpackningsstorlekar och priser." :
        series ? "Välj en serie eller utforska hela sortimentet." :
        label ? "Bland annat " + label + " från " + name + "." : "";
      count.textContent = entries.length ? (buds ? "Sortiment" : "Produkter från " + name) : "Inga produkter att visa";
      if (entries.length) {
        var labelCount = document.createElement("span");
        labelCount.textContent = HZ8.countLabel(entries.length) + (root.querySelector(".pagination a") ? " på den här sidan" : "");
        count.appendChild(labelCount);
      }
    }
    HZ8.cardLabels = {add:"Lägg till",addShort:"Lägg till",variants:"Välj alternativ",variantsShort:"Välj",variantsAria:"Välj alternativ"};
    HZ8.relabelCards();
    HZ8.watch(refresh);
    if (grid && HZ8.labelCatalogue && !/[?&](?:page|filters|sort)(?:=|%5B|\[)/i.test(location.search)) {
      HZ8.labelCatalogue.brand({root:root, hero:hero, shelf:shelf, grid:grid, buds:buds, name:name, path:path});
    }
    if (!grid && !buds) {
      var back = document.createElement("a");
      back.href = HZ8.link("/sv/categories/alla-produkter"); back.textContent = "Alla produkter →";
      shelf.appendChild(back);
    }
    return true;
  };


  HZ8.categorySeriesHub = function (root, ctx) {
    var path = location.pathname.replace(/\/$/, "");
    var config = CATEGORY_HUBS[path];
    if (!config) return false;
    var search = new URLSearchParams(location.search);
    if (!["filters", "sort", "page"].some(function (key) { return search.has(key); })) {
      var existing = ctx && ctx.type === "series-hub" && ctx.series;
      var series = existing || { name: config.name, hub: path, routes: {} };
      seriesHubPilot(root, series, {
        hero: config.name === "CBD" ? CBD_COAST : COAST_HERO,
        lead: "{formats} i kategorin " + config.name + ".",
        guide: { title: "Upptäck " + config.name, text: "Se sortimentet efter format.", cta: "Utforska formaten" },
        formats: FORMAT_TYPES.concat(CATEGORY_EXTRA_FORMATS).map(function (f) { return f.key; }),
        categoryHub: true,
        nativeCategory: existing ? null : config
      });
      return true;
    }
    return false;
  };

  /* Befintliga filter-, sorterings- och sidlänkar visar fortfarande
     Nyehandels riktiga resultat med samma fristående hero. */
  HZ8.categorySeriesHero = function (root) {
    var config = CATEGORY_HUBS[location.pathname.replace(/\/$/, "")];
    if (!config) return;
    var catalog = root.querySelector(".hz8-hub") || document.getElementById("category-products");
    if (!catalog) return;
    if (!catalog.id) catalog.id = "hz8-sh-category-products";
    var originalLead = root.querySelector(".hz8-cat-lead");
    var hero = shHero(root, {
      hero: COAST_HERO,
      lead: originalLead ? originalLead.textContent.trim() : "",
      guide: { title: "Upptäck " + config.name, text: "Se sortimentet i den här kategorin.", cta: "Visa produkterna", href: "#" + catalog.id }
    });
    document.documentElement.classList.add("hz8-sh-masthead");
    root.insertBefore(hero, root.firstChild);
    fitSeriesHero(hero);

    var count = hero.querySelector(".hz8-sh-hero__count");
    HZ8.watch(function () {
      var source = document.getElementById("products_count");
      var current = source && source.textContent.match(/\d+/);
      var label = current ? HZ8.countLabel(+current[0]) : "";
      if (count.textContent !== label) count.textContent = label;
    });
  };

  function seriesHubPilot(root, series, cfg) {
    var html = document.documentElement;
    html.classList.add("hz8-sh-pilot");
    if (cfg.categoryHub) html.classList.add("hz8-sh-category-hub");
    var displayName = cfg.displayName || series.name;
    var isMagicSauce = series.name === "Magic Sauce";
    html.classList.toggle("hz8-sh-magic-sauce", isMagicSauce);
    html.classList.add("hz8-collection");
    HZ8.cardLabels = {
      add: "Lägg till", addShort: "Lägg till", variants: "Välj", variantsShort: "Välj", variantsAria: "Välj alternativ",
      addIcon: '<svg class="hz8-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6 8h12l-1 12H7z"/><path d="M9 8V7a3 3 0 0 1 6 0v1"/></svg>',
      variantsIcon: ""
    };
    if (HZ8.relabelCards) HZ8.relabelCards();

    var wrap = document.createElement("div");
    wrap.className = "hz8-sh";
    var hero = shHero(root, cfg);
    wrap.appendChild(hero);
    var isCbd = cfg.nativeCategory && cfg.nativeCategory.name === "CBD";
    /* Formatraden finns från start (reserverad höjd); chippen fylls när
       datan finns. */
    wrap.insertAdjacentHTML("beforeend", shNavHtml("hz8-sh-nav", displayName + " efter format"));
    var nav = wrap.querySelector("#hz8-sh-nav");
    if (isCbd) {
      html.classList.add("hz8-cbd-index");
      hero.querySelector("#hz8-sh-h1").textContent = "CBD & andra cannabinoider";
      subjectNav(nav,hero);
    }
    var shelves = document.createElement("div");
    shelves.className = "hz8-sh-shelves is-loading";
    shelves.id = "hz8-sh-shelves";
    shelves.setAttribute("aria-busy", "true");
    /* Hyllornas innehåll (bilder, lagerrader med reserverad höjd,
       syskonserier) håller inte sidan bakom beredskapsmasken -- bara
       hyllcontainerns egen markör, som släpps samtidigt som heroantal,
       ingress och formatraden fylls (TASK 01C, se 00-bootstrap.js). */
    shelves.setAttribute("data-hz8-defer", "");
    wrap.appendChild(shelves);
    /* Efter hyllorna: andra serier (TASK 04A, upptäcktsaxeln). Hubben
       visar redan seriens alla format, så nedre upptäckt = övriga riktiga
       serier, aktuell serie utesluten. Formathyllorna är hubbens kompletta
       sortiment, så Nyehandels dubblerade grid förblir dold och ingen
       "Visa hela sortimentet"-knapp skapas. Den äldre serierälsen (alla
       serier inklusive aktuell och pausade) används inte längre. */
    var seriesRail = root.querySelector(".hz8-cat-rails .hz8-rail--series");
    if (seriesRail) seriesRail.remove();
    var after = document.createElement("div");
    after.className = "hz8-sh-after";
    if (HZ8.crossDiscovery) after.appendChild(HZ8.crossDiscovery.otherSeries(series));
    wrap.appendChild(after);
    root.insertBefore(wrap, root.firstChild);

    var dock = document.createElement("div");
    dock.className = "hz8-sh-dock";
    dock.innerHTML = shNavHtml("hz8-sh-dock", "Snabbval: " + displayName + " efter format", "hz8-sh-nav--dock");
    dock.setAttribute("aria-hidden", "true");
    dock.inert = true;
    document.body.appendChild(dock);

    fitSeriesHero(hero);

    function showNativeCatalog() {
      if (!cfg.categoryHub || !document.getElementById("category-products")) return false;
      html.classList.add("hz8-hub-grid-open");
      shelves.remove();
      nav.remove();
      var jump = hero.querySelector(".hz8-field-jump");
      if (jump) jump.href = "#category-products";
      hero.querySelector(".hz8-sh-guide").hidden = true;
      hero.querySelector(".hz8-sh-hero__lead").textContent = "";
      return true;
    }

    var stock = null;
    var assortment = cfg.nativeCategory ? categoryUnion(series, cfg.nativeCategory) : seriesUnion(series);
    assortment.then(function (u) {
      shelves.removeAttribute("aria-busy");
      shelves.classList.remove("is-loading");
      if (u.failed && showNativeCatalog()) return;
      var keys = cfg.formats.filter(function (k) { return (u.byFormat[k] || []).length; });
      var count = hero.querySelector(".hz8-sh-hero__count");
      if (!keys.length) {
        if (showNativeCatalog()) return;
        shelves.innerHTML = '<p class="hz8-state hz8-state--error">Produkterna kunde inte laddas just nu. <a href="' + HZ8.esc(HZ8.link(series.hub || location.pathname)) + '">Ladda om sidan</a></p>';
        nav.hidden = true;
        return;
      }
      if (isCbd && HZ8.labelCatalogue) {
        var cbdGrid = HZ8.labelCatalogue.cbd(u.byFormat);
        if (cbdGrid) {
          nav.replaceWith(cbdGrid);
          shelves.remove();
          dock.remove();
          return;
        }
      }
      count.textContent = HZ8.countLabel(u.total);
      /* Guidekortet (formatval) bara när serien har minst två format med
         produkter (designkontraktet) -- annars pekar det på en rad med ett
         enda val. Sätts under beredskapsmasken, inget hopp efter reveal. */
      if (keys.length < 2) { var guideEl = hero.querySelector(".hz8-sh-guide"); if (guideEl) guideEl.hidden = true; hero.classList.add("is-one-format"); }
      var labels = keys.map(function (k) { return fmtDef(k).label.toLowerCase(); });
      var fl = joinSv(labels);
      var lead = hero.querySelector(".hz8-sh-hero__lead");
      if (cfg.vapeOnlyLead && !u.failed && keys[0] === "vapes" && Object.keys(u.byFormat).length === 1) {
        lead.textContent = cfg.vapeOnlyLead;
      } else {
        lead.textContent = cfg.lead.indexOf("{formats}") === -1 ? cfg.lead + " Utforska " + fl + "." :
          cfg.lead.replace("{formats}", cfg.lead.indexOf("{formats}") === 0 ? fl.charAt(0).toUpperCase() + fl.slice(1) : fl);
      }
      var slug = (series.hub ? HZ8.path(series.hub).split("/").pop() : series.name.toLowerCase().replace(/\s+/g, "-"));
      var items = keys.map(function (k) { return { key: k, id: slug + "-" + k, label: fmtDef(k).label, n: u.byFormat[k].length }; });
      var all = { key: "all", id: "hz8-sh-shelves", label: "Alla", n: u.total };
      navItems(nav.querySelector("ul"), isMagicSauce ? items : [all].concat(items));
      navItems(dock.querySelector("ul"), items);
      keys.forEach(function (k) {
        var f = fmtDef(k), route = series.routes[k];
        var rail = HZ8.productRail({
          id: slug + "-" + k,
          className: "hz8-sh-shelf",
          title: cfg.displayName ? f.label + " från " + displayName : series.name + " " + f.label,
          href: isCbd && k === "buds" ? HZ8.link(cfg.nativeCategory.buds) : route ? HZ8.link(route) : null,
          cards: u.byFormat[k],
          limit: cfg.nativeCategory ? u.byFormat[k].length : 30,
          eager: true
        });
        rail.setAttribute("data-sh", k);
        var t = rail.querySelector(".hz8-prail__title");
        if (t && f.sub && !cfg.nativeCategory && !cfg.displayName) t.insertAdjacentHTML("afterend", '<p class="hz8-sh-shelf__sub">' + HZ8.esc(f.sub.replace("{s}", series.name)) + "</p>");
        shelves.appendChild(rail);
        (cfg.siblings || []).filter(function (sb) { return sb.format === k && siblingOn(sb, "hub"); }).forEach(function (sb) {
          var slot = document.createElement("div");
          slot.className = "hz8-sh-more-slot";
          shelves.appendChild(slot);
          siblingSeries(sb, u.raw[k] || [], u.paths).then(function (extra) {
            if (!extra) { slot.remove(); return; }
            if (isMagicSauce && k !== "vapes") extra.cards = extra.cards.map(lineCard);
            slot.appendChild(shMore(extra, series, function () { return stock; }, { compact: isMagicSauce }));
          }).catch(function () { slot.remove(); });
        });
      });
      decorateCards(shelves, null);
      /* Lager: Nyehandels I lager-filter på seriens hubb (alla sidor). */
      if (series.hub && u.hubSet) {
        allPages(withParam(series.hub, "filters=" + SH_STOCK)).then(function (cards) {
          if (!cards) return;
          stock = { known: u.hubSet, in: {} };
          cards.forEach(function (c) { stock.in[productPath(c.html)] = true; });
          decorateCards(wrap, stock);
        });
      }
      HZ8.watch(function () { decorateCards(wrap, stock); });
      bindNav(items);
    }).catch(function () {
      shelves.removeAttribute("aria-busy");
      shelves.classList.remove("is-loading");
      if (showNativeCatalog()) return;
      shelves.innerHTML = '<p class="hz8-state hz8-state--error">Produkterna kunde inte laddas just nu.</p>';
    });

    /* ---- Ankarnavigering, scrollspy och mobil dock ---- */
    function bindNav(items) {
      var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
      var mobile = window.matchMedia("(max-width: 767px)");
      var active = "all";
      function setActive(k) {
        if (k === active) return;
        active = k;
        [nav, dock].forEach(function (n) {
          n.querySelectorAll(".hz8-sh-chip").forEach(function (a) {
            if (a.getAttribute("data-sh") === k) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
          });
        });
        /* Valt chip in i dockans synliga del -- bara vågrätt. */
        var list = dock.querySelector("ul"), chip = dock.querySelector('[data-sh="' + k + '"]');
        if (list && chip && !isMagicSauce) {
          var li = chip.parentNode, left = li.offsetLeft - (list.clientWidth - li.offsetWidth) / 2;
          list.scrollTo({ left: Math.max(0, left), behavior: reduce.matches ? "auto" : "smooth" });
        }
      }
      wrap.addEventListener("click", go);
      dock.addEventListener("click", go);
      function go(e) {
        var a = e.target.closest && e.target.closest('a[href^="#hz8-sh-"], a.hz8-sh-chip');
        if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
        var id = a.getAttribute("href").slice(1), target = document.getElementById(id);
        if (!target) return;
        e.preventDefault();
        if (location.hash !== "#" + id) history.pushState(null, "", "#" + id);
        target.scrollIntoView({ behavior: reduce.matches ? "auto" : "smooth", block: "start" });
        var focusEl = target.querySelector(".hz8-prail__title") || (target.id === "hz8-sh-nav" ? target.querySelector("a") : target);
        if (focusEl) { if (!focusEl.hasAttribute("tabindex") && focusEl.tagName !== "A") focusEl.setAttribute("tabindex", "-1"); focusEl.focus({ preventScroll: true }); }
        var k = a.getAttribute("data-sh"); if (k) setActive(k);
      }
      /* Scrollspy: sista hyllan vars topp passerat en mätlinje ~40 % ned i
         vyn; ovanför första hyllan (eller om hela sidan ryms) = Alla.
         Beräknas från läget vid varje scroll -- en IntersectionObserver
         lämnade fel format aktivt när linjen låg mellan två hyllor. */
      var rails = Array.prototype.slice.call(shelves.querySelectorAll(":scope > .hz8-sh-shelf"));
      function spy() {
        if (document.documentElement.scrollHeight <= window.innerHeight + 2) { setActive("all"); return; }
        var line = window.innerHeight * .4, cur = "all";
        rails.forEach(function (r) { if (r.getBoundingClientRect().top <= line) cur = r.getAttribute("data-sh"); });
        setActive(cur);
      }
      var spyRaf = 0;
      window.addEventListener("scroll", function () { if (!spyRaf) spyRaf = window.requestAnimationFrame(function () { spyRaf = 0; spy(); }); }, { passive: true });
      window.addEventListener("resize", spy, { passive: true });
      spy();

      /* Dock: bara mobil, först när hela originalraden lämnat vyn uppåt,
         aldrig samtidigt med den, inte bakom overlays. Den lämnar så fort
         hubbens slut (efter serieraden) kommer in i vyn, så den aldrig
         ligger över kundservice eller footern. */
      var navGone = false, nearFoot = false, pastEnd = false;
      function syncDock() {
        var show = mobile.matches && navGone && !nearFoot && !pastEnd && !overlayOpen();
        if (dock.classList.contains("is-on") === show) return;
        dock.classList.toggle("is-on", show);
        dock.setAttribute("aria-hidden", show ? "false" : "true");
        dock.inert = !show;
        html.classList.toggle("hz8-sh-dock-on", show);
      }
      new IntersectionObserver(function (en) { var e = en[0]; navGone = !e.isIntersecting && e.boundingClientRect.bottom <= 0; syncDock(); }, { threshold: 0 }).observe(nav);
      var end = document.createElement("div");
      end.className = "hz8-sh-end";
      end.setAttribute("aria-hidden", "true");
      wrap.appendChild(end);
      new IntersectionObserver(function (en) { var e = en[0]; pastEnd = e.isIntersecting || e.boundingClientRect.top < 0; syncDock(); }, { threshold: 0 }).observe(end);
      var foot = document.querySelector(".hz8-footer, footer.page-footer");
      if (foot) new IntersectionObserver(function (en) { nearFoot = en[0].isIntersecting; syncDock(); }, { rootMargin: "0px 0px 40px 0px", threshold: 0 }).observe(foot);
      var raf = 0;
      new MutationObserver(function () { if (!raf) raf = window.requestAnimationFrame(function () { raf = 0; syncDock(); }); })
        .observe(document.body, { attributes: true, subtree: true, attributeFilter: ["class", "aria-modal", "hidden"] });
      mobile.addEventListener("change", syncDock);
      if (location.hash && document.getElementById(location.hash.slice(1))) window.setTimeout(function () { holdAnchor(document.getElementById(location.hash.slice(1))); }, 300);
      /* Efter webbläsarens egen scrollåterställning (annars skrivs ankaret
         över vid framåt/bakåt). */
      window.addEventListener("popstate", function () { window.setTimeout(function () { var t = location.hash && document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView({ block: "start" }); }, 60); });
    }
  }

  HZ8.seriesHub = function (root, ctx) {
    var series = ctx.series;
    if (SERIES_PILOTS[series.name]) { seriesHubPilot(root, series, SERIES_PILOTS[series.name]); return; }
    var map = HZ8.catalog.build();
    document.documentElement.classList.add("hz8-series-hub");
    /* Masthead: kategoritoppen (80-category.js) i seriens mörka uttryck;
       accentlinje som eget dekorativt element. */
    var masthead = root.querySelector(".hz8-cat-hero");
    var rule = document.createElement("span");
    rule.className = "hz8-masthead__rule";
    rule.setAttribute("aria-hidden", "true");
    root.appendChild(rule);
    var hub = document.createElement("div");
    hub.className = "hz8-hub";
    hub.setAttribute("data-hz8-cat", "hub");

    map.formats.forEach(function (f) {
      var route = series.routes[f.key];
      if (!route || f.seriesless) return;
      var rail = HZ8.productRail({
        id: f.key,
        className: "hz8-hub__rail hz8-prail--compact",
        title: series.name + " " + f.label,
        titleHref: HZ8.link(route),
        href: HZ8.link(f.href),
        allLabel: "Alla " + f.label.toLowerCase(),
        source: route,
        variants: true,
        onEmpty: function () {
          var navItem = root.querySelector('[data-hz8-local="' + f.key + '"]');
          if (navItem) navItem.remove();
        },
        onRender: function () {
          HZ8.fetchPage(route, HZ8.categoryInfo).then(function (info) {
            /* TASK 23: hela källan på rälsens sida -> antal kort (varianter,
               utan paket); annars Nyehandels produktantal. */
            var n = rail.__cards != null && info.count != null && rail.__products >= info.count ? rail.__cards : info.count;
            if (n != null) rail.querySelector(".hz8-prail__count").textContent = HZ8.countLabel(n);
          }).catch(function () {});
        }
      });
      hub.appendChild(rail);
      var slot = document.createElement("div");
      slot.className = "hz8-hub__related";
      hub.appendChild(slot);
      whenNear(rail, function () {
        HZ8.relatedByManufacturer({ format: f, series: series, route: route }).then(function (sections) {
          if (sections.length && rail.isConnected) sections.forEach(function (sec) { slot.appendChild(sec); }); else slot.remove();
        });
      });
    });

    /* Hela seriens native grid (filter/sortering) bakom en knapp. */
    var counter = document.getElementById("products_count");
    var total = counter && (counter.textContent.match(/(\d+)/) || [])[1];
    var gridToggle = document.createElement("div");
    gridToggle.className = "hz8-hub__grid-toggle";
    gridToggle.innerHTML = '<button type="button" class="hz8-btn hz8-btn--dark" aria-expanded="false" aria-controls="category-products">Visa hela sortimentet i ' +
      HZ8.esc(series.name) + (total ? " (" + total + ")" : "") + "</button>";
    gridToggle.querySelector("button").addEventListener("click", function (e) {
      var open = document.documentElement.classList.toggle("hz8-hub-grid-open");
      e.currentTarget.setAttribute("aria-expanded", String(open));
      e.currentTarget.textContent = open ? "Dölj hela sortimentet" : "Visa hela sortimentet i " + series.name + (total ? " (" + total + ")" : "");
      if (open) { var grid = document.querySelector(".designer-category"); if (grid) grid.scrollIntoView({ block: "start" }); }
    });
    hub.appendChild(gridToggle);

    root.insertBefore(hub, root.querySelector(".designer-category"));

    /* Hash-navigation till raderna. */
    root.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("[data-hz8-local]");
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
      e.preventDefault();
      var key = a.getAttribute("data-hz8-local");
      if (location.hash !== "#" + key) history.pushState(null, "", "#" + key);
      focusRail(key);
    });
    window.addEventListener("popstate", function () { if (location.hash) focusRail(location.hash.slice(1)); });
    if (location.hash) window.setTimeout(function () { focusRail(location.hash.slice(1)); }, 400);
  };
})();
