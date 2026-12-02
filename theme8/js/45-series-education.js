/* "Utvalda serier" (startsidan, sektion 4, 2026-12-02). Ersätter de
   mörka split-panelerna (2026-10-08, före-snapshot i
   theme8/review/home-sedu-2026-12/before-snapshot/).
   Facit: home-desktop-concept.png (fyra ljusa seriekort i en rad, vykort +
   duk vid högra ytterkanten) och mobile-lower-393.png (liggande kort, text
   vänster / produkt höger, glimt av nästa, positionsmarkörer).

   Urval = samma fyra serier som serieremsan ovanför, verifierade mot
   katalogen 2026-12-02:
     Magic Sauce  /sv/categories/magic-sauce  (H1 "Magic Sauce")
     Hero's Core  /sv/products/thc-x-vape-hero-core-2ml (H1 "Hero's Core -
                  2ml"). Ingen ren seriekategori finns; /hero-vapes blandar
                  High Life/El Gringo, så kortet går till seriens egen PDP
                  (länken tas ur katalogen när produkten hittas).
     D10          /sv/categories/d10-1        (H1 "D10")
     THCbA        /sv/categories/thcba        (H1 "THCbA")
   Produktmotivet hämtas från seriens sida ("Mest populära"): första
   frilagda produktbilden, med två undantag -- Hero's Core = produkten som
   heter Hero's Core, D10 = vapen (förpackningen säger "DELTA10"; alla
   D10-påsar bär bara "MAGIC FARMERS" och läses som en annan serie).
   Inget ritas eller gissas. Saknas data eller går bilden inte att ladda
   visas kortet utan bild (namn, formatrad och CTA kvar).

   Mobil (< 768): svepbar rad med scroll-snap, positionsmarkörer (knappar)
   och piltangenter. Ingen autoplay. */
(function () {
  "use strict";

  var HZ8 = window.HZ8;
  var SERIES = [
    { key: "magic", name: "Magic Sauce", shop: "/sv/categories/magic-sauce" },
    { key: "core", name: "Hero’s Core", shop: "/sv/products/thc-x-vape-hero-core-2ml", source: "/sv/categories/hero-vapes", match: /hero.?s\s*core/i, cta: "Visa produkten", linkFromMatch: true },
    { key: "d10", name: "D10", shop: "/sv/categories/d10-1", prefer: /vape/i },
    { key: "thcba", name: "THCbA", shop: "/sv/categories/thcba" }
  ];
  var MOBILE = "(max-width: 767px)";
  var ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 12h13M13 6l6 6-6 6"/></svg>';

  /* Formatord ur produktens egen adress/namn (Nyehandels slugs och namn
     bär formatet: "-buds-", "-hash-", "vape", "cart", "pre-roll"). */
  var FORMATS = [
    { re: /vape/i, label: "Vapes" },
    { re: /cart/i, label: "Carts" },
    { re: /\bbuds?\b|-buds-|-buds$/i, label: "Buds" },
    { re: /hash|hasch/i, label: "Hasch" },
    { re: /pre-?roll/i, label: "Pre-rolls" }
  ];
  var seriesCards = {
    key: "sedu-cards1",
    run: function (doc) {
      return Array.prototype.map.call(doc.querySelectorAll("#category-products .product-card"), function (card) {
        var link = card.querySelector("a[href*='/products/']");
        var img = card.querySelector(".product-card__image img");
        var name = card.querySelector(".name");
        return {
          href: link ? link.getAttribute("href") : "",
          name: name ? name.textContent.replace(/\s+/g, " ").trim() : "",
          image: img ? (img.getAttribute("src") || img.getAttribute("data-src") || "") : ""
        };
      });
    }
  };
  function formatsOf(list) {
    var count = {};
    list.forEach(function (p) {
      var t = (p.href || "").split("/products/")[1] + " " + p.name;
      FORMATS.forEach(function (f) { if (f.re.test(t)) count[f.label] = (count[f.label] || 0) + 1; });
    });
    return Object.keys(count).sort(function (a, b) { return count[b] - count[a]; }).slice(0, 3).join(" · ");
  }

  function cardHtml(s, i, total) {
    var id = "hz8-sedu-" + s.key;
    return '<li class="hz8-sedu__slide" data-index="' + i + '" role="group" aria-roledescription="serie" aria-label="Serie ' + (i + 1) + ' av ' + total + ': ' + HZ8.esc(s.name) + '">' +
      '<article class="hz8-sedu-card hz8-sedu-card--' + s.key + '" aria-labelledby="' + id + '" data-hz8-sedu-key="' + s.key + '">' +
      '<div class="hz8-sedu-card__art"><span class="hz8-sedu-card__media" aria-hidden="true"></span></div>' +
      '<div class="hz8-sedu-card__body">' +
      '<h3 class="hz8-sedu-card__name" id="' + id + '">' + HZ8.esc(s.name) + '</h3>' +
      '<p class="hz8-sedu-card__formats" data-hz8-sedu-formats></p>' +
      '<a class="hz8-sedu-card__go" href="' + HZ8.esc(HZ8.link(s.shop)) + '" aria-label="' + HZ8.esc((s.cta || "Utforska serien") + " " + s.name) + '">' +
      '<span class="hz8-sedu-card__label">' + HZ8.esc(s.cta || "Utforska serien") + '</span><span class="hz8-sedu-card__arrow">' + ARROW + '</span></a>' +
      '</div></article></li>';
  }

  function sectionHtml() {
    return '<section class="hz8-home__section hz8-sedu" aria-labelledby="hz8-sedu-title">' +
      '<span class="hz8-sedu__deco" aria-hidden="true"></span>' +
      '<div class="hz8-sedu__head"><div class="hz8-sedu__titles"><p class="hz8-sedu__eyebrow">Kollektioner</p><h2 id="hz8-sedu-title">Utvalda serier</h2></div>' +
      '<p class="hz8-sedu__lede">Buds, hasch och vapes, sorterade efter serie. Öppna ett kort för att se seriens produkter.</p></div>' +
      '<div class="hz8-sedu__viewport" aria-label="Utvalda serier">' +
      '<ul class="hz8-sedu__track">' + SERIES.map(function (s, i) { return cardHtml(s, i, SERIES.length); }).join("") + '</ul></div>' +
      '<div class="hz8-sedu__dots" role="group" aria-label="Välj serie">' + SERIES.map(function (s, i) { return '<button type="button" class="hz8-sedu__dot" data-hz8-sedu-dot="' + i + '" aria-label="Visa serie ' + (i + 1) + ' av ' + SERIES.length + ': ' + HZ8.esc(s.name) + '"><span aria-hidden="true"></span></button>'; }).join("") + '</div>' +
      '<p class="hz8-visually-hidden" data-hz8-sedu-status aria-live="polite"></p>' +
      '</section>';
  }

  /* Riktigt produktmotiv + formatrad per serie (lazy, när sektionen närmar sig). */
  function hydrate(section) {
    SERIES.forEach(function (s) {
      var card = section.querySelector('[data-hz8-sedu-key="' + s.key + '"]');
      HZ8.fetchPage((s.source || s.shop) + "?sort=popular", seriesCards).then(function (list) {
        var own = list.filter(function (p) { return p.image && (!s.match || s.match.test(p.name)); });
        var pick = (s.prefer && own.filter(function (p) { return s.prefer.test((p.href || "").split("/products/")[1] || ""); })[0]) || own[0];
        if (pick && s.linkFromMatch && pick.href) card.querySelector(".hz8-sedu-card__go").setAttribute("href", HZ8.link(HZ8.path(pick.href)));
        var f = formatsOf(s.match ? list.filter(function (p) { return s.match.test(p.name); }) : list);
        if (f) card.querySelector("[data-hz8-sedu-formats]").textContent = f;
        if (!pick) { card.classList.add("is-noimg"); return; }
        var media = card.querySelector(".hz8-sedu-card__media");
        var img = new Image();
        img.alt = "";
        img.decoding = "async";
        img.width = 400; img.height = 400;
        img.addEventListener("load", function () { media.classList.add("is-loaded"); }, { once: true });
        img.addEventListener("error", function () { img.remove(); card.classList.add("is-noimg"); }, { once: true });
        img.src = pick.image;
        media.appendChild(img);
      }).catch(function () { card.classList.add("is-noimg"); });
    });
  }

  /* Mobilraden: scroll-snap (swipe), positionsmarkörer och piltangenter.
     Desktop: fyra kort i rad, ingen rörelse. */
  function wireRow(section) {
    var viewport = section.querySelector(".hz8-sedu__viewport");
    var slides = section.querySelectorAll(".hz8-sedu__slide");
    var dots = section.querySelectorAll("[data-hz8-sedu-dot]");
    var status = section.querySelector("[data-hz8-sedu-status]");
    var mq = window.matchMedia(MOBILE);
    var rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    var last = -1;
    function step() { return slides.length > 1 ? slides[1].offsetLeft - slides[0].offsetLeft : viewport.clientWidth; }
    function current() { return Math.max(0, Math.min(slides.length - 1, Math.round(viewport.scrollLeft / Math.max(1, step())))); }
    function paint(announce) {
      var i = current();
      var mobile = mq.matches;
      if (mobile) { viewport.setAttribute("role", "region"); viewport.setAttribute("aria-roledescription", "karusell"); viewport.setAttribute("tabindex", "0"); }
      else { viewport.removeAttribute("role"); viewport.removeAttribute("aria-roledescription"); viewport.removeAttribute("tabindex"); }
      dots.forEach(function (d, n) { d.setAttribute("aria-current", n === i ? "true" : "false"); });
      if (mobile && announce && i !== last) status.textContent = "Serie " + (i + 1) + " av " + slides.length + ": " + slides[i].querySelector("h3").textContent;
      last = i;
    }
    function go(i) {
      var n = Math.max(0, Math.min(slides.length - 1, i));
      viewport.scrollTo({ left: n * step(), behavior: rm.matches ? "auto" : "smooth" });
    }
    dots.forEach(function (d) { d.addEventListener("click", function () { go(parseInt(d.getAttribute("data-hz8-sedu-dot"), 10)); }); });
    viewport.addEventListener("keydown", function (e) {
      if (!mq.matches || (e.key !== "ArrowRight" && e.key !== "ArrowLeft")) return;
      e.preventDefault();
      go(current() + (e.key === "ArrowRight" ? 1 : -1));
    });
    /* Fokus på ett korts länk rullar fram hela kortet. */
    section.addEventListener("focusin", function (e) {
      var slide = e.target.closest(".hz8-sedu__slide");
      if (!slide || !mq.matches) return;
      var i = parseInt(slide.getAttribute("data-index"), 10);
      if (i !== current()) viewport.scrollTo({ left: i * step(), behavior: "auto" });
    });
    var raf = 0;
    viewport.addEventListener("scroll", function () { cancelAnimationFrame(raf); raf = requestAnimationFrame(function () { paint(true); }); }, { passive: true });
    if (mq.addEventListener) mq.addEventListener("change", function () { paint(false); });
    paint(false);
  }

  HZ8.register("homepage-series-education", function (context) {
    if (!context.home) return;
    var products = context.home.querySelector(".hz8-products");
    var holder = document.createElement("div");
    holder.innerHTML = sectionHtml();
    var section = holder.firstChild;
    if (products && products.parentNode) products.parentNode.insertBefore(section, products.nextSibling);
    else context.home.appendChild(section);
    wireRow(section);
    /* Bilder och dekor laddas först när sektionen närmar sig. */
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        if (entries.some(function (e) { return e.isIntersecting; })) { io.disconnect(); section.classList.add("is-near"); hydrate(section); }
      }, { rootMargin: "600px 0px" });
      io.observe(section);
    } else { section.classList.add("is-near"); hydrate(section); }
  });
})();
