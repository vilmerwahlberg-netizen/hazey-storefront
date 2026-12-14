/* Förflytta bara ljuset när kunden går mellan valen. Knapparnas aria-
   läge är enda källan för valda filter. Ingen körning vid scroll eller
   pointermove, ingen väntan före filtrering eller navigation. */
(function () {
  "use strict";
  function mountCollectionTabs() {
    if (!document.documentElement.matches(".hz8-collection,.hz8-sf")) return;
    var list = document.querySelector(".hz8-ptool .hz8-pfam, #hz8-sh-nav .hz8-sh-nav__list, .hz8-sf-tabs__list");
    if (!list || list.hasAttribute("data-glass-ready")) return;
    list.setAttribute("data-glass-ready", "");
    var enabled = window.matchMedia("(min-width: 1180px) and (prefers-reduced-motion: no-preference)");
    var last = null, unit = 0;

    function clear() {
      if (!last) return;
      last = null;
      unit = 0;
      list.classList.remove("has-glint", "is-gliding");
      list.style.removeProperty("--glint-x");
      list.style.removeProperty("--glint-w");
      list.style.removeProperty("--glint-ratio");
    }
    function show(event) {
      if (!enabled.matches || event.pointerType === "touch") return;
      var tab = event.target.closest(".hz8-pfam__tab, .hz8-sh-chip, .hz8-sf-tab");
      if (!tab || tab === last) return;
      var rect = tab.getBoundingClientRect();
      var x = rect.left - list.getBoundingClientRect().left + list.scrollLeft;
      if (!rect.width) return;
      /* Samma underlag hela vägen. Endast transform animeras. */
      if (!unit) {
        unit = rect.width;
        list.style.setProperty("--glint-w", unit + "px");
      }
      list.style.setProperty("--glint-x", x + "px");
      list.style.setProperty("--glint-ratio", String(rect.width / unit));
      list.classList.toggle("is-gliding", !!last);
      list.classList.add("has-glint");
      last = tab;
    }
    list.addEventListener("pointerover", show);
    list.addEventListener("pointerleave", clear);
    list.addEventListener("pointercancel", clear);
    list.addEventListener("focusin", show);
    list.addEventListener("focusout", function (event) {
      if (!list.contains(event.relatedTarget)) clear();
    });
    window.addEventListener("resize", clear, { passive: true });
    if (enabled.addEventListener) enabled.addEventListener("change", clear);
  }
  // Bästsäljare monterar samma rad efter den ordinarie katalogen.
  window.HZ8.mountCollectionTabs = mountCollectionTabs;
  window.HZ8.register("collection-glass", mountCollectionTabs);
})();
