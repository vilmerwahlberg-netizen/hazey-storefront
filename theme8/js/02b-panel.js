/* Gemensam panel: från nederkanten på mobil, liten dialog på dator.
   Används av färgval, Bevaka och testkitet. Inbyggd <dialog>: fokus stannar
   i panelen, Escape stänger och sidan bakom går inte att nå. Panelen äger
   bara ytan; innehåll, data och köp hör till den som öppnar den. */
(function () {
  "use strict";
  var H = window.HZ8, n = 0;

  /* o: { name (klass), kicker (html), title, onClose } */
  H.panel = function (o) {
    var id = "hz8-panel-" + (++n), el = document.createElement("dialog"), byKey = false, opener = null;
    el.className = "hz8-panel" + (o.name ? " " + o.name : "");
    el.setAttribute("aria-labelledby", id);
    el.innerHTML = '<div class="hz8-panel__in" tabindex="-1"><div class="hz8-panel__top"><i aria-hidden="true"></i><p class="hz8-panel__kicker"></p><h2 id="' + id + '"></h2>' +
      '<button type="button" class="hz8-panel__x" aria-label="Stäng">' + H.icon("close") + '</button></div><div class="hz8-panel__body"></div></div>';
    document.body.appendChild(el);
    var $ = function (s) { return el.querySelector(s); };
    var api = {
      el: el, body: $(".hz8-panel__body"),
      head: function (kicker, title) {
        $(".hz8-panel__kicker").innerHTML = kicker || ""; $(".hz8-panel__kicker").hidden = !kicker;
        if ($("h2").textContent !== title) $("h2").textContent = title;
      },
      isOpen: function () { return el.open; },
      /* first = elementet som får fokus; annars panelen själv, så att
         tangentbordet på mobil inte hoppar upp av sig självt. */
      open: function (from, first) {
        if (el.open) return;
        opener = from || document.activeElement;
        el.showModal();
        H.lockScroll();
        $(".hz8-panel__in").scrollTop = 0;
        (first || $(".hz8-panel__in")).focus({ preventScroll: true });
      },
      close: function (to) { if (to) opener = to; if (el.open) el.close(); }
    };
    api.head(o.kicker, o.title || "");
    $(".hz8-panel__x").addEventListener("click", function () { api.close(); });
    el.addEventListener("click", function (e) { if (e.target === el) api.close(); });
    el.addEventListener("pointerdown", function () { byKey = false; }, true);
    el.addEventListener("keydown", function (e) { byKey = true; e.stopPropagation(); });
    el.addEventListener("close", function () {
      H.unlockScroll();
      if (o.onClose) o.onClose();
      if (!opener || !opener.isConnected || !opener.getClientRects().length) return;
      opener.focus({ preventScroll: true });
      /* Stängd med ett tryck: ingen tangentbordsram förrän en tangent används. */
      if (byKey) return;
      var back = opener, off = function () { back.removeAttribute("data-hz8-quiet"); document.removeEventListener("keydown", off, true); back.removeEventListener("blur", off); };
      back.setAttribute("data-hz8-quiet", "");
      document.addEventListener("keydown", off, true); back.addEventListener("blur", off);
    });
    /* Skärmtangentbordet lägger sig över sidans nederkant: lyft panelen. */
    var vv = window.visualViewport;
    function lift() {
      var gap = el.open ? Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop)) : 0, on = gap > 80 && window.matchMedia("(max-width: 1023px)").matches && vv.scale < 1.05;
      el.style.bottom = on ? gap + "px" : ""; el.style.maxHeight = on ? Math.round(vv.height - 12) + "px" : "";
    }
    if (vv) { vv.addEventListener("resize", lift); vv.addEventListener("scroll", lift); }
    var y0 = null, top = $(".hz8-panel__top");
    top.addEventListener("touchstart", function (e) { y0 = e.touches[0].clientY; }, { passive: true });
    top.addEventListener("touchmove", function (e) { if (y0 != null && e.touches[0].clientY - y0 > 70) { y0 = null; api.close(); } }, { passive: true });
    return api;
  };
})();
