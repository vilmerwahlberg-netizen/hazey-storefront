/* Strainval och strainbilder för alla produktsidor med flera strains.
   Båda ytorna ritas ur samma lista (HZ8.strainItems i 85-pdp-pilot.js):
   namn, format, lager, bild och adress kommer ur Nyehandels produktdata.
   Inga produkt-ID:n, inga egna lagerbesked, inget eget köpflöde. */
(function () {
  "use strict";
  var H = window.HZ8;
  var CHEV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6 9l6 6 6-6"/></svg>';
  var CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  /* Bara strainens egen bild. En bild som flera strains delar, eller ingen
     alls, ger ett rent namnval i stället för likadana rutor. */
  function thumb(it) {
    return it.img && it.ownImg !== false ? '<span class="hz8-dd__img"><img alt="" width="40" height="46" decoding="async" src="' + H.esc(it.img) + '"></span>' : "";
  }
  function stockText(it) {
    if (it.path) return it.meta || "";
    return it.ok === null ? "" : it.ok ? "I lager" : it.watch ? "Slutsåld · Bevaka" : "Slutsåld";
  }

  /* ---- Rullista ----
     Köpvarianter: knapp + listbox. Egna produktsidor (linked): knapp + en
     vanlig länklista, eftersom ett val där är en navigering. */
  H.strainPicker = function (field, opt) {
    var linked = !!opt.linked, items = [], cur = "", sig = "", typed = "", typedAt = 0;
    var box = document.createElement("div");
    box.className = "hz8-dd";
    box.innerHTML = '<button type="button" class="hz8-variant-trigger" id="hz8-dd-btn" aria-expanded="false" aria-controls="hz8-dd-list"' +
      (linked ? "" : ' aria-haspopup="listbox"') + '></button><div class="hz8-dd__pop" inert><ul class="hz8-dd__list" id="hz8-dd-list" ' +
      (linked ? 'role="list"' : 'role="listbox"') + "></ul></div>";
    field.appendChild(box);
    var btn = box.querySelector("button"), pop = box.querySelector(".hz8-dd__pop"), list = box.querySelector("ul");
    list.setAttribute("aria-label", opt.label);

    function targets() { return Array.prototype.slice.call(list.querySelectorAll(linked ? "a" : "[role=option]")); }
    function isOpen() { return box.classList.contains("is-open"); }
    function open(focus, inStock) {
      if (isOpen()) return;
      if (btn.getBoundingClientRect().top < 90) window.scrollBy({ top: btn.getBoundingClientRect().top - 120, behavior: "instant" });
      var r = btn.getBoundingClientRect(), room = window.innerHeight - r.bottom - 16;
      /* För lite plats under knappen: rulla upp sidan i stället för att
         lägga listan utanför skärmen. */
      var need = Math.min(list.scrollHeight, 300);
      if (room < need) {
        window.scrollBy({ top: Math.min(need - room, Math.max(0, r.top - 90)), behavior: "instant" });
        room = window.innerHeight - btn.getBoundingClientRect().bottom - 16;
      }
      box.style.setProperty("--dd-max", Math.max(180, Math.min(room, 372)) + "px");
      box.classList.add("is-open");
      pop.inert = false;
      btn.setAttribute("aria-expanded", "true");
      var on = list.querySelector(linked ? "[aria-current]" : '[aria-selected="true"]') || targets()[0];
      /* "Visa N i lager" börjar på första köpbara valet. */
      var free = inStock && items.filter(function (it) { return it.ok; })[0];
      if (free) on = targets().filter(function (o) { return o.dataset.value === free.id; })[0] || on;
      if (on) {
        var row = on.closest("li");
        list.scrollTop = row.offsetTop - (list.clientHeight - row.offsetHeight) / 2;
        if (focus) on.focus({ preventScroll: true });
      }
    }
    function close(back) {
      if (!isOpen()) return;
      box.classList.remove("is-open");
      btn.setAttribute("aria-expanded", "false");
      if (back) btn.focus({ preventScroll: true });
      pop.inert = true;
      if (api.onClose) { window.setTimeout(api.onClose, 0); api.onClose = null; }
    }
    function pick(li) {
      var id = li.dataset.value;
      close(true);
      if (id !== cur) opt.pick(id);
      /* Plattformens variantbyte kan flytta fokus. Hämta tillbaka det om
         kunden inte själv har gått vidare. */
      window.setTimeout(function () {
        var a = document.activeElement;
        if (!isOpen() && (!a || a === document.body || a.tagName === "SELECT")) btn.focus({ preventScroll: true });
      }, 150);
    }
    btn.addEventListener("click", function () { if (isOpen()) close(true); else open(true); });
    btn.addEventListener("keydown", function (e) {
      if ((e.key === "ArrowDown" || e.key === "ArrowUp") && !isOpen()) { e.preventDefault(); open(true); }
    });
    if (!linked) list.addEventListener("click", function (e) { var li = e.target.closest("[role=option]"); if (li) pick(li); });
    box.addEventListener("keydown", function (e) {
      if (!isOpen()) return;
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(true); return; }
      if (e.key === "Tab" && !linked) { close(true); return; }
      var all = targets(), i = all.indexOf(document.activeElement.closest(linked ? "a" : "[role=option]")), n = -1;
      if (i < 0) return;
      if (e.key === "ArrowDown") n = Math.min(all.length - 1, i + 1);
      else if (e.key === "ArrowUp") n = Math.max(0, i - 1);
      else if (e.key === "Home") n = 0;
      else if (e.key === "End") n = all.length - 1;
      else if (!linked && (e.key === "Enter" || e.key === " " && !typed)) { e.preventDefault(); pick(all[i]); return; }
      else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        /* Skriv början på namnet för att hoppa dit. */
        var now = Date.now(); typed = (now - typedAt > 700 ? "" : typed) + e.key.toLowerCase(); typedAt = now;
        window.setTimeout(function () { if (Date.now() - typedAt >= 700) typed = ""; }, 720);
        n = items.findIndex(function (it) { return it.name.toLowerCase().indexOf(typed) === 0; });
      }
      if (n < 0) return;
      e.preventDefault();
      all[n].focus({ preventScroll: true });
      all[n].closest("li").scrollIntoView({ block: "nearest" });
    });
    document.addEventListener("pointerdown", function (e) { if (isOpen() && !box.contains(e.target)) close(false); });
    box.addEventListener("focusout", function (e) { if (isOpen() && e.relatedTarget && !box.contains(e.relatedTarget)) close(false); });

    function sync(next, value) {
      items = next; cur = String(value);
      /* Lagersvaret sorterar om valen. Är listan öppen ligger raderna kvar
         där kunden ser dem; ny ordning gäller nästa gång den ritas. */
      var rows = isOpen() ? targets().map(function (o) { return o.dataset.value; }) : [];
      if (rows.length) items = next.slice().sort(function (a, b) { return rows.indexOf(a.id) - rows.indexOf(b.id); });
      var on = items.filter(function (it) { return it.id === cur; })[0] || items[0];
      if (!on) return;
      var st = stockText(on);
      var html = thumb(on) + '<span class="hz8-dd__name"><span class="hz8-visually-hidden">' + H.esc(opt.label) + ": </span>" + H.esc(on.name) +
        (on.fmt ? " <small>" + H.esc(on.fmt) + "</small>" : "") + "</span>" +
        (st ? '<span class="hz8-dd__stock' + (on.ok === false ? " is-out" : on.ok == null ? " is-meta" : "") + '">' + H.esc(on.ok === false ? "Slutsåld" : st) + "</span>" : "") + "<b>Byt " + CHEV + "</b>";
      if (btn.__html !== html) { btn.innerHTML = html; btn.__html = html; }
      var key = JSON.stringify(items.map(function (it) { return [it.id, it.name, it.fmt, it.ok, it.img, it.meta]; }));
      if (key !== sig) {
        sig = key;
        var held = list.contains(document.activeElement) && document.activeElement.closest(".hz8-dd__opt"), at = list.scrollTop;
        held = held && held.dataset.value;
        list.innerHTML = items.map(function (it) {
          var inner = thumb(it) + '<span class="hz8-dd__name">' + H.esc(it.name) + (it.fmt ? " <small>" + H.esc(it.fmt) + "</small>" : "") + "</span>" +
            '<span class="hz8-dd__stock' + (it.ok === false ? " is-out" : it.ok == null ? " is-meta" : "") + '">' + H.esc(stockText(it)) + '</span><span class="hz8-dd__mark">' + CHECK + "</span>";
          return linked ? '<li><a class="hz8-dd__opt" href="' + H.esc(it.href) + '" data-value="' + H.esc(it.id) + '">' + inner + "</a></li>" :
            '<li class="hz8-dd__opt" role="option" tabindex="-1" data-value="' + H.esc(it.id) + '">' + inner + "</li>";
        }).join("");
        if (held) targets().forEach(function (o) { if (o.dataset.value === held) o.focus({ preventScroll: true }); });
        if (rows.length) list.scrollTop = at;
      }
      list.querySelectorAll(".hz8-dd__opt").forEach(function (o) {
        var hit = o.dataset.value === cur;
        if (!linked) o.setAttribute("aria-selected", String(hit));
        else if (hit) o.setAttribute("aria-current", "page"); else o.removeAttribute("aria-current");
      });
    }
    var api = { sync: sync, open: function (inStock) { open(true, inStock); }, isOpen: isOpen, close: close, button: btn, onClose: null };
    return api;
  };

  /* ---- Bildraden under huvudbilden ----
     En ruta per strain i samma ordning som rullistan, sedan produktens
     övriga bilder. Nyehandels egna miniatyrer ligger kvar i DOM och
     används för att byta huvudbild; de visas inte dubbelt. */
  H.strainStrip = function (media, items, opt) {
    var row = media.querySelector("#product-thumbnails");
    var native = row ? Array.prototype.slice.call(row.querySelectorAll(".thumb")) : [];
    var file = function (src) { return decodeURIComponent(String(src || "").split(/[?#]/)[0].split("/").pop()); };
    var nativeFiles = native.map(function (t) { var i = t.querySelector("img"); return file(i && (i.getAttribute("src") || i.getAttribute("data-src"))); });
    var own = {};
    items.forEach(function (it) { if (it.img && it.ownImg) (own[file(it.img)] = own[file(it.img)] || []).push(it.id); });
    var alts = native.map(function (t, i) { return { el: t, i: i, file: nativeFiles[i] }; }).filter(function (a) { return a.file && !own[a.file]; });
    /* Delar flera strains bild, eller saknar någon egen bild, räcker inte
       bilden för att skilja dem åt: då står namnen under rutorna. */
    var named = items.some(function (it) { return !it.ownImg; });

    var strip = document.createElement("div");
    strip.className = "hz8-page-thumbs hz8-strain-thumbs" + (named ? " has-names" : "");
    strip.setAttribute("role", "group");
    strip.setAttribute("aria-label", "Välj strain eller bild");
    strip.innerHTML = items.map(function (it) {
      var label = it.name + (it.fmt ? ", " + it.fmt : "") + (it.ok === false ? ", slutsåld" : "");
      var pic = it.img && it.ownImg;
      return '<button type="button" class="thumb' + (pic ? "" : " is-name") + '" data-value="' + H.esc(it.id) + '" aria-pressed="false" aria-label="Välj ' + H.esc(label) + '" title="' + H.esc(it.name) + '">' +
        (pic ? '<span class="hz8-st__img"><img alt="" width="54" height="54" loading="lazy" decoding="async" src="' + H.esc(it.img) + '"></span>' : "") +
        (named ? '<span class="hz8-st__name">' + H.esc(it.name) + "</span>" : "") + "</button>";
    }).join("") + alts.map(function (a, n) {
      var src = a.el.querySelector("img");
      return '<button type="button" class="thumb is-alt" data-alt="' + a.i + '" aria-pressed="false" aria-label="Visa produktbild ' + (n + 1) + '"><span class="hz8-st__img"><img alt="" width="54" height="54" loading="lazy" decoding="async" src="' +
        H.esc(src.getAttribute("src") || src.getAttribute("data-src")) + '"></span>' + (named ? '<span class="hz8-st__name">Produktbild</span>' : "") + "</button>";
    }).join("");
    media.classList.add("hz8-has-pages", "hz8-has-strains");
    media.classList.toggle("hz8-has-names", named);
    media.appendChild(strip);
    /* Pilar som hann byggas för plattformens egen rad bläddrar i dess
       ordning. Strainraden får egna. */
    media.querySelectorAll(".hz8-gallery-step, #hz8-gallery-hint").forEach(function (x) { x.remove(); });
    H.productArrows(media, strip, opt.arrow, false);

    /* Huvudbilderna i radens ordning: en bild som flera strains delar
       ligger vid den första av dem. */
    function imageOf(t) {
      if (t.dataset.alt) return +t.dataset.alt;
      var it = items.filter(function (x) { return x.id === t.dataset.value; })[0];
      return it && it.img ? nativeFiles.indexOf(file(it.img)) : -1;
    }
    var deck = H.gallery();
    if (deck) deck.sort(Array.prototype.map.call(strip.children, imageOf).filter(function (i, n, all) { return i >= 0 && all.indexOf(i) === n; }));

    var alt = -1, cur = "", swiped = 0, tiles = Array.prototype.slice.call(strip.children);
    var note = document.createElement("p");
    note.className = "hz8-img-note"; note.hidden = true;
    media.appendChild(note);

    function shownFile() {
      var i = native.findIndex(function (t) { return t.classList.contains("active"); });
      return i >= 0 ? nativeFiles[i] : "";
    }
    /* Raden ligger still när hela rutan syns, annars rullas den precis så
       långt att rutan får plats. */
    function reveal(t) {
      var a = strip.getBoundingClientRect(), b = t.getBoundingClientRect(), pad = 3;
      if (b.left < a.left - 1) strip.scrollLeft += b.left - a.left - pad;
      else if (b.right > a.right + 1) strip.scrollLeft += b.right - a.right + pad;
    }
    function paint() {
      var shown = "";
      tiles.forEach(function (t) {
        var strain = !t.dataset.alt, picked = strain && t.dataset.value === cur;
        var on = alt >= 0 ? t.dataset.alt === String(alt) : picked;
        t.setAttribute("aria-pressed", String(strain ? picked : on));
        t.classList.toggle("is-picked", picked);
        if (on !== t.classList.contains("active")) { t.classList.toggle("active", on); if (on) shown = t; }
      });
      if (shown) reveal(shown);
      var it = items.filter(function (x) { return x.id === cur; })[0];
      var text = it && !it.ownImg && alt < 0 ? "Egen bild saknas för " + it.name : "";
      if (note.textContent !== text) note.textContent = text;
      note.hidden = !text;
    }
    strip.addEventListener("click", function (e) {
      var t = e.target.closest(".thumb");
      if (!t) return;
      var step = strip.hz8Step || tiles.indexOf(t) - tiles.indexOf(strip.querySelector(".active"));
      if (t.dataset.alt) { alt = +t.dataset.alt; turn(alt, step); paint(); return; }
      var same = t.dataset.value === cur;
      alt = -1; cur = t.dataset.value;
      turn(imageOf(t), step);
      if (!same) opt.pick(cur);
      paint();
    });
    /* Kundens senaste val gäller: ett svep som fortfarande rapporteras får
       inte välja något efter det. */
    function turn(i, step) {
      swiped = 0;
      if (i < 0) return;
      if (deck) deck.go(i, step > 0 ? 1 : step < 0 ? -1 : 0);
      else if (!native[i].classList.contains("active")) native[i].click();
    }
    /* Huvudbilden följer strainens egen bild. Utan egen bild ligger den
       bild som redan visas kvar, med en rad om att den saknas. */
    function show(id) {
      var t = tiles.filter(function (x) { return x.dataset.value === id; })[0];
      if (t) turn(imageOf(t), tiles.indexOf(t) - tiles.indexOf(strip.querySelector(".active")));
    }
    /* Svep på huvudbilden: samma sak som ett tryck på strainens ruta. */
    var slides = media.querySelector("#product-slides") || media;
    ["touchstart", "pointerdown"].forEach(function (ev) { slides.addEventListener(ev, function () { swiped = Date.now(); }, { passive: true }); });
    if (row) new MutationObserver(function () {
      if (Date.now() - swiped > 2500) return;
      var f = shownFile(), ids = own[f];
      if (!f) return;
      if (!ids) { var a = alts.filter(function (x) { return x.file === f; })[0]; if (a && a.i !== alt) { alt = a.i; paint(); } return; }
      alt = -1;
      /* Rutan följer svepet direkt, så att nästa tryck räknar därifrån. */
      if (ids.indexOf(cur) === -1) { cur = ids[0]; opt.pick(cur, true); }
      paint();
    }).observe(row, { subtree: true, attributes: true, attributeFilter: ["class"] });

    return {
      show: function (id) { show(String(id)); },
      sync: function (value) {
        value = String(value);
        if (value === cur) return;
        cur = value; alt = -1;
        show(cur);
        paint();
      }
    };
  };
})();
