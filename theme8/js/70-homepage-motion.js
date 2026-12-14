(function () {
  "use strict";

  window.HZ8.register("homepage-motion", function (context) {
    if (!context.home || !("IntersectionObserver" in window) ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    /* Rubriker och kort står på plats även utan observer. Dela en enda
       observatör och starta vid kanten i stället för efter inrullning. */
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        el.classList.add(el === context.bestsellers ? "is-sequenced" : "is-visible");
        observer.unobserve(el);
      });
    }, { rootMargin: "0px 0px 80px 0px" });
    if (context.bestsellers) observer.observe(context.bestsellers);
    context.home.querySelectorAll(".hz8-reveal, .hz8-reveal-group").forEach(function (el) {
      if (el !== context.bestsellers) observer.observe(el);
    });
  });
})();
