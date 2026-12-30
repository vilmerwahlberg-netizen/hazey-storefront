/* Testkit från kategoriernas gröna ruta: en strain ur varje serie, ett pris,
   ett köp. Vilka kit som finns står i HZ8.testkits (03c). Pris, val, lager,
   bilder och paketrader läses ur Nyehandel när kunden visar intresse, aldrig
   vid sidladdning. Köpet är samma paketanrop som på produktsidorna. Går
   kitet inte att köpa öppnas kategorins vanliga guide i stället. */
(function () {
  "use strict";
  var H = window.HZ8, esc = H.esc;
  var SV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">';
  var CHECK = SV + '<path d="M5 12.5l4.5 4.5L19 7.5"/></svg>', OUT = SV + '<path d="M7 17L17 7M8.5 7H17v8.5"/></svg>', CHEV = SV + '<path d="M6 9l6 6 6-6"/></svg>';
  var BAG = SV + '<path d="M5.2 8h13.6l1.2 12.5H4zM8.7 10.5V7a3.3 3.3 0 0 1 6.6 0v3.5"/></svg>';
  var NUM = { 2: "två", 3: "tre", 4: "fyra", 5: "fem" };

  function state(id) {
    return fetch("/frontend-api/product/state", { method: "POST", credentials: "same-origin", headers: H.apiHeaders(), body: JSON.stringify({ product_id: +id, variant_ids: [null] }) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (d) { if (!d.product) throw new Error("state"); return d.product; });
  }
  /* Paketets rader på dess egen sida: serie (bas-id) -> rad-id. Allt utom
     exakt en fri plats per serie är ett fel. */
  function rowsOf(kit) {
    return fetch(kit.route, { credentials: "same-origin", headers: { Accept: "text/html" } }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }).then(function (html) {
      var map = {}, rows = new DOMParser().parseFromString(html, "text/html").querySelectorAll("package-product-variants, package-product");
      var get = function (el, n) { return el.getAttribute(n) != null ? el.getAttribute(n) : el.getAttribute(":" + n); };
      Array.prototype.forEach.call(rows, function (el) {
        if (el.tagName.toLowerCase() === "package-product-variants" && get(el, "locked-variant") !== "true" && +(get(el, "quantity") || 1) === 1) map[+get(el, "product-id")] = +get(el, "pivot-id");
      });
      var pivots = kit.series.map(function (s) { return map[s.id]; });
      if (rows.length !== kit.series.length || pivots.some(function (x) { return !(x > 0); })) throw new Error("rows");
      return pivots;
    });
  }

  function make(kit) {
    var P = null, choice = kit.series.map(function () { return ""; }), data = null, at = 0, job = null, busy = false, msg = "", pivots = null;
    function reserved() { return H.packageStock.reserved(); }
    function image(product, v) {
      var list = product.images || [], img = v && list.filter(function (i) { return i.id === v.image_id; })[0];
      return img ? img.image_url || img.thumb_url || "" : "";
    }
    /* Alla aktiva val i en serie. Slutsålt visas men kan inte väljas. */
    function options(i) {
      var product = data.bases[i], res = reserved();
      return product.variants.filter(function (v) { return v.active !== false; }).map(function (v) {
        var full = (v.option_values || []).map(function (o) { return o.name; }).join(" · "), part = H.strainParts(full);
        var free = !v.track_inventory || v.always_orderable ? Infinity : (v.available_stock || 0) - (res[String(v.id)] || 0);
        return { id: String(v.id), name: part[0] || full, type: part[1], ok: H.variantOrderable(v) && free > 0, inCart: H.variantOrderable(v) && free <= 0, v: v, img: image(product, v) };
      });
    }
    function picked(i) { return options(i).filter(function (o) { return o.id === choice[i]; })[0] || null; }
    function load(force) {
      if (job) return job;
      if (data && !force && Date.now() - at < 3e4) return Promise.resolve(data);
      var late = new Promise(function (_, no) { window.setTimeout(function () { no(new Error("timeout")); }, 12000); });
      job = Promise.race([late, Promise.all([state(kit.id), pivots || rowsOf(kit)].concat(kit.series.map(function (s) { return state(s.id); })))]).then(function (r) {
        var pack = r[0], v = pack.variants && pack.variants[0];
        if (pack.is_package !== true || pack.active === false || !v || !H.variantOrderable(v) || !v.price || !v.price.formatted_price) throw new Error("kit");
        pivots = r[1]; data = { variant: v, price: v.price.formatted_price, bases: r.slice(2) }; at = Date.now();
        if (!kit.series.every(function (s, i) { return options(i).some(function (o) { return o.ok; }); })) { data = null; throw new Error("empty"); }
        return data;
      });
      var end = function () { job = null; };
      job.then(end, end);
      return job;
    }

    /* ---- Ytan ---- */
    var $ = function (s) { return P.body.querySelector(s); };
    function build() {
      var n = kit.series.length;
      P = H.panel({ name: "hz8-panel--kit", kicker: "Testkit <span>/</span> " + esc(kit.kicker), title: "Testa dig fram" });
      P.body.innerHTML = '<p class="hz8-panel__lead">Välj en strain från var och en av våra ' + (NUM[n] || n) + ' favoritserier.</p><div class="hz8-kit__art" aria-hidden="true"></div><div class="hz8-kit__rows">' + kit.series.map(function (s, i) {
        var id = "hz8-kit-" + kit.id + "-" + s.id;
        return '<div class="hz8-kit__row" data-i="' + i + '"><span class="hz8-kit__img"></span><div class="hz8-kit__txt"><label for="' + id + '">' + esc(s.name) + '</label><span class="hz8-kit__stock" id="' + id + '-s"></span></div>' +
          '<div class="hz8-kit__sel"><select id="' + id + '" aria-describedby="' + id + '-s" disabled><option value="">Hämtar val…</option></select>' + CHEV + "</div></div>";
      }).join("") + '</div><div class="hz8-kit__foot"><p class="hz8-kit__msg" role="alert"></p><div class="hz8-kit__sum"><p role="status"></p><strong></strong></div><button type="button" class="hz8-panel__go"></button>' +
        '<a class="hz8-kit__more" href="' + esc(H.link(kit.route)) + '"><span>Läs mer om kitet</span>' + OUT + "</a></div>";
      P.body.addEventListener("change", function (e) {
        var row = e.target.closest(".hz8-kit__row");
        if (row && !busy) { choice[+row.dataset.i] = e.target.value; msg = ""; draw(); }
      });
      $(".hz8-panel__go").addEventListener("click", buy);
    }
    function html(el, v) { if (el.__html !== v) { el.innerHTML = v; el.__html = v; } }
    function draw() {
      if (!P) return;
      var n = kit.series.length, rows = P.body.querySelectorAll(".hz8-kit__row"), ready = 0, set = 0, art = [];
      kit.series.forEach(function (s, i) {
        var row = rows[i], sel = row.querySelector("select");
        if (!data) return;
        var opts = options(i), on = opts.filter(function (o) { return o.id === choice[i]; })[0];
        if (choice[i] && !on) choice[i] = "";
        if (on) { set += 1; if (on.ok) ready += 1; }
        var line = function (o) { return '<option value="' + esc(o.id) + '"' + (o.ok || o === on ? "" : " disabled") + ">" + esc(o.name) + (o.ok ? "" : o.inCart ? " · I din varukorg" : " · Slutsåld") + "</option>"; };
        var sorted = opts.filter(function (o) { return o.ok; }).concat(opts.filter(function (o) { return !o.ok; }));
        var types = sorted.map(function (o) { return o.type; }).filter(function (t, k, all) { return /^(buds|blommor|hasch|hash)$/i.test(t) && all.indexOf(t) === k; });
        html(sel, '<option value="">Välj strain</option>' + (types.length ? types.map(function (t) { return '<optgroup label="' + esc(t) + '">' + sorted.filter(function (o) { return o.type === t; }).map(line).join("") + "</optgroup>"; }).join("") : sorted.map(line).join("")));
        if (sel.value !== choice[i]) sel.value = choice[i];
        sel.disabled = busy;
        row.classList.toggle("is-warn", !!on && !on.ok);
        var free = opts.filter(function (o) { return o.ok; }).length;
        var stock = row.querySelector(".hz8-kit__stock"), text = on ? (types.length ? on.type + " · " : "") + (on.ok ? "I lager" : on.inCart ? "Alla ligger i din varukorg" : "Slutsåld") : free + " val i lager";
        if (stock.textContent !== text) stock.textContent = text;
        stock.classList.toggle("is-out", !!on && !on.ok);
        /* Utan val visas seriens första köpbara val, aldrig en tom ruta. */
        var src = (on && on.img) || (sorted.filter(function (o) { return o.img; })[0] || {}).img || "";
        html(row.querySelector(".hz8-kit__img"), src ? '<img alt="" width="64" height="72" decoding="async" src="' + esc(src) + '">' : "");
        if (src) art.push('<img alt="" decoding="async" src="' + esc(src) + '">');
      });
      if (data) html($(".hz8-kit__art"), art.join(""));
      $(".hz8-kit__art").setAttribute("data-n", String(n));
      var all = set === n && ready === n;
      html($(".hz8-kit__sum p"), (all ? CHECK : "") + set + " av " + n + " valda");
      if (data) html($(".hz8-kit__sum strong"), esc(data.price));
      if ($(".hz8-kit__msg").textContent !== msg) $(".hz8-kit__msg").textContent = msg;
      var go = $(".hz8-panel__go");
      html(go, busy ? "<span>Lägger till…</span>" : set < n ? "<span>Välj " + (n - set) + " till</span>" : all ? BAG + "<span>Lägg kitet i varukorgen</span>" : "<span>Byt slutsåld strain</span>");
      go.setAttribute("aria-disabled", String(!all || busy)); go.setAttribute("aria-busy", String(busy));
    }
    function buy() {
      if (busy || !data) return;
      var stop = -1;
      kit.series.some(function (s, i) { var o = picked(i); if (!o || !o.ok) { stop = i; return true; } return false; });
      if (stop >= 0) { P.body.querySelectorAll("select")[stop].focus(); return; }
      busy = true; msg = ""; draw();
      var ids = choice.slice(), step = { variantId: data.variant.id, pivots: pivots };
      /* Färskt lager och färsk korg direkt före köpet. Vid brist skickas inget. */
      Promise.all(kit.series.map(function (s, i) { return H.packageStock.check(s.id, [ids[i]], 1).then(function (c) { data.bases[i] = Object.assign({}, data.bases[i], { variants: c.variants }); return c.problems; }); })).then(function (list) {
        var bad = [].concat.apply([], list);
        if (bad.length) { var e = new Error("stock"); e.kitMsg = H.packageStock.message(bad, function (n) { return H.strainParts(n)[0]; }) + " Varukorgen är oförändrad."; throw e; }
        return H.postPackage(step, ids, "kit");
      }).then(function () {
        busy = false; choice = choice.map(function () { return ""; }); at = 0; draw();
        P.close();
      }, function (e) {
        busy = false;
        msg = e.kitMsg || (e.capped ? "Lagret räcker inte till kitet. Varukorgen är oförändrad." : e.status === 406 ? "Butiken kunde inte godkänna kitet. Kontrollera valen och försök igen." : "Det gick inte att lägga kitet i varukorgen. Försök igen.");
        draw();
        if (!e.kitMsg) load(true).then(draw, function () {});
      });
    }
    return {
      warm: function () { load().catch(function () {}); },
      /* fallback = kategorins vanliga guide. */
      open: function (button, fallback) {
        if (!P) build();
        msg = busy ? msg : ""; draw();
        var wait = window.setTimeout(function () { P.open(button); }, data ? 0 : 250);
        load().then(function () { draw(); window.clearTimeout(wait); P.open(button); }, function () {
          window.clearTimeout(wait);
          if (data) { P.open(button); return; }
          P.close(); fallback();
        });
      }
    };
  }

  /* Kitet för en kategori, eller null när det inte är släppt. */
  var made = {};
  H.testkit = function (path) {
    var kit = (H.testkits || []).filter(function (k) { return k.live === true && k.paths.indexOf(path) >= 0; })[0];
    if (!kit || !H.packageStock || !H.postPackage) return null;
    var api = made[kit.id] = made[kit.id] || make(kit), n = kit.series.length;
    return { title: "Svårt att välja serie?", button: "Bygg ditt testkit", steps: n + " favoritserier · " + n + " × " + kit.size, open: api.open, warm: api.warm };
  };
})();
