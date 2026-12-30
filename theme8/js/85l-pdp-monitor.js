/* Bevaka: Nyehandels egen lagerbevakning i den gemensamma panelen (02b).
   Komponenten monitor-product äger allt som betyder något: varianten,
   adressen, anropet, felen och bekräftelsen. Här finns bara ytan. Saknas
   komponenten används plattformens eget formulär som förut. */
(function () {
  "use strict";
  var H = window.HZ8;
  var BELL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21.5h4"/></svg>';
  var OK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  var FAILED = "Det gick inte att spara bevakningen. Försök igen.";
  var panel = null, vm = null, variantId = null, run = 0;

  function componentOf(el) {
    for (; el; el = el.parentElement) if (el.__vue__) return el.__vue__.$options.name === "monitor-product" ? el.__vue__ : null;
    return null;
  }
  /* Kundens val överst. "Magic Sauce 3.0 - 1ml" -> namn och volym var för sig. */
  function names(button) {
    var h1 = document.querySelector(".product-detail__information h1"), full = (h1 ? h1.textContent : "").replace(/\s+/g, " ").trim();
    var m = full.match(/^(.*\S)\s*[-–]\s*(\d+(?:[.,]\d+)?)\s*(ml|g|gram)$/i);
    var name = m ? m[1] : full, size = m ? m[2] + " " + m[3].toLowerCase().replace("gram", "g") : "";
    var choice = button.getAttribute("data-hz8-variant") || "";
    return choice ? { title: choice, sub: [name, size].filter(Boolean).join(" · "), button: "Bevaka " + choice } : { title: name, sub: size, button: "Bevaka produkten" };
  }
  function build() {
    panel = H.panel({ name: "hz8-panel--watch", kicker: BELL + "Lagerbevakning", onClose: function () {
      /* Efter en bekräftad bevakning finns inte knappen kvar på sidan. */
      if (vm && vm.monitoring && vm.$el) { var to = vm.$el.querySelector("button"); if (to) window.setTimeout(function () { to.focus({ preventScroll: true }); }, 0); }
    } });
    panel.body.innerHTML = '<p class="hz8-watch__sub"></p><form class="hz8-watch" novalidate><p class="hz8-panel__lead">Vi mejlar dig när den finns i lager igen.</p>' +
      '<label for="hz8-watch-email">E-postadress</label><input id="hz8-watch-email" name="email" type="email" inputmode="email" autocomplete="email" autocapitalize="none" spellcheck="false" placeholder="din@epost.se" aria-describedby="hz8-watch-err">' +
      '<p class="hz8-watch__err" id="hz8-watch-err" role="alert"></p><button type="submit" class="hz8-panel__go">' + BELL + '<span></span></button></form>' +
      '<div class="hz8-watch__done" hidden><p role="status" tabindex="-1">' + OK + '<span></span></p></div><button type="button" class="hz8-watch__cancel">Avbryt</button>';
    panel.body.querySelector("form").addEventListener("submit", function (e) { e.preventDefault(); send(); });
    panel.body.querySelector("input").addEventListener("input", function () { error(""); });
    panel.body.querySelector(".hz8-watch__cancel").addEventListener("click", function () { panel.close(); });
  }
  function $(s) { return panel.body.querySelector(s); }
  function error(text) { $(".hz8-watch__err").textContent = text; $("input").setAttribute("aria-invalid", String(!!text)); }
  function busy(on, label) {
    var b = $(".hz8-panel__go");
    b.setAttribute("aria-busy", String(on)); b.setAttribute("aria-disabled", String(on)); $("input").readOnly = on;
    b.querySelector("span").textContent = on ? "Skickar…" : label;
  }
  function open(button) {
    if (!panel) build();
    var n = names(button);
    run += 1; variantId = vm.variant && vm.variant.id;
    panel.head(BELL + "Lagerbevakning", n.title); panel.label = n.button;
    $(".hz8-watch__sub").textContent = n.sub; $(".hz8-watch__sub").hidden = !n.sub;
    $("form").hidden = false; $(".hz8-watch__done").hidden = true; $(".hz8-watch__cancel").textContent = "Avbryt";
    error(""); busy(!!vm.loading, n.button);
    panel.open(button, window.matchMedia("(hover:hover) and (pointer:fine)").matches ? $("input") : null);
  }
  function send() {
    var input = $("input"), email = input.value.trim(), mine = run, me = vm;
    if (me.loading || $(".hz8-panel__go").getAttribute("aria-busy") === "true") return;
    if (!email) { error("Fyll i din e-postadress."); input.focus(); return; }
    if (!input.checkValidity()) { error("Kontrollera e-postadressen."); input.focus(); return; }
    /* Bevakningen gäller det val kunden såg när panelen öppnades. */
    if (!me.variant || me.variant.id !== variantId) { error("Valet på sidan har ändrats. Stäng och öppna bevakningen igen."); return; }
    error(""); busy(true);
    me.errors = null; me.form.email = email;
    Promise.resolve(me.monitor()).then(function () {
      if (!me.loading) throw me.errors;
      /* Anropet är godkänt; komponenten bekräftar strax efter. */
      return new Promise(function (done, fail) {
        var t0 = Date.now();
        (function wait() { if (me.monitoring) done(); else if (Date.now() - t0 > 4000) fail(null); else window.setTimeout(wait, 60); })();
      });
    }).then(function () {
      input.value = "";
      if (mine !== run) return;
      busy(false, panel.label);
      var text = me.$t ? me.$t("monitor.success") : "";
      $("form").hidden = true; $(".hz8-watch__done").hidden = false;
      $(".hz8-watch__done span").textContent = !text || text === "monitor.success" ? "Tack, din bevakning har registrerats" : text;
      $(".hz8-watch__cancel").textContent = "Stäng";
      if (panel.isOpen()) $(".hz8-watch__done p").focus({ preventScroll: true });
    }).catch(function (res) {
      if (mine !== run) return;
      busy(false, panel.label);
      var d = res && res.data, list = d && d.errors && (d.errors.email || d.errors[Object.keys(d.errors)[0]]);
      error(list ? String([].concat(list)[0]) : d && res.status === 422 && d.message ? d.message : FAILED);
      if (panel.isOpen()) input.focus({ preventScroll: true });
    });
  }

  H.register("pdp-monitor", function (context) {
    if (context.page !== "product") return;
    document.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest(".monitor__button"), found = b && componentOf(b);
      /* Inloggade kunder bevakas direkt av plattformen, utan formulär. */
      if (!found || found.isLoggedIn || !found.form || typeof found.monitor !== "function") return;
      e.preventDefault(); e.stopPropagation();
      vm = found;
      open(b);
    }, true);
  });
})();
