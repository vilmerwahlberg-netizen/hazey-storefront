/* Produktspecifika genvägar. En länk byter alltid till Nyehandels riktiga
   produkt eller kategori. Skapa aldrig ett fiktivt köpval i köpstationen. */
(function () {
  "use strict";
  var H = window.HZ8;
  function primaryPath(href) {
    var url = new URL(href, location.origin);
    if (url.origin !== location.origin) return "";
    return (url.pathname.match(/^\/sv\/products\/[^/]+/) || [])[0] || "";
  }
  function card(row) {
    var el = H.cardContent(row.html), link = el.querySelector('a[href*="/products/"]'), img = el.querySelector("img");
    return { path: link && primaryPath(link.getAttribute("href")), name: (el.querySelector(".name") || {}).textContent || "",
      image: img && (img.getAttribute("src") || img.getAttribute("data-src")), brand: (el.querySelector(".brand") || {}).textContent || "" };
  }
  var TICK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  var LOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="5.5" y="10.5" width="13" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/></svg>';
  /* Går någon aktiv variant att köpa? Produktens id läses ur dess sida,
     lagret alltid färskt. Samtidiga frågor delar svar i en halv minut; fel
     sparas aldrig. Okänt är ett fel, inte slutsålt. */
  var PRODUCT_ID = { key: "pid1", run: function (doc) {
    var m = Array.prototype.map.call(doc.querySelectorAll("script:not([src])"), function (s) { return s.textContent; }).join("\n").match(/visitor\.viewProduct\('(\d+)'/);
    if (!m) throw new Error("no product id");
    return +m[1];
  } };
  var asked = {};
  function buyable(path) {
    var a = asked[path];
    if (a && Date.now() - a.at < 3e4) return a.job;
    var stop = window.AbortController ? new AbortController() : null, timer = 0;
    var job = Promise.race([
      H.fetchPage(path, PRODUCT_ID).then(function (id) {
        return fetch("/frontend-api/product/state", { method: "POST", credentials: "same-origin", headers: H.apiHeaders(), body: JSON.stringify({ product_id: id, variant_ids: [null] }), signal: stop && stop.signal });
      }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (d) {
        var p = d && d.product, list = p && p.variants;
        if (!list || !list.length) throw new Error("no variants");
        return p.active !== false && list.some(H.variantOrderable);
      }),
      new Promise(function (_, no) { timer = window.setTimeout(function () { if (stop) stop.abort(); no(new Error("timeout")); }, 9000); })
    ]);
    asked[path] = { at: Date.now(), job: job };
    var done = function () { window.clearTimeout(timer); };
    job.then(done, function () { done(); delete asked[path]; });
    return job;
  }
  /* Endast för två listade Faraoh THCbA-carts med samma produktnamn
     bortsett från volymen. THCA-B och 2 ml-vapen är separata produkter.
     En tvetydig import ger aldrig ett automatiskt storleksbyte. */
  function size(st, name, here) {
    if (!/\bthcba\b/i.test(name + " " + here) || !/\bcarts?\b/i.test(name + " " + here)) return;
    if (/\bvape\b/i.test(here) || document.querySelectorAll(".product-detail__information .variants select").length > 1) return;
    H.fetchPage("/sv/categories/alla-cartridges", H.categoryCards).then(function (rows) {
      var bySize = {}, family = "", matched = rows.map(card).filter(function (x) {
        var desc = [x.name, x.brand, x.path].join(" ");
        return x.path && /\bfaraoh\b/i.test(desc) && /\bthcba\b/i.test(desc) && /\bcarts?\b/i.test(desc) &&
          !/\b(vape|kit|pack|startpaket)\b/i.test(desc) && /\b[12]\s*ml\b/i.test(x.name);
      });
      if (matched.length !== 2 || !matched.some(function (x) { return x.path === here; })) return;
      matched.forEach(function (x) {
        var key = x.name.toLowerCase().replace(/\b([12])\s*ml\b/, "").replace(/[\s–-]/g, "");
        if (!family) family = key;
        if (key === family) bySize[x.name.match(/\b([12])\s*ml\b/i)[1]] = x.path;
      });
      if (!bySize[1] || !bySize[2] || bySize[1] === bySize[2] || !st.isConnected) return;
      var row = document.createElement("div");
      row.className = "hz8-pp-volume";
      row.setAttribute("role", "group"); row.setAttribute("aria-label", "Volym");
      var other = bySize[1] === here ? 2 : 1;
      function draw(state) {
        row.innerHTML = '<strong>Volym</strong>' + [1, 2].map(function (n) {
          var text = n + " ml";
          if (n !== other) return '<span class="hz8-vol" aria-current="true">' + text + TICK + "</span>";
          if (state === "ja") return '<a class="hz8-vol" href="' + H.esc(H.link(bySize[n])) + '">' + text + "</a>";
          if (state === "nej") return '<span class="hz8-vol is-locked">' + LOCK + text + " · Slutsåld</span>";
          if (state === "fel") return '<span class="hz8-vol is-unknown">' + text + '<button type="button" aria-label="Kunde inte läsa lagret för ' + text + '. Försök igen">Försök igen</button></span>';
          return '<span class="hz8-vol is-unknown" aria-busy="true">' + text + '<span class="hz8-visually-hidden">, läser lagret</span></span>';
        }).join("");
      }
      function check() {
        draw("");
        buyable(bySize[other]).then(function (yes) { draw(yes ? "ja" : "nej"); }, function () { draw("fel"); });
      }
      row.addEventListener("click", function (e) { if (e.target.closest("button")) check(); });
      check();
      st.querySelector(".hz8-pp__status").after(row);
    }).catch(function () {});
  }

  // Endast en separat, köpbar enkelprodukt utan variantval kan snabbköpas.
  function offerBuds(st, rows, path, linkLabel) {
    var candidates = rows.map(card).filter(function (x) {
      return x.image && x.path && H.isCbdBud(x.name, x.path, x.brand);
    });
    function active() {
      return st.isConnected && !st.querySelector(".hz8-pdp-compat") &&
        !(st.nextElementSibling && st.nextElementSibling.matches(".hz8-pair"));
    }
    var attempts = 0;
    function next() {
      if (!active() || !candidates.length || attempts++ >= 3) return;
      var item = candidates.shift();
      return H.productState(item.path).then(function (s) {
        if (!active()) return;
        if (!s || s.isPackage || !s.variantId || s.variants !== 1 || !s.buyable || !s.unitPrice || !s.name ||
            !H.isCbdBud(s.name, item.path, item.brand)) return next();
        var box = document.createElement("aside");
        box.className = "hz8-pair hz8-pair-bud"; box.setAttribute("aria-label", "Separat tillval");
        var name = H.esc(s.name), url = H.esc(H.link(item.path));
        var parts = s.name.split(/\s+[–-]\s+/);
        var main = parts.length === 3 ? parts[1] : s.name;
        var description = [item.brand.trim(), "CBD-buds", parts.length === 3 ? parts[2] : ""].filter(Boolean).join(" · ");
        box.innerHTML = '<div class="hz8-pair-top"><span>Vi rekommenderar</span><a href="' + H.esc(H.link(path)) + '">' + H.esc(linkLabel || 'Alla CBD-buds') + ' ↗</a></div>' +
          '<a class="hz8-pair-item" href="' + url + '"><img width="58" height="58" loading="lazy" decoding="async" alt="" src="' + H.esc(item.image) + '">' +
          '<span><strong>' + H.esc(main) + '</strong><small>' + H.esc(description) + '</small><b>' + H.esc(s.unitPrice) + '</b></span></a>' +
          '<button type="button" aria-label="Lägg till en förpackning ' + name + '">+ Lägg till</button>' +
          '<p role="status" aria-live="polite"></p>';
        var add = box.querySelector("button"), note = box.querySelector("[role=status]");
        add.addEventListener("click", function () {
          if (add.disabled) return;
          add.disabled = true;
          add.setAttribute("aria-busy","true"); add.textContent = "Lägger till…"; note.textContent = "";
          Promise.resolve().then(function () { return H.addVariant(s.variantId, 1); }).then(function () {
            add.textContent = "Tillagd ✓";
            note.textContent = "En förpackning har lagts till i varukorgen.";
            window.setTimeout(function () { add.disabled = false; add.textContent = "+ Lägg till"; }, 2200);
          }, function (e) {
            var empty = e && (e.status === 406 || /406/.test(e.message || ""));
            add.textContent = empty ? "Ej tillgänglig" : "Försök igen";
            add.disabled = !!empty;
            note.textContent = empty ? "Antalet som går att beställa har ändrats." : "Varan kunde inte läggas till.";
          }).then(function () { add.removeAttribute("aria-busy"); });
        });
        st.after(box);
      }, next);
    }
    return next();
  }

  H.pdpPairing = function (st, id, name, content) {
    var here = primaryPath(location.href), f = H.pdpFaq && H.pdpFaq.family(id);
    size(st, name, here);
    var cart = f && f.fmt === "cart";
    if (!cart && !(content && content.budPairing)) return;
    var path = cart ? "/sv/categories/pennor" : "/sv/categories/cbd-buds-1";
    var title = "510-batterier från CCELL";
    var sub = "Passar våra 1 ml-carts";
    var link = document.createElement("a");
    link.className = "hz8-pair"; link.href = H.link(path);
    link.innerHTML = '<span><small>' + sub + '</small><strong>' + title + '</strong></span><span aria-hidden="true">→</span>';
    /* Den inbyggda batteriraden har företräde. Först när raden är i
       närheten av skärmen behövs kategoriläsningen. */
    function show() {
      H.fetchPage(path, H.categoryCards).then(function (rows) {
        // Efter en import kan CBD-kategorin vara tom trots att varorna finns i
        // Alla buds. Återanvänd samma lista som sidans produktkarusell och låt
        // offerBuds verifiera kategori, variant, lager och pris som vanligt.
        if (!cart && !rows.length) {
          var allBuds = "/sv/categories/blommor-buds";
          return H.fetchPage(allBuds, H.categoryCards).then(function (all) {
            return offerBuds(st, all, allBuds, "Alla buds");
          });
        }
        if (!cart) return offerBuds(st, rows, path);
        var item = rows.map(card).find(function (x) {
          return x.image && x.path && /\bccell\b/i.test(x.brand + " " + x.name) && /\b510\b/.test(x.name);
        });
        if (!item || !st.isConnected || st.querySelector(".hz8-pair,.hz8-pdp-compat")) return;
        link.insertAdjacentHTML("afterbegin", '<img width="56" height="56" decoding="async" loading="lazy" alt="" src="' + H.esc(item.image) + '">');
        st.after(link);
      }).catch(function () {});
    }
    if (!window.IntersectionObserver) return show();
    var observer = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) { observer.disconnect(); show(); }
    }, { rootMargin: "160px" });
    observer.observe(st);
  };

  /* En katalogserie består av egna PDP:er. Kräver rätt familj, märke,
     format och en entydig träff för aktuell sida i butikens egen lista.
     Pris är jämförbar metadata. Ett produktkort är inget lagerbesked. */
  var SERIES = {
    "cookies-buds": /^CBD\s*30\s*%\s*[-–]\s*(.+?)\s*[-–]\s*3[.,]5\s*g$/i,
    "cookies-dual": /^CBD\s*\d+\s*%\s*[-–]\s*(.+?)\s*[-–]\s*1\s*\+\s*1\s*ml$/i
  };
  H.seriesPages = function (id, cards) {
    var family = H.pdpFaq && H.pdpFaq.family(id), rule = family && SERIES[family.key];
    if (!rule) return [];
    var here = primaryPath(location.href), pages = [], seen = new Set();
    cards.forEach(function (row) {
      var c = card(row), m = c.name.replace(/&amp;/g, "&").trim().match(rule);
      if (!m || !c.path || !c.image || !/^cookies$/i.test(c.brand.trim()) || seen.has(c.path)) return;
      seen.add(c.path);
      var d = H.cardContent(row.html), amount = d.querySelector(".price ins") || d.querySelector(".price");
      pages.push({ id: c.path, path: c.path, href: H.link(c.path), img: c.image, name: m[1].replace(/&amp;/g, "&"),
        current: c.path === here, meta: amount ? amount.textContent.trim() : "", ok: null });
    });
    return pages.length > 1 && seen.has(here) ? pages : [];
  };
})();
