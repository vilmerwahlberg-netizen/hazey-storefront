/* Delade detaljer i båda produktmallarna. Innehåll och val ägs fortsatt
   av köpstationen och respektive kapitel, även med ett stängt avsnitt. */
(function () {
  "use strict";
  var H = window.HZ8;

  /* ---- Bildspelet i den ordning kunden ser ----
     Nyehandels bildspel (Swipe) flyttar bilder efter deras plats i DOM, och
     den ordningen är inte alltid radens. Här ligger bilderna i radens
     ordning, så att pilar, svep och rutor går samma väg, och ett steg
     framåt alltid kommer från höger. Bilder, varianter och miniatyrer är
     plattformens egna; bara ordningen ändras. */
  H.gallery = function () {
    var api = H.gallery.api;
    if (api) return api;
    var slider = window.productSlider, sw = slider && slider.swipe;
    var box = document.querySelector("#product-slides"), row = document.querySelector("#product-thumbnails");
    if (!sw || !sw.setup || !box || !row) return null;
    var list = function () { return Array.prototype.filter.call(box.children, function (s) { return !s.hasAttribute("data-cloned"); }); };
    var slides = list(), thumbs = Array.prototype.slice.call(row.querySelectorAll(".thumb"));
    if (slides.length < 2 || slides.length !== thumbs.length || slides.some(function (s) { return !s.classList.contains("slide"); })) return null;
    var order = slides.slice(), moved = false, turned = 0, tapped = 0, keyed = false;
    /* Plattformen släpper sidans fokus varje gång den byter bild, var det än
       står. Det ska ligga kvar med tangentbord, i en öppen lista och i ett
       fält. Ett tryck någon annanstans får släppa det som vanligt. */
    document.addEventListener("keydown", function () { keyed = true; }, true);
    document.addEventListener("pointerdown", function () { keyed = false; tapped = Date.now(); }, true);
    document.addEventListener("focusout", function (e) {
      var held = e.target;
      if (e.relatedTarget || Date.now() - turned > 700 || tapped > turned || !(keyed || held.matches(".hz8-dd__opt, input, textarea"))) return;
      Promise.resolve().then(function () { if (document.activeElement === document.body && held.isConnected) held.focus({ preventScroll: true }); });
    });
    /* Även plattformens egna bildbyten (färgval, rullista) ska komma från
       rätt håll sedan spelet gått runt. */
    var slide = sw.slide;
    sw.slide = function (i, speed) { turned = Date.now(); if (i !== sw.getPos()) sw.setup(); slide(i, speed); };
    function now() { return list()[sw.getPos()]; }
    /* Byter plats på bilderna utan att den som visas ändras. Allt sker
       innan webbläsaren hinner måla. */
    function arrange(next) {
      var cur = now(), old = sw.getPos();
      next.forEach(function (s) { box.appendChild(s); });
      var parent = thumbs[0].parentNode;
      next.forEach(function (s) { parent.appendChild(thumbs[slides.indexOf(s)]); });
      sw.setup();
      if (next.indexOf(cur) !== old) sw.slide(next.indexOf(cur), 1);
    }
    function tidy() { if (moved) { moved = false; arrange(order); } }
    document.addEventListener("touchstart", function (e) { if (box.contains(e.target)) tidy(); }, { capture: true, passive: true });
    document.addEventListener("mousedown", function (e) { if (box.contains(e.target)) tidy(); }, true);
    return (H.gallery.api = {
      slides: slides,
      thumbs: thumbs,
      current: function () { return slides.indexOf(now()); },
      /* first = index i plattformens ordning, i den följd raden visar dem. */
      sort: function (first) {
        if (slides.length < 3) return;
        var next = first.map(function (i) { return slides[i]; });
        slides.forEach(function (s) { if (next.indexOf(s) < 0) next.push(s); });
        order = next; moved = false;
        if (list().some(function (s, i) { return s !== next[i]; })) arrange(next);
      },
      /* dir = kundens riktning. Utan dir gäller platsen i raden. */
      go: function (i, dir) {
        var to = slides[i];
        if (!to || to === now()) return;
        turned = Date.now();
        tidy();
        var all = list(), n = all.length, a = sw.getPos(), b = all.indexOf(to);
        dir = dir || (b > a ? 1 : -1);
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { sw.slide(b, 1); return; }
        if (n > 2 && b !== (a + dir + n) % n) {
          if (b > a === dir > 0) { sw.slide(b); return; }
          /* Bilden ligger åt andra hållet: lägg den intill så länge. */
          all.splice(b, 1); all.splice(all.indexOf(now()) + (dir > 0 ? 1 : 0), 0, to);
          moved = true; arrange(all);
        }
        if (dir > 0) sw.next(); else sw.prev();
      }
    });
  };

  /* Använd Nyehandels riktiga bildval även för pilarna. Raden med separata
     produktsidor får bara rullas, aldrig välja en ny vara åt kunden. */
  H.productArrows = function (media, row, svg, links) {
    var tiles = Array.from(row.querySelectorAll(".thumb"));
    if (tiles.length < 2 || media.querySelector(".hz8-gallery-step")) return;
    if (!row.id) row.id = "hz8-product-pages";
    /* Produktens vanliga bilder: rutorna är plattformens egna. */
    var plain = !links && row.id === "product-thumbnails";
    if (plain) row.addEventListener("click", function (e) {
      var t = e.target.closest(".thumb"), deck = t && !t.querySelector(".play-button") && H.gallery();
      if (!deck) return;
      e.stopPropagation();
      deck.go(tiles.indexOf(t), row.hz8Step);
    }, true);
    function move(step, focus) {
      if (links) {
        var stride = Math.max(1, tiles[1].offsetLeft - tiles[0].offsetLeft);
        var jump = Math.max(1, Math.floor(row.clientWidth / stride));
        row.scrollBy({ left: step * jump * stride,
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
        return;
      }
      var deck = plain && H.gallery();
      var from = deck ? deck.current() : tiles.findIndex(function (t) { return t.classList.contains("active"); });
      var target = tiles[(Math.max(0, from) + step + tiles.length) % tiles.length];
      row.hz8Step = step;
      target.click();
      row.hz8Step = 0;
      if (focus) target.focus({ preventScroll: true });
    }
    function button(step, label) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "hz8-gallery-step " + (step < 0 ? "is-back" : "is-next");
      b.setAttribute("aria-label", label);
      b.setAttribute("aria-controls", row.id);
      b.innerHTML = svg;
      b.addEventListener("click", function () { move(step, false); });
      media.appendChild(b);
      return b;
    }
    var prev = button(-1, links ? "Visa föregående sorter" : "Föregående bild");
    var next = button(1, links ? "Visa fler sorter" : "Nästa bild");
    if (links) {
      function syncLinks() {
        var fits = row.scrollWidth <= media.clientWidth + 1;
        media.classList.toggle("hz8-gallery-nav", !fits);
        prev.hidden = next.hidden = fits;
        prev.disabled = row.scrollLeft < 1;
        next.disabled = row.scrollLeft + row.clientWidth >= row.scrollWidth - 1;
      }
      row.addEventListener("scroll", syncLinks, { passive: true });
      if (window.ResizeObserver) new ResizeObserver(syncLinks).observe(media);
      else window.addEventListener("resize", syncLinks, { passive: true });
      syncLinks();
      return;
    }
    media.classList.add("hz8-gallery-nav");
    // När en bild har en egen variant väljer plattformen den också.
    // Samma kontroll används för mus, touch och tangentbord.
    var hint = document.createElement("span");
    hint.className = "hz8-visually-hidden";
    hint.id = "hz8-gallery-hint";
    hint.textContent = "Om bilden hör till en variant väljs även den varianten. Färdiga paketval ligger kvar.";
    media.appendChild(hint);
    prev.setAttribute("aria-describedby", hint.id);
    next.setAttribute("aria-describedby", hint.id);
    row.addEventListener("keydown", function (event) {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey ||
          (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
      event.preventDefault();
      move(event.key === "ArrowLeft" ? -1 : 1, true);
    });
  };

  /* Följ den synliga bildens proportioner vid klick, svep och variantbyte. */
  H.productShadow = function (media) {
    function refresh() {
      var selected = media.querySelector("#product-thumbnails .thumb.active");
      var index = selected ? Array.prototype.indexOf.call(selected.parentNode.children, selected) : 0;
      var img = media.querySelectorAll("#product-slides .slide img")[Math.max(0, index)];
      if (!img || !img.naturalHeight) return;
      var ratio = img.naturalWidth / img.naturalHeight;
      media.dataset.hz8Shape = ratio < .72 ? "tall" : ratio < .96 ? "portrait" : "wide";
      if (H.productMedia) H.productMedia.sync(media, img);
    }
    media.addEventListener("load", function (e) {
      if (e.target.matches("#product-slides img")) refresh();
    }, true);
    var row = media.querySelector("#product-thumbnails");
    if (row) new MutationObserver(refresh).observe(row, { subtree: true, attributes: true, attributeFilter: ["class"] });
    refresh();
  };

  H.productSheet = function (id) {
    var sheet = document.createElement("details");
    sheet.className = "hz8-sheet";
    sheet.id = id;
    sheet.innerHTML = '<summary><h2 id="' + id + '-h"><span>Om produkten</span>' +
      '<span class="hz8-sheet__facts"></span></h2></summary>' +
      '<div class="hz8-sheet__body hz8-acc__body" id="' + id + '-b" role="region" aria-labelledby="' + id + '-h"></div>';
    return sheet;
  };

  /* Ett läsbart svar redan i stängt läge. Hela produkttexten ligger kvar. */
  H.productIntro = function (sheet, label, id) {
    var title = sheet.querySelector("h2 > span");
    title.textContent = label;
    title.id = id + "-h";
    // Separera fakta från rubriktexten för skärmläsare och sökmotorer.
    sheet.querySelector("summary").appendChild(sheet.querySelector(".hz8-sheet__facts"));
    var lead = document.createElement("span");
    lead.className = "hz8-sheet__lead";
    lead.id = id;
    sheet.querySelector("h2").after(lead);
    return lead;
  };

  H.productCues = function (sheet, icons, cues) {
    var el = sheet.querySelector(".hz8-sheet__facts");
    var seen = new Set();
    var html = cues.filter(function (item) {
      var key = String(item[1] || "").toLowerCase().replace(/\s+/g, "");
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    }).map(function (item) {
      return '<span class="hz8-sheet__fact">' + (icons[item[0]] || "") + '<span>' + H.esc(item[1]) + "</span></span>";
    }).join("");
    if (el.__cues !== html) {
      el.innerHTML = html;
      el.hidden = !html;
      el.__cues = html;
    }
  };

  /* Öppna på samma sida, inklusive en direktlänk från historiken. */
  H.productJump = function (section) {
    var link = "#" + section.id;
    function open() {
      if (location.hash !== link || !section.isConnected) return;
      section.open = true;
      section.querySelector("summary").focus({ preventScroll: true });
      section.scrollIntoView({ block: "start" });
    }
    if (location.hash === link) requestAnimationFrame(open);
    window.addEventListener("hashchange", open);
  };

  /* En permanent rad per station. Aldrig en PDF för en annan variant
     eller en fil för bara en av flera platser i ett blandat paket. */
  H.productReport = function (st, state) {
    var row = st.querySelector(".hz8-report");
    if (!row) {
      row = document.createElement("div");
      row.className = "hz8-report";
      row.setAttribute("aria-live", "polite");
      row.setAttribute("aria-atomic", "true");
      st.querySelector(".hz8-pp__sum").before(row);
    }
    var safe = state.href && /^https:\/\/[^/?#]+\/[^?#]+\.pdf([?#]|$)/i.test(state.href);
    var mark = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 4h4"/></svg>';
    var label = state.name ? " för " + H.esc(state.name) : "";
    var target = state.details && document.getElementById(state.details);
    var html = "";
    if (safe && !state.mixed) {
      html = '<a class="hz8-report__file" target="_blank" rel="noopener" href="' + H.esc(state.href) +
        '" aria-label="Visa labbrapport' + label + ' (PDF, öppnas i ny flik)">' + mark +
        '<span>Labbrapport' + (state.name ? " · " + H.esc(state.name) : "") + ' <small>PDF ↗</small></span></a>';
    } else if (!state.mixed && !state.context) {
      html = '<a class="hz8-report__ask" href="' + H.esc(H.link("/sv/page/kontakt")) + '">' + mark + "<span>Fråga om labbrapport</span></a>";
    }
    if (state.count && target) {
      var text = html ? "Alla (" + state.count + ")" : state.count === 1 ? "Visa analysunderlag" : "Labbrapporter (" + state.count + ")";
      html += '<a class="hz8-report__all" href="#' + state.details + '" aria-label="Visa alla analysunderlag, ' + state.count + '">' +
        (html ? "" : mark) + text + ' <span aria-hidden="true">↓</span></a>';
    } else if (state.mixed && !html) {
      html = '<a href="' + H.esc(H.link("/sv/page/kontakt")) + '">' + mark + "Fråga om labbrapport</a>";
    }
    if (row.__html === html) return;
    row.innerHTML = html;
    row.hidden = !html;
    row.__html = html;
    var all = row.querySelector(".hz8-report__all");
    if (all) all.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (!target.isConnected) return;
      e.preventDefault();
      target.open = true;
      target.querySelector("summary").focus({ preventScroll: true });
      target.scrollIntoView({ block: "start" });
    });
  };
})();
