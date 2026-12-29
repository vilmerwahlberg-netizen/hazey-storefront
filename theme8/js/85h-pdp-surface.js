/* Delade detaljer i båda produktmallarna. Innehåll och val ägs fortsatt
   av köpstationen och respektive kapitel, även med ett stängt avsnitt. */
(function () {
  "use strict";
  var H = window.HZ8;

  /* Använd Nyehandels riktiga bildval även för pilarna. Raden med separata
     produktsidor får bara rullas, aldrig välja en ny vara åt kunden. */
  H.productArrows = function (media, row, svg, links) {
    var tiles = Array.from(row.querySelectorAll(".thumb"));
    if (tiles.length < 2 || media.querySelector(".hz8-gallery-step")) return;
    if (!row.id) row.id = "hz8-product-pages";
    function move(step, focus) {
      if (links) {
        var stride = Math.max(1, tiles[1].offsetLeft - tiles[0].offsetLeft);
        var jump = Math.max(1, Math.floor(row.clientWidth / stride));
        row.scrollBy({ left: step * jump * stride,
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
        return;
      }
      var from = tiles.findIndex(function (t) { return t.classList.contains("active"); });
      var target = tiles[(Math.max(0, from) + step + tiles.length) % tiles.length];
      target.click();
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
      html = '<span class="hz8-report__missing">' + mark + '<span>' + (state.name ? 'Ingen uppladdad PDF för vald sort' : 'Ingen labbrapport uppladdad') +
        ' · <a href="' + H.esc(H.link("/sv/page/kontakt")) + '">Fråga oss</a></span></span>';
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
