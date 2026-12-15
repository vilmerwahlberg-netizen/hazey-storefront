/* Startsidan använder hela kategorin, även när flera format samsas på
   en produktsida. Hero samlar Core, High Life och El Gringo. */
(function () {
  "use strict";

  var HZ8 = window.HZ8;
  var SERIES = [
    { key: "magic", name: "Magic Sauce", shop: "/sv/categories/magic-sauce" },
    { key: "core", name: "Hero", shop: "/sv/categories/hero-vapes", prefer: /hero-core/i },
    { key: "d10", name: "D10", shop: "/sv/categories/d10-1", prefer: /vape/i },
    { key: "thcba", name: "THCbA", shop: "/sv/categories/thcba" }
  ];
  var MOBILE = "(max-width: 767px)";
  var ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 12h13M13 6l6 6-6 6"/></svg>';

  var FORMATS = [
    { re: /vape/i, label: "Vapes" },
    { re: /\bbuds?\b/i, label: "Buds" },
    { re: /hash|hasch/i, label: "Hasch" },
    { re: /cart/i, label: "Carts" },
    { re: /pre[- ]?roll/i, label: "Pre-rolls" }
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
  function fillFormats(card, list) {
    var labels = card.querySelector("[data-hz8-sedu-formats]");
    var formats = new Set();
    function collect(text) {
      FORMATS.forEach(function (f) { if (f.re.test(text)) formats.add(f.label); });
    }
    function render() {
      labels.textContent = FORMATS.map(function (f) { return f.label; })
        .filter(function (name) { return formats.has(name); }).join(" · ");
    }
    /* 5 g-sidorna delar adress för buds och hasch. Även en tillfälligt
       slutsåld variant hör till serien. Återanvänd hyllans produktdata. */
    list.forEach(function (p) {
      var text = HZ8.path(p.href) + " " + p.name;
      collect(text);
      if (!/\b5\s*g\b/i.test(text) || /buds?|hash|hasch/i.test(text)) return;
      HZ8.productState(p.href).then(function (st) {
        st.variantList.forEach(function (v) { if (v.format) collect(v.format); });
        render();
      }).catch(function () { /* Behåll bara de format som katalogen styrker. */ });
    });
    render();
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
      '<p class="hz8-sedu__lede">Välj en serie för att se alla format och varianter.</p></div>' +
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
      HZ8.fetchPage(s.shop + "?sort=popular", seriesCards).then(function (list) {
        list = list.filter(function (p) { return p.href && !HZ8.retiredCatalogEntry(p.href, p.name); });
        var own = list.filter(function (p) { return p.image; });
        var pick = (s.prefer && own.filter(function (p) { return s.prefer.test((p.href || "").split("/products/")[1] || ""); })[0]) || own[0];
        fillFormats(card, list);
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
