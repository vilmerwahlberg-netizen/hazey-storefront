(function () {
  "use strict";

  var HZ8 = window.HZ8;

  /* Serieremsan (startsidan, sektion 2, 2026-12-02). Ersätter de fem
     seriekorten "Våra populära serier". Facit:
     HZY/design/homepage-bc-direction-2026-11-12/home-desktop-concept.png
     (remsan under Bästsäljare) och mobile-upper-393.png (kustkortet).
     Bakgrund: theme8/assets/home-series-strip-2026-12/ (ren bild, ingen
     text); all text och alla länkar är HTML. Seriehubbarna verifierade
     mot katalogen 2026-12-02 (200 + produkter): magic-sauce 22,
     hero-vapes 6 (Core-familjen, 06-catalog-map.js), d10-1 9, thcba 1. */
  var STRIP_LINKS = [
    { name: "Magic Sauce", href: "/sv/categories/magic-sauce" },
    { name: "Hero", href: "/sv/categories/hero-vapes" },
    { name: "D10", href: "/sv/categories/d10-1" },
    { name: "THCbA", href: "/sv/categories/thcba" }
  ];
  var STRIP_ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 12h13M13 6l6 6-6 6"/></svg>';

  /* Desktop: rubrik + pil (till "Utvalda serier") och fyra serielänkar.
     Mobil: hela kortet är EN länk till "Utvalda serier"; serielänkarna
     döljs där (inga små länkar ovanpå bilden). Ingen nästlad <a>. */
  function seriesStripHtml() {
    var links = STRIP_LINKS.map(function (l) {
      return '<li><a class="hz8-sstrip__link" href="' + HZ8.esc(HZ8.link(l.href)) + '">' + l.name + '</a></li>';
    }).join("");
    return '<section class="hz8-home__section hz8-sstrip" aria-labelledby="hz8-sstrip-title">' +
      '<div class="hz8-sstrip__decor" aria-hidden="true"><span class="hz8-sstrip__shade"></span><span class="hz8-sstrip__branch"></span></div>' +
      '<div class="hz8-sstrip__panel">' +
      '<div class="hz8-sstrip__lead">' +
      '<p class="hz8-sstrip__eyebrow"><span class="hz8-sstrip__d">Utforska våra serier</span><span class="hz8-sstrip__m">Våra serier</span></p>' +
      '<h2 class="hz8-sstrip__title" id="hz8-sstrip-title"><span class="hz8-sstrip__d">Hitta din favoritserie</span><span class="hz8-sstrip__m">Magic Sauce /<br>Hero / D10</span></h2>' +
      '<p class="hz8-sstrip__text hz8-sstrip__m">Hitta rätt serie för dig.</p>' +
      '</div>' +
      /* Pilen: på mobil sträcks dess klickyta över hela kortet (::after). */
      '<a class="hz8-sstrip__go" href="#hz8-sedu-title"><span class="hz8-visually-hidden">Till Utvalda serier</span><span class="hz8-sstrip__arrow">' + STRIP_ARROW + '</span></a>' +
      '<nav class="hz8-sstrip__nav" aria-label="Serier"><ul>' + links + '</ul></nav>' +
      '</div></section>';
  }

  /* ---- "Våra produkter" (2026-10-08): kategorihylla + riktiga produktkort.
     Data: Nyehandels egna listor sorterade "Mest populära" -- "Alla" =
     katalogportalen, övriga = formatens sidor ur relationskartan
     (06-catalog-map.js). Pris, namn, bild och variantmarkering ur
     kortet; köpbarhet, lager och omdömen ur HZ8.productState (produkt-
     sidan + Nyehandels product/state). Ingen siffra eller text gissas. */
  var SHELF = [
    { key: "all", label: "Alla produkter", short: "Alla", icon: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>' },
    /* Påse, inte blad -- neutral formatikon. */
    { key: "buds", label: "Buds", icon: '<path d="M7 8h10l1.2 12H5.8z"/><path d="M8 8l1-3.5h6L16 8"/><path d="M9.5 12.5h5"/>' },
    { key: "hasch", label: "Hasch", icon: '<path d="M3.5 11l8.5-4.5 8.5 4.5-8.5 4.5z"/><path d="M3.5 11v3.5l8.5 4.5 8.5-4.5V11"/><path d="M12 15.5V19"/>' },
    { key: "carts", label: "Carts", icon: '<path d="M10.5 3h3v3h-3z"/><path d="M9 6h6v10.5H9z"/><path d="M9 10.5h6"/><path d="M10 16.5h4V21h-4z"/>' },
    { key: "vapes", label: "Vapes", icon: '<path d="M10.5 2.5h3v3h-3z"/><rect x="8" y="5.5" width="8" height="16" rx="2.6"/><path d="M11 17.5h2"/>' }
  ];
  /* Skyltfönster (2026-12-02): fem kort på desktop (>=1024), fyra
     (2x2 / 4 i rad) under. Urvalet hämtas alltid som fem KÖPBARA kort
     (lager enligt HZ8.productState) och visas med antalet för aktuell
     bredd -- inga dolda extrakort, ingen halv andra rad. */
  var PICK = 5;
  var MQ_FOUR = window.matchMedia ? window.matchMedia("(max-width: 1023px)") : null;
  function shownCount() { return MQ_FOUR && MQ_FOUR.matches ? 4 : 5; }
  /* Kategorilänken följer valet i både text och mål. */
  var ALL_LABEL = { all: "Visa alla produkter", buds: "Visa alla buds", hasch: "Visa all hasch", carts: "Visa alla carts", vapes: "Visa alla vapes" };
  /* Hur många kandidater ur kategorins "Mest populära" som får prövas
     mot lagret innan vi nöjer oss med färre kort. */
  var CHECK_MAX = 12;
  var ICON_BASKET = '<svg class="hz8-pcard__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h16l-1.6 10.2a1.5 1.5 0 0 1-1.5 1.3H7.1a1.5 1.5 0 0 1-1.5-1.3z"/><path d="M8.5 9l3.5-5 3.5 5"/></svg>';
  function svg(paths) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths + '</svg>'; }
  function text(el) { return el ? el.textContent.replace(/\s+/g, " ").replace(/&amp;/g, "&").trim() : ""; }

  var shelfCards = {
    key: "shelf-cards2",
    run: function (doc) {
      var cards = doc.querySelectorAll("#category-products .product-card");
      var count = doc.querySelector("#products_count");
      /* Lagra bara ett tomt svar om sidan själv bekräftar noll produkter. */
      if (!cards.length && !(count && /^\s*0\b/.test(count.textContent))) throw new Error("Missing category cards");
      return Array.prototype.map.call(cards, function (card) {
        var link = card.querySelector("a[href*='/products/']");
        var img = card.querySelector(".product-card__image img");
        var price = card.querySelector(".price");
        var now = price && (price.querySelector("ins") || price);
        var was = price && price.querySelector("del, .comparison");
        return {
          href: link ? link.getAttribute("href") : "",
          name: text(card.querySelector(".name")),
          brand: text(card.querySelector(".brand")),
          price: now ? text(now) : "",
          was: was ? text(was) : "",
          image: img ? img.getAttribute("src") : "",
          variants: !!card.querySelector(".has-variants")
        };
      });
    }
  };

  /* Samma urvalsregler som bästsäljarna (30-bestsellers.js): bort med
     ofullständiga kort, tjänsteprodukter utan varumärke och frakt/avgift.
     THCNM: pausad i väntan på juridisk bedömning (STATUS.md) -- visas
     tills vidare inte i startsidans kuraterade produktmodul. Tillfällig,
     dokumenterad regel; Nyehandels katalog ändras inte. */
  var PAUSED = /thc-?nm/i;
  function pkey(p) { return HZ8.path(p.href).split("?")[0]; }
  function usable(list) {
    var seen = {};
    return list.filter(function (p) {
      var k = pkey(p);
      if (HZ8.variantCards.isPackageEntry(p.href, p.name)) return false;
      if (!p.href || !p.name || !p.price || !p.brand || HZ8.retiredCatalogEntry(p.href, p.name) || seen[k] || /frakt|avgift|presentkort/i.test(p.name) || PAUSED.test(p.name + " " + p.brand)) return false;
      seen[k] = true;
      return true;
    });
  }
  function listFor(route) {
    var href = route + (route.indexOf("?") === -1 ? "?" : "&") + "sort=popular";
    return HZ8.fetchPage(href, shelfCards).then(usable);
  }
  function hasStock(st) {
    return st.buyable || st.variantList.some(function (v) { return v.orderable; });
  }

  /* Carts har få basprodukter. Visa även tillfälligt slutsålda modeller,
     efter köpbara. Statusfel får aldrig skapa en köpknapp. */
  function cartShelf(list) {
    return Promise.all(list.slice(0, CHECK_MAX).map(function (p) {
      return HZ8.productState(p.href).then(function (st) {
        return Object.assign({}, p, { soldOut: !hasStock(st) });
      }, function () { return Object.assign({}, p, { variants: true }); });
    })).then(function (cards) {
      return cards.sort(function (a, b) { return Number(!!a.soldOut) - Number(!!b.soldOut); }).slice(0, PICK);
    });
  }

  /* De n första KÖPBARA i listans ordning (populärast först). Lagret
     prövas i omgångar parallellt; listans ordning behålls. Färre än n
     köpbara = färre kort, aldrig tomma platser. */
  function pickBuyable(list, n, skip) {
    var picked = [];
    var pool = list.filter(function (p) { return !(skip && skip[pkey(p)]); }).slice(0, CHECK_MAX);
    function round(from) {
      if (picked.length >= n || from >= pool.length) return Promise.resolve(picked.slice(0, n));
      var batch = pool.slice(from, from + (n === 1 ? 1 : n - picked.length + 2));
      return Promise.all(batch.map(function (p) {
        return HZ8.productState(p.href).then(function (st) { return hasStock(st) ? p : null; }, function () { return null; });
      })).then(function (res) {
        res.forEach(function (p) { if (p && picked.length < n) picked.push(p); });
        return round(from + batch.length);
      });
    }
    return round(0);
  }

  /* "Alla produkter" = sortimentets bredd, inte bara den globala topp-
     listan: först en köpbar produkt per format i rundgång (formatens
     egna "Mest populära", i hyllans ordning + tillbehör), sedan fylls
     resten ur den globala populära listan. Deterministiskt, inga
     hårdkodade produkter; köpbarhet enligt Nyehandels product/state. */
  var ROUND = ["buds", "hasch", "carts", "vapes", "batterier"];
  var TRIES = 4;
  /* En produkt representerar ett format bara om dess eget typord (första
     ledet i namnet, t.ex. "Hash –") stämmer med formatet. Kategorier kan
     innehålla annat (Isolat ligger i Hasch och Buds) -- sådana kort får
     inte stå för formatet. Produkter utan typord (t.ex. batterier) godtas. */
  var ROUND_TYPE = { buds: "Buds", hasch: "Hasch", carts: "Cart", vapes: "Vape" };
  function fitsFormat(p, key) {
    var want = ROUND_TYPE[key];
    if (!want) return true;
    var type = splitName(p.name).format;
    return !type || type === want;
  }
  function curated(routes) {
    var keys = ROUND.filter(function (k) { return routes[k]; });
    var picked = [], seen = {};
    /* Starta första lagerkontrollen så snart respektive lista kommer.
       HZ8 delar pågående anrop och begränsar kön. Välj i hyllans ordning
       även på långsamt nät, så att två format inte får samma produkt. */
    var choices = keys.map(function (key) {
      var pool = listFor(routes[key]).then(function (list) {
        return list.slice(0, TRIES).filter(function (p) { return fitsFormat(p, key); });
      }).catch(function () { return []; });
      function first() {
        return pool.then(function (list) { return pickBuyable(list, 1, seen); })
          .then(function (cards) { return cards[0]; });
      }
      var pending = first();
      return function () {
        return pending.then(function (p) { return p && seen[pkey(p)] ? first() : p; });
      };
    });
    return choices.reduce(function (chain, choose, i) {
      return chain.then(choose).then(function (p) {
        if (p) { seen[pkey(p)] = true; p.source = keys[i]; picked.push(p); }
      });
    }, Promise.resolve()).then(function () {
      /* Helkatalogen behövs bara vid luckor. Ett fel där får aldrig
         slå ut kort som redan har verifierats. */
      if (picked.length >= PICK) return picked;
      return listFor(routes.all).then(function (list) {
        return pickBuyable(list, PICK - picked.length, seen);
      }).then(function (rest) {
        rest.forEach(function (p) { p.source = "all"; picked.push(p); });
        return picked;
      }, function () { return picked; });
    });
  }

  /* "Buds – THCA 22% – Orange Small Buds – 5 gram" -> namn + storlek.
     Storlek endast när sista ledet verkligen är en mängd. */
  /* "Buds – THCA 22% – Orange Small Buds – 5 gram" -> titel "THCA 22% –
     Orange Small Buds", rad två "Buds · 5 gram". Bara omflyttning av
     produktens eget namn: formatordet först och mängden sist. */
  var SIZE = /^\d+(?:[.,]\d+)?\s*(?:ml|g|gram|st|mg)$/i;
  var FORMAT_WORD = { buds: "Buds", hash: "Hasch", hasch: "Hasch", cart: "Cart", vape: "Vape", isolat: "Isolat", refill: "Refill", "pre-roll": "Pre-roll" };
  function splitName(name) {
    var parts = name.split(/\s+[–-]\s+/);
    var size = "";
    var format = "";
    if (parts.length > 1 && SIZE.test(parts[parts.length - 1])) size = parts.pop();
    if (parts.length > 1 && FORMAT_WORD[parts[0].toLowerCase()]) format = FORMAT_WORD[parts.shift().toLowerCase()];
    return { title: parts.join(" – "), size: size, format: format };
  }

  function ctaHtml(kind, p) {
    var name = HZ8.esc(p.name);
    var href = HZ8.esc(HZ8.link(p.href));
    if (kind === "choose") return '<a class="hz8-pcard__cta hz8-pcard__cta--choose" href="' + href + '" aria-label="Välj alternativ: ' + name + '">' + ICON_BASKET + '<span class="hz8-pcard__label">Välj alternativ</span><span class="hz8-pcard__arrow" aria-hidden="true">→</span></a>';
    if (kind === "soldout") return '<button type="button" class="hz8-pcard__cta is-soldout" disabled aria-label="' + name + ' är slutsåld"><span class="hz8-pcard__label">Slutsåld</span></button>';
    return '<button type="button" class="hz8-pcard__cta" data-hz8-buy aria-label="Lägg i varukorgen: ' + name + '">' + ICON_BASKET + '<span class="hz8-pcard__label">Lägg till</span></button>';
  }

  function cardHtml(p) {
    var href = HZ8.esc(HZ8.link(p.href));
    var n = splitName(p.name);
    var meta = [n.format, n.size].filter(Boolean).join(" · ") || (p.variants ? "Flera varianter" : p.brand);
    return '<article class="hz8-pcard" data-href="' + href + '" data-src="' + HZ8.esc(p.href) + '"' + (p.source ? ' data-hz8-source="' + p.source + '"' : '') + '>' +
      '<div class="hz8-pcard__stage"><a class="hz8-pcard__media' + (p.image ? '' : ' is-missing') + '" href="' + href + '" tabindex="-1" aria-hidden="true">' +
      (p.image ? '<img src="' + HZ8.esc(p.image) + '" alt="" loading="lazy" decoding="async" width="400" height="400">' : '') + '</a></div>' +
      '<div class="hz8-pcard__body">' +
      '<h3 class="hz8-pcard__name"><a href="' + href + '" title="' + HZ8.esc(p.name) + '">' + HZ8.esc(n.title || p.name) + '</a></h3>' +
      '<p class="hz8-pcard__meta">' + HZ8.esc(meta) + '</p>' +
      '<p class="hz8-pcard__rating is-pending"></p>' +
      '<p class="hz8-pcard__price">' + (p.was ? '<del aria-label="Tidigare pris">' + HZ8.esc(p.was) + '</del> ' : '') + '<strong' + (p.was ? ' class="is-sale"' : '') + '>' + HZ8.esc(p.price) + '</strong></p>' +
      '<div class="hz8-pcard__action">' + ctaHtml(p.soldOut ? "soldout" : p.variants ? "choose" : "buy", p) + '</div>' +
      '</div></article>';
  }

  /* Trasig produktbild: bildscenen står kvar tom, ingen trasig ikon. */
  function guardImages(root) {
    root.querySelectorAll(".hz8-pcard__media img").forEach(function (img) {
      img.addEventListener("error", function () { img.parentNode.classList.add("is-missing"); img.remove(); }, { once: true });
    });
  }

  function ratingHtml(r) {
    var v = Math.round(r.value * 10) / 10;
    var shown = String(v.toFixed(1)).replace(".", ",");
    return '<span class="hz8-pcard__stars" style="--hz8-fill:' + Math.max(0, Math.min(100, v / 5 * 100)) + '%" aria-hidden="true"></span>' +
      '<span class="hz8-pcard__score" aria-hidden="true">' + shown + '</span><span class="hz8-pcard__count" aria-hidden="true">(' + r.count + ')</span>' +
      '<span class="hz8-visually-hidden">Betyg ' + shown + ' av 5 från ' + r.count + (r.count === 1 ? ' omdöme' : ' omdömen') + '</span>';
  }

  /* Köp med tydliga lägen, samma som bästsäljarna: Lägger till… ->
     Tillagd ✓ / fel (406 = fler än lagret). Ingen sidladdning. */
  function buy(button, card, status) {
    if (button.getAttribute("aria-busy") === "true") return;
    var label = button.querySelector(".hz8-pcard__label");
    var name = card.querySelector(".hz8-pcard__name a").getAttribute("title");
    button.setAttribute("aria-busy", "true");
    button.classList.remove("is-error", "is-done");
    label.textContent = "Lägger till…";
    HZ8.productState(card.getAttribute("data-src")).then(function (st) {
      if (!st.variantId || st.variants > 1) { location.href = card.getAttribute("data-href"); return null; }
      if (!st.buyable) { applyState(card, st); return null; }
      return HZ8.addVariant(st.variantId, 1).then(function () {
        button.classList.add("is-done");
        label.innerHTML = 'Tillagd <span aria-hidden="true">✓</span>';
        status.textContent = name + " har lagts i varukorgen.";
        return true;
      });
    }).catch(function (err) {
      var tooMany = err && (err.status === 406 || /406/.test(err.message || ""));
      button.classList.add("is-error");
      label.textContent = tooMany ? "Slut i lager" : "Försök igen";
      status.textContent = tooMany ? "Det finns inte fler av " + name + " i lager." : "Det gick inte att lägga " + name + " i varukorgen. Försök igen.";
      return false;
    }).then(function (ok) {
      button.removeAttribute("aria-busy");
      if (ok === null) return;
      window.setTimeout(function () {
        if (!button.isConnected || !(button.classList.contains("is-done") || button.classList.contains("is-error"))) return;
        button.classList.remove("is-done", "is-error");
        label.textContent = "Lägg till";
      }, ok ? 2200 : 4000);
    });
  }

  function applyState(card, st) {
    var row = card.querySelector(".hz8-pcard__rating");
    if (row) {
      if (st.rating) { row.innerHTML = ratingHtml(st.rating); row.classList.remove("is-pending"); }
      else row.remove();
    }
    var action = card.querySelector(".hz8-pcard__action");
    var current = action.querySelector(".hz8-pcard__cta");
    if (!current || current.getAttribute("aria-busy") === "true" || current.classList.contains("is-done")) return;
    var p = { href: card.getAttribute("data-src"), name: card.querySelector(".hz8-pcard__name a").getAttribute("title") };
    var isChoose = current.classList.contains("hz8-pcard__cta--choose");
    if (!hasStock(st)) action.innerHTML = ctaHtml("soldout", p);
    else if (!isChoose && st.variants > 1) action.innerHTML = ctaHtml("choose", p);
    else if (!isChoose && (!st.buyable || !st.variantId)) action.innerHTML = ctaHtml("soldout", p);
  }

  function hydrate(grid) {
    /* Bara riktiga kort -- platshållarna saknar data-src (gav /null-anrop). */
    grid.querySelectorAll(".hz8-pcard[data-src]").forEach(function (card) {
      HZ8.productState(card.getAttribute("data-src")).then(function (st) { if (card.isConnected) applyState(card, st); })
        .catch(function () { var row = card.querySelector(".hz8-pcard__rating"); if (row) row.remove(); });
    });
  }

  /* Desktop: i rubrikraden. Mobil: efter korten. Båda uppdateras; CSS
     visar en (display:none tar den andra ur tabbordningen). */
  function allLink(where, href) {
    return '<a class="hz8-products__all hz8-products__all--' + where + '" href="' + HZ8.esc(HZ8.link(href)) + '"><span data-hz8-all-label>' + ALL_LABEL.all + '</span> <span aria-hidden="true">→</span></a>';
  }

  function productsSection() {
    var map = HZ8.catalog ? HZ8.catalog.build() : { formats: [], all: null };
    var routes = {};
    SHELF.forEach(function (f) {
      var route = f.key === "all" ? (map.all && map.all.href) : (HZ8.catalog && HZ8.catalog.formatByKey(f.key) || {}).href;
      if (route) routes[f.key] = route;
    });
    var acc = HZ8.catalog && HZ8.catalog.formatByKey("batterier");
    if (acc && acc.href) routes.batterier = acc.href;
    if (!routes.all) return { html: "", routes: routes };
    var shelf = SHELF.filter(function (f) { return routes[f.key]; }).map(function (f) {
      var label = f.short ? '<span class="hz8-shelf__d">' + f.label + '</span><span class="hz8-shelf__m">' + f.short + '</span>' : '<span>' + f.label + '</span>';
      return '<button type="button" class="hz8-shelf__opt" data-hz8-shelf="' + f.key + '" data-label="' + f.label + '" aria-pressed="' + (f.key === "all") + '">' + svg(f.icon) + label + '</button>';
    }).join("");
    return {
      routes: routes,
      html: '<section class="hz8-home__section hz8-products" aria-labelledby="hz8-products-title"><div class="hz8-home__head"><h2 class="hz8-reveal" id="hz8-products-title">Våra produkter</h2>' + allLink("head", routes.all) + '</div>' +
        '<div class="hz8-shelf" role="group" aria-label="Visa produkter efter typ">' + shelf + '</div>' +
        '<div class="hz8-products__grid" aria-live="off" aria-busy="true">' + new Array(shownCount() + 1).join('<div class="hz8-pcard is-skeleton" aria-hidden="true"><span class="hz8-pcard__stage"></span><span class="hz8-pcard__body"></span></div>') + '</div>' +
        '<p class="hz8-products__foot">' + allLink("foot", routes.all) + '</p>' +
        '<p class="hz8-visually-hidden" role="status" data-hz8-products-status></p></section>'
    };
  }

  function wireProducts(section, routes) {
    var grid = section.querySelector(".hz8-products__grid");
    var status = section.querySelector("[data-hz8-products-status]");
    var links = section.querySelectorAll(".hz8-products__all");
    var opts = section.querySelectorAll("[data-hz8-shelf]");
    var visible = false;
    var seq = 0;
    var cache = {};
    var shownKey = null;

    function render(key, list) {
      shownKey = key;
      grid.innerHTML = list.slice(0, shownCount()).map(cardHtml).join("");
      grid.setAttribute("data-count", String(Math.min(list.length, shownCount())));
      guardImages(grid);
      if (visible) hydrate(grid);
    }
    function setLinks(key) {
      links.forEach(function (a) {
        a.href = HZ8.link(routes[key]);
        a.querySelector("[data-hz8-all-label]").textContent = ALL_LABEL[key] || ALL_LABEL.all;
      });
    }
    function unavailable(key) {
      delete cache[key];
      shownKey = key;
      grid.setAttribute("aria-busy", "false");
      grid.removeAttribute("data-count");
      grid.innerHTML = '<div class="hz8-products__empty">Kunde inte visa produkter just nu. ' +
        '<button type="button" class="hz8-products__retry">Försök igen</button></div>';
      status.textContent = "Kunde inte visa produkter just nu. Försök igen eller öppna kategorin.";
    }
    function show(key, announce) {
      var my = ++seq;
      setLinks(key);
      /* Vid långsamma svar är kategorilänken alltid tillgänglig. */
      var slow = window.setTimeout(function () {
        if (my !== seq) return;
        grid.removeAttribute("data-count");
        grid.innerHTML = '<div class="hz8-products__empty">Det tar lite längre tid att hämta produkterna.</div>';
        status.textContent = "Hämtar produkter. Du kan också öppna kategorin direkt.";
      }, 5000);
      grid.setAttribute("aria-busy", "true");
      var retry = grid.querySelector(".hz8-products__retry");
      if (retry) { retry.textContent = "Hämtar…"; retry.disabled = true; }
      var source = cache[key] || (cache[key] = (key === "all" ? curated(routes) : listFor(routes[key]).then(function (list) {
        return key === "carts" ? cartShelf(list) : pickBuyable(list, PICK);
      })));
      return source.then(function (list) {
        window.clearTimeout(slow);
        /* Ett senare val har redan startat: det äldre svaret skriver inte över. */
        if (my !== seq) return;
        /* Tomt urval kan betyda att lagersvaret saknas. Behåll
           rubrik, flikar och kategorilänk utan att påstå att lagret är slut. */
        if (!list.length) { unavailable(key); return; }
        grid.setAttribute("aria-busy", "false");
        render(key, list);
        if (announce || status.textContent) {
          var n = Math.min(list.length, shownCount());
          var lab = section.querySelector('[data-hz8-shelf="' + key + '"]').getAttribute("data-label");
          status.textContent = "Visar " + n + (n === 1 ? " produkt" : " populära produkter") + ": " + lab + ".";
        }
      }).catch(function () {
        window.clearTimeout(slow);
        if (cache[key] === source) delete cache[key];
        if (my === seq) unavailable(key);
      });
    }
    /* Bredden passerar 1024: samma urval, 4 eller 5 kort (ingen ny hämtning). */
    if (MQ_FOUR) {
      var onMq = function () { if (shownKey && cache[shownKey]) cache[shownKey].then(function (list) { if (list.length && grid.getAttribute("aria-busy") !== "true") render(shownKey, list); }); };
      if (MQ_FOUR.addEventListener) MQ_FOUR.addEventListener("change", onMq); else if (MQ_FOUR.addListener) MQ_FOUR.addListener(onMq);
    }

    opts.forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (btn.getAttribute("aria-pressed") === "true") return;
        opts.forEach(function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
        show(btn.getAttribute("data-hz8-shelf"), true);
      });
    });
    grid.addEventListener("click", function (e) {
      if (e.target.closest(".hz8-products__retry")) { show(shownKey, true); return; }
      var btn = e.target.closest("[data-hz8-buy]");
      if (btn) buy(btn, btn.closest(".hz8-pcard"), status);
    });

    /* Typer utan produkter döljs (aldrig ett tomt val). Hämtas först när
       sektionen närmar sig, samma som köpstatus och omdömen. */
    function prefetchShelf() {
      opts.forEach(function (btn) {
        var key = btn.getAttribute("data-hz8-shelf");
        if (key === "all") return;
        listFor(routes[key]).then(function (list) { if (!list.length) btn.hidden = true; }).catch(function () {});
      });
    }
    function onVisible() {
      if (visible) return;
      visible = true;
      hydrate(grid);
      prefetchShelf();
    }
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        if (entries.some(function (e) { return e.isIntersecting; })) { io.disconnect(); onVisible(); }
      }, { rootMargin: "600px 0px" });
      io.observe(section);
    } else onVisible();
    show("all", false);
  }

  window.HZ8.register("homepage-catalog", function (context) {
    if (!context.home) return;
    var section = document.createElement("div");
    var products = productsSection();
    section.innerHTML = seriesStripHtml()
      + products.html;
    while (section.firstChild) context.home.appendChild(section.firstChild);

    /* Bakgrundsbilden laddas först när remsan närmar sig skärmen. */
    var strip = context.home.querySelector(".hz8-sstrip");
    if (strip && "IntersectionObserver" in window) {
      var sio = new IntersectionObserver(function (entries) {
        if (!entries.some(function (e) { return e.isIntersecting; })) return;
        strip.classList.add("is-near"); sio.disconnect();
      }, { rootMargin: "400px 0px" });
      sio.observe(strip);
    } else if (strip) strip.classList.add("is-near");

    var productsEl = context.home.querySelector(".hz8-products");
    if (productsEl) wireProducts(productsEl, products.routes);

    /* Remsans sandlager bär ljuset genom hela produkthyllan, Utvalda
       serier och omdömena (sätts in efter hyllan av 45/55) och tonar
       ut först vid omdömenas nederkant (41-series-strip.css,
       --ss-tint-below). Startsidans rot observeras så att sektionen räknas
       med när den läggs in. */
    if (strip && productsEl && "ResizeObserver" in window) {
      var grid = productsEl.querySelector(".hz8-products__grid");
      var tint = function () {
        /* Hela det ljusa kapitlet: till omdömenas nederkant (2026-12-02),
           annars seriernas, annars produkthyllans. */
        var last = context.home.querySelector(".hz8-sedu ~ .hz8-rv") || context.home.querySelector(".hz8-products + .hz8-sedu") || productsEl;
        strip.style.setProperty("--ss-tint-below", last.isConnected ? Math.max(0, Math.round(last.getBoundingClientRect().bottom - strip.getBoundingClientRect().bottom)) + "px" : "0px");
        var st = grid && grid.querySelector(".hz8-pcard__stage");
        if (st) productsEl.style.setProperty("--pc-stage-b", Math.round(st.getBoundingClientRect().bottom - grid.getBoundingClientRect().top) + "px");
      };
      var ro = new ResizeObserver(tint);
      ro.observe(productsEl);
      if (grid) ro.observe(grid);
      ro.observe(context.home);
      tint();
    }
  });
})();
