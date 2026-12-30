/* Paketväljaren: EN blandning per produkt och paketstorlek.
   Mobil: en panel från nederkanten. Dator: samma innehåll i köpspalten.
   Modulen äger bara utkastet och dess yta. Storlekar, val, lager, pris och
   köp kommer från köpstationen (85-pdp-pilot.js). Inga produkt-ID:n, inga
   priser och inga varukorgsanrop här. */
(function () {
  "use strict";
  var H = window.HZ8;
  var SV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">';
  var I = {
    minus: SV + '<path d="M6 12h12"/></svg>', plus: SV + '<path d="M6 12h12M12 6v12"/></svg>', close: SV + '<path d="M6 6l12 12M18 6L6 18"/></svg>',
    mix: SV + '<path d="M3 7h3c5 0 6 10 11 10h4M3 17h3c1.7 0 2.9-1.1 4-2.7M13.5 9.5C14.5 8 15.6 7 17 7h4M18 4l3 3-3 3M18 14l3 3-3 3"/></svg>',
    undo: SV + '<path d="M4 9h10a5.5 5.5 0 0 1 0 11H8M8 5L4 9l4 4"/></svg>', check: SV + '<path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
  };

  /* ---- Utkastet (ren logik, testas för sig) ----
     mix = valda värden i ordning, same = ett värde för hela paketet.
     avail(id) = antal som går att köpa, varukorgen avräknad. */
  function count(list, id) { return list.filter(function (x) { return x === id; }).length; }
  var D = H.packDraft = {
    make: function () { return { mode: "mix", mix: [], same: "", undo: null }; },
    add: function (d, q, id, avail) {
      if (d.mix.length >= q || count(d.mix, id) >= avail(id)) return false;
      d.mix.push(id); d.undo = null; return true;
    },
    remove: function (d, id) {
      var i = d.mix.lastIndexOf(id);
      if (i < 0) return false;
      d.mix.splice(i, 1); d.undo = null; return true;
    },
    /* Fyller bara lediga platser: först värden som inte redan är valda,
       sedan dubbletter så långt lagret räcker. */
    shuffle: function (d, q, ids, avail, random) {
      var before = d.mix.slice(), rnd = random || Math.random;
      while (d.mix.length < q) {
        var open = ids.filter(function (id) { return count(d.mix, id) < avail(id); });
        if (!open.length) break;
        var least = Math.min.apply(null, open.map(function (id) { return count(d.mix, id); }));
        open = open.filter(function (id) { return count(d.mix, id) === least; });
        d.mix.push(open[Math.floor(rnd() * open.length)]);
      }
      if (d.mix.length === before.length) return false;
      d.undo = before; return true;
    },
    revert: function (d) { if (!d.undo) return false; d.mix = d.undo; d.undo = null; return true; },
    slots: function (d, q) {
      var out = d.mode === "same" ? [] : d.mix.slice(0, q);
      if (d.mode === "same" && d.same) while (out.length < q) out.push(d.same);
      while (out.length < q) out.push("");
      return out;
    }
  };

  H.packMixer = function (k) {
    var KEY = "hz8-mix:" + k.productId(), mobile = window.matchMedia("(max-width: 1023px)");
    var store = read(), order = [], seen = "", sheet = null;
    function read() {
      try { var x = JSON.parse(sessionStorage.getItem(KEY) || "null"); if (x && x.d) return x; } catch (e) {}
      return { qty: 0, d: {} };
    }
    function save() { try { sessionStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} }
    function draft(q) { return store.d[q] || (store.d[q] = D.make()); }
    function opt(id) { return k.options().filter(function (o) { return o.id === id; })[0] || null; }
    function avail(id) { var o = opt(id); return o && o.ok ? o.avail : 0; }
    function esc(s) { return H.esc(s); }
    function name(id) { var o = opt(id); return o ? k.parts(o.name)[0] : ""; }
    function img(id) { var o = opt(id), s = o && k.thumb(o.variant); return s ? '<img alt="" width="48" height="56" decoding="async" src="' + esc(s) + '">' : ""; }

    /* ---- Ytan ---- */
    var box = document.createElement("div");
    box.className = "hz8-mix";
    box.innerHTML = '<div class="hz8-mix__tabs" role="tablist" aria-label="Fyll paketet">' +
      '<button type="button" role="tab" id="hz8-mix-t1" data-mode="mix" aria-controls="hz8-mix-list">Blanda själv</button>' +
      '<button type="button" role="tab" id="hz8-mix-t2" data-mode="same" aria-controls="hz8-mix-list">Samma ' + esc(k.label()) + "</button></div>" +
      '<div class="hz8-mix__bar"><p class="hz8-mix__count" role="status"></p><button type="button" class="hz8-mix__rnd"></button></div>' +
      '<div class="hz8-mix__slots" role="group" aria-label="Valda platser"></div>' +
      '<div class="hz8-mix__list" id="hz8-mix-list" role="tabpanel" tabindex="-1"></div>' +
      '<p class="hz8-mix__msg" role="alert"></p>';
    var foot = document.createElement("div");
    foot.className = "hz8-mix__foot";
    foot.innerHTML = '<p class="hz8-mix__price"><strong></strong><span></span></p><button type="button" class="hz8-mix__buy"></button>';
    var sum = document.createElement("div");
    sum.className = "hz8-mixsum";
    sum.innerHTML = '<div class="hz8-mixsum__top"><p class="hz8-mixsum__t"></p><p class="hz8-mixsum__n"></p></div><div class="hz8-mix__slots" role="group"></div>';
    var $ = function (s) { return box.querySelector(s); };
    var list = $(".hz8-mix__list"), rnd = $(".hz8-mix__rnd");

    function set(el, prop, v) { if (el[prop] !== v) el[prop] = v; }
    function attr(el, n, v) { if (el.getAttribute(n) !== v) el.setAttribute(n, v); }
    function html(el, v) { if (el.__html !== v) { el.innerHTML = v; el.__html = v; } }

    /* Alla platser upp till fem. Större paket visas som en rad per val
       med antal, så att raden aldrig blir tio små knappar. */
    function slotHtml(q, slots) {
      var picked = slots.filter(Boolean);
      if (q <= 5) return slots.map(function (id, i) {
        return id ? '<button type="button" class="is-set" data-go="' + esc(id) + '" aria-label="Plats ' + (i + 1) + ": " + esc(name(id)) + '. Ändra">' + (img(id) || "<span>" + esc(name(id)) + "</span>") + "</button>"
          : '<button type="button" data-go="" aria-label="Plats ' + (i + 1) + ' är ledig. Välj">' + I.plus + "</button>";
      }).join("");
      var ids = picked.filter(function (id, i) { return picked.indexOf(id) === i; });
      return ids.map(function (id) {
        return '<button type="button" class="is-set" data-go="' + esc(id) + '" aria-label="' + count(picked, id) + " " + esc(name(id)) + '. Ändra">' + (img(id) || "<span>" + esc(name(id)) + "</span>") + "<b>" + count(picked, id) + "</b></button>";
      }).join("") + (picked.length < q ? '<button type="button" data-go="" aria-label="' + (q - picked.length) + ' lediga platser. Välj">' + I.plus + "<b>" + (q - picked.length) + "</b></button>" : "");
    }

    /* Raderna ligger still medan kunden väljer: ordningen låses första
       gången lagret är läst och ändras inte av senare lagersvar. */
    function rows(q, d) {
      var opts = k.options();
      if (!order.length) order = opts.filter(function (o) { return o.ok; }).map(function (o) { return o.id; });
      opts.forEach(function (o) { if ((o.ok || d.mix.indexOf(o.id) >= 0 || d.same === o.id) && order.indexOf(o.id) < 0) order.push(o.id); });
      var live = order.filter(opt), sig = d.mode + "|" + live.join() + "|" + live.map(img).join("");
      if (seen !== sig) {
        seen = sig;
        var top = list.scrollTop, same = d.mode === "same";
        list.innerHTML = live.map(function (id) {
          var p = k.parts(opt(id).name), text = '<span class="hz8-mix__img">' + img(id) + '</span><span class="hz8-mix__name"><span>' + esc(p[0]) + (p[1] ? " <small>" + esc(p[1]) + "</small>" : "") + "</span><em></em></span>";
          return same ? '<button type="button" class="hz8-mix__row" role="radio" data-id="' + esc(id) + '">' + text + '<span class="hz8-mix__mark">' + I.check + "</span></button>"
            : '<div class="hz8-mix__row" role="group" aria-label="' + esc(p.filter(Boolean).join(" ")) + '" data-id="' + esc(id) + '">' + text +
              '<button type="button" data-step="-1" aria-label="Ta bort en ' + esc(p[0]) + '">' + I.minus + '</button><output>0</output><button type="button" data-step="1" aria-label="Lägg till en ' + esc(p[0]) + '">' + I.plus + "</button></div>";
        }).join("");
        list.scrollTop = top;
      }
      var bad = {};
      k.problems().forEach(function (p) { bad[p.id] = 1; });
      Array.prototype.forEach.call(list.children, function (row) {
        var id = row.dataset.id, o = opt(id), n = count(d.mix, id), left = avail(id), same = d.mode === "same";
        var off = same ? left < q : d.mix.length >= q || n >= left;
        var warn = !!(o.variant && bad[String(o.variant.id)]) && (same ? d.same === id : n > 0);
        set(row.querySelector("em"), "textContent", !o.ok ? "Slutsåld" : left === Infinity || left >= q && !warn ? "" :
          left <= 0 ? "Alla ligger i din varukorg" : "Bara " + left + " kvar" + (o.inCart ? " utöver varukorgen" : ""));
        row.classList.toggle("is-warn", warn);
        row.classList.toggle("is-out", !o.ok);
        if (same) {
          attr(row, "aria-checked", String(d.same === id)); attr(row, "aria-disabled", String(off));
          row.tabIndex = d.same === id || !d.same && row === list.firstElementChild ? 0 : -1;
          return;
        }
        row.classList.toggle("is-on", n > 0);
        set(row.querySelector("output"), "textContent", String(n));
        attr(row.querySelector('[data-step="-1"]'), "aria-disabled", String(!n));
        attr(row.querySelector('[data-step="1"]'), "aria-disabled", String(off));
      });
      attr(list, "role", d.mode === "same" ? "radiogroup" : "tabpanel");
      attr(list, "aria-labelledby", d.mode === "same" ? "hz8-mix-t2" : "hz8-mix-t1");
    }

    /* Ritar allt ur utkastet. host = köpstationens plats för paketet. */
    function render(host, size) {
      var q = size.qty, d = draft(q), slots = D.slots(d, q), n = slots.filter(Boolean).length, s = k.status(), pr = k.price(size);
      if (sum.parentNode !== host) host.appendChild(sum);
      if (!isOpen() && box.parentNode !== host) host.appendChild(box);
      host.classList.toggle("is-sheet", mobile.matches);
      box.querySelectorAll("[data-mode]").forEach(function (b) { var on = b.dataset.mode === d.mode; attr(b, "aria-selected", String(on)); b.tabIndex = on ? 0 : -1; });
      html($(".hz8-mix__count"), n + " av " + q + " valda" + (n === q ? " " + I.check : ""));
      var undo = d.mode === "mix" && !!d.undo;
      html(rnd, undo ? I.undo + "Ångra slumpning" : I.mix + "Slumpa resten");
      rnd.dataset.act = undo ? "undo" : "mix";
      var idle = d.mode !== "mix" || !undo && n >= q;
      /* Fokus får inte försvinna när knappen döljs. */
      if (idle && document.activeElement === rnd) list.focus({ preventScroll: true });
      rnd.hidden = idle;
      html($(".hz8-mix__slots"), slotHtml(q, slots));
      rows(q, d);
      set($(".hz8-mix__msg"), "textContent", s.msg && !s.added ? s.msg : k.problems().length ? k.reason() : "");
      set(foot.querySelector("strong"), "textContent", size.formatted || "");
      set(foot.querySelector("span"), "textContent", [size.price != null ? k.kr(Math.round(size.price / q)) + "/st" : "", pr.save ? "Spara " + k.kr(pr.save) : ""].filter(Boolean).join(" · "));
      var buy = foot.querySelector("button"), ready = n === q && !k.problems().length;
      set(buy, "textContent", s.busy ? "Lägger till…" : n < q ? "Välj " + (q - n) + " till" : ready ? "Lägg i varukorgen" : "Ändra valen");
      attr(buy, "aria-disabled", String(!ready)); attr(buy, "aria-busy", String(!!s.busy));
      set(sum.querySelector(".hz8-mixsum__t"), "textContent", "Ditt " + k.word(q));
      set(sum.querySelector(".hz8-mixsum__n"), "textContent", n + " av " + q + " valda");
      var ss = sum.querySelector(".hz8-mix__slots");
      html(ss, slotHtml(q, slots));
      if (sheet) set(sheet.querySelector("h2"), "textContent", "Sätt ihop ditt " + k.word(q));
    }
    function changed() { save(); k.changed(); }

    /* ---- Val ---- */
    function goRow(id, focus) {
      var row = id ? list.querySelector('[data-id="' + CSS.escape(id) + '"]') : Array.prototype.filter.call(list.children, function (r) {
        return !r.querySelector('[data-step="1"][aria-disabled="true"]') && r.getAttribute("aria-disabled") !== "true"; })[0];
      if (!row) return;
      list.scrollTop = row.offsetTop - list.offsetTop - (list.clientHeight - row.offsetHeight) / 2;
      if (focus) (row.querySelector(id ? '[data-step="-1"]' : '[data-step="1"]') || row).focus({ preventScroll: true });
    }
    function pickSame(id) {
      var q = store.qty;
      if (avail(id) < q) return;
      draft(q).same = id; changed();
    }
    box.addEventListener("click", function (e) {
      var q = store.qty, d = draft(q), b = e.target.closest("button");
      if (!b || k.status().busy) return;
      if (b.dataset.mode) { if (d.mode !== b.dataset.mode) { d.mode = b.dataset.mode; list.scrollTop = 0; changed(); } return; }
      if (b === rnd) {
        if (b.dataset.act === "undo" ? D.revert(d) : D.shuffle(d, q, order.filter(opt), avail)) changed();
        return;
      }
      if ("go" in b.dataset) { goRow(b.dataset.go, true); return; }
      if (b.getAttribute("aria-disabled") === "true") return;
      var row = b.closest(".hz8-mix__row");
      if (d.mode === "same") return pickSame(row.dataset.id);
      if (+b.dataset.step > 0 ? D.add(d, q, row.dataset.id, avail) : D.remove(d, row.dataset.id)) changed();
    });
    box.addEventListener("keydown", function (e) {
      var dir = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!dir) return;
      var tab = e.target.closest("[role=tab]"), radio = e.target.closest("[role=radio]"), all;
      if (tab) { all = Array.prototype.slice.call(box.querySelectorAll("[role=tab]")); var t = all[(all.indexOf(tab) + dir + all.length) % all.length]; t.click(); t.focus(); }
      else if (radio) {
        all = Array.prototype.filter.call(list.children, function (r) { return r.getAttribute("aria-disabled") !== "true"; });
        var r = all[(all.indexOf(radio) + dir + all.length) % all.length];
        if (r) { pickSame(r.dataset.id); r.focus({ preventScroll: true }); r.scrollIntoView({ block: "nearest" }); }
      } else return;
      e.preventDefault(); e.stopPropagation();
    });
    foot.querySelector("button").addEventListener("click", function (e) {
      if (e.currentTarget.getAttribute("aria-disabled") === "true") { goRow("", true); return; }
      k.buy();
    });
    sum.addEventListener("click", function (e) { var b = e.target.closest("[data-go]"); if (b) open(b.dataset.go); });

    /* ---- Panelen (mobil) ----
       Inbyggd <dialog>: fokus stannar i panelen, Escape stänger och resten
       av sidan är inte åtkomlig. */
    function isOpen() { return !!sheet && sheet.open; }
    function build() {
      sheet = document.createElement("dialog");
      sheet.className = "hz8-mix-sheet";
      sheet.setAttribute("aria-labelledby", "hz8-mix-h");
      sheet.innerHTML = '<div class="hz8-mix-sheet__top"><i aria-hidden="true"></i><h2 id="hz8-mix-h"></h2><button type="button" aria-label="Stäng. Dina val sparas">' + I.close + "</button></div>";
      box.closest(".hz8-pp").appendChild(sheet);
      sheet.querySelector("button").addEventListener("click", close);
      sheet.addEventListener("click", function (e) { if (e.target === sheet) close(); });
      sheet.addEventListener("pointerdown", function () { byKey = false; }, true);
      sheet.addEventListener("keydown", function () { byKey = true; }, true);
      sheet.addEventListener("close", function () { document.documentElement.classList.remove("hz8-mix-open"); k.changed(); });
      /* Dra ner panelens överkant för att stänga. */
      var y0 = null, top = sheet.firstElementChild;
      top.addEventListener("touchstart", function (e) { y0 = e.touches[0].clientY; }, { passive: true });
      top.addEventListener("touchmove", function (e) { if (y0 != null && e.touches[0].clientY - y0 > 70) { y0 = null; close(); } }, { passive: true });
    }
    function open(id) {
      if (!mobile.matches) { goRow(id || "", true); return; }
      if (!sheet) build();
      if (sheet.open) return;
      k.changed();
      sheet.append(box, foot);
      document.documentElement.classList.add("hz8-mix-open");
      sheet.showModal();
      list.scrollTop = 0;
      if (id) goRow(id, false);
      sheet.focus();
      k.refresh();
    }
    function close() {
      if (!isOpen()) return;
      quiet(!byKey);
      sheet.close();
    }
    /* Panelen lämnar tillbaka fokus till kortet som öppnade den. WebKit
       räknar det som tangentbordsfokus även efter ett tryck, och kortet får
       en ram till. Märket gäller bara just det kortet och försvinner vid
       första tangenttryckningen eller när fokus går vidare. */
    var byKey = false;
    function quiet(on) {
      var st = box.closest(".hz8-pp") || sheet.parentNode;
      if (!on) { delete st.dataset.touchReturn; return; }
      st.dataset.touchReturn = "";
      if (quiet.bound) return;
      quiet.bound = true;
      var off = function () { delete st.dataset.touchReturn; };
      document.addEventListener("keydown", off, true);
      st.addEventListener("focusin", function (e) {
        var card = e.target.closest(".hz8-pc, .hz8-mixsum button, .hz8-pp__cta");
        if (!sheet.open && (!card || card.matches(".hz8-pc") && card.getAttribute("aria-checked") !== "true")) off();
      });
    }
    mobile.addEventListener("change", function () { close(); k.changed(); });

    return {
      render: render, open: open, close: close, isOpen: isOpen,
      qty: function () { return store.qty; },
      slots: function (q) { return D.slots(draft(q), q); },
      /* Ny storlek: egna utkast. Ett tomt utkast får kundens redan gjorda
         val från den förra storleken, annars det val kunden själv gjort på
         enpacket. Sidans automatiska förval räknas aldrig. */
      size: function (q, explicit) {
        var old = store.d[store.qty], d;
        if (q) {
          d = draft(q);
          if (!d.mix.length && !d.same) {
            if (old && old !== d && old.mix.length && old.mix.length <= q) d.mix = old.mix.slice();
            else if (explicit && avail(explicit) > 0) d.mix = [explicit];
            if (explicit && avail(explicit) >= q) d.same = explicit;
          }
        }
        store.qty = q; save();
      },
      /* Värden som inte längre finns på produkten tas bort. Slutsålda val
         ligger kvar och markeras, så att kunden ser vad som måste ändras. */
      clean: function (q) {
        var d = draft(q), known = function (id) { return !!opt(id); };
        d.mix = d.mix.filter(known).slice(0, q);
        if (d.undo) d.undo = d.undo.filter(known);
        if (d.same && !known(d.same)) d.same = "";
      },
      clear: function (q) { delete store.d[q]; save(); }
    };
  };
})();
