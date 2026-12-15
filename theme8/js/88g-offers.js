/* Kampanjer. En katalogläsning försörjer rea, paket och ordinarie urval.
   Nedräkning kräver ett matchat, nedsatt kort och en absolut sluttid
   på ett time-element med data-hz8-offer="/sv/products/…". */
(function () {
  "use strict";
  var H = window.HZ8, esc = H.esc, table = H.packageTable;
  var allPath = "/sv/categories/alla-produkter";
  var arrow = '<span aria-hidden="true"> →</span>';
  function kr(n) {
    return n.toLocaleString("sv-SE", { maximumFractionDigits: 2, minimumFractionDigits: n % 1 ? 2 : 0 }) + " kr";
  }
  function amount(s) {
    var m = /^(\d+(?:,\d{1,2})?)kr$/i.exec(String(s || "").replace(/\s/g, ""));
    return m ? Number(m[1].replace(",", ".")) : 0;
  }
  function local(href) {
    try {
      var u = new URL(href, location.origin);
      return u.origin === location.origin && /^\/sv\/products\/[^/]+\/?$/.test(u.pathname) ? u.pathname.replace(/\/$/, "") : "";
    } catch (e) { return ""; }
  }
  function read(c) {
    var d = H.cardContent(c.html), a = d.querySelector("a[href*='/products/']"), img = d.querySelector("img");
    function txt(sel) { return ((d.querySelector(sel) || {}).textContent || "").trim(); }
    var path = a && local(a.getAttribute("href"));
    if (!path || !txt(".name") || !img) return null;
    return { path: path, name: txt(".name"), brand: txt(".brand"), price: txt(".price ins") || txt(".price"),
      img: img.getAttribute("src") || img.getAttribute("data-src"), sale: c.sale, was: txt("del.comparison") || txt("del"),
      kit: /(?:startpaket|\bkit\b|bundle|vape[ -]?kit)/i.test(txt(".name") + " " + path) };
  }
  function photo(item) {
    var images = item.selection || [item.img];
    return '<span class="hz8-of-photo' + (images.length > 1 ? ' hz8-of-trio' : '') + '">' + images.map(function (url) {
      return '<img loading="lazy" decoding="async" alt="" width="400" height="400" src="' + esc(url) + '">';
    }).join("") + '</span>';
  }
  function title(item) {
    return '<span class="hz8-of-brand">' + esc(item.brand) + '</span><strong>' + esc(item.name) + '</strong>';
  }
  function link(item, text) {
    return '<a class="hz8-of-action" href="' + esc(H.link(item.path)) + '">' + text + arrow + '</a>';
  }
  /* Läs pris och lager först när kunden faktiskt vill jämföra nivåerna.
     Ingen egen korg eller prislista. Enbart verifierade blandbara paket. */
  function state(id) {
    var ctl = new AbortController(), timer = setTimeout(function () { ctl.abort(); }, 9000);
    return fetch("/frontend-api/product/state", { method: "POST", credentials: "same-origin", signal: ctl.signal,
      headers: H.apiHeaders(), body: JSON.stringify({ product_id: +id, variant_ids: [null] }) })
      .then(function (res) { if (!res.ok) throw Error(); return res.json(); })
      .then(function (v) { return v.product && +v.product.id === +id ? v.product : null; })
      .finally(function () { clearTimeout(timer); });
  }
  function compare(details) {
    var id = details.dataset.compare;
    if (!details.open || details.dataset.loading || !table[id]) return;
    var out = details.querySelector("[role=status]");
    details.dataset.loading = "1";
    out.textContent = "Hämtar priser …";
    var packs = table[id].packs.filter(function (p) { return p.verified && p.display === "upsell"; });
    Promise.all([state(id)].concat(packs.map(function (p) { return state(p.packageId); }))).then(function (products) {
      var base = products.shift(), options = ((base && base.variants) || []).filter(H.variantOrderable);
      var units = options.map(function (v) { return amount(v.price && v.price.formatted_price); });
      var available = options.reduce(function (sum, v) {
        return sum + (!v.track_inventory || v.always_orderable ? Infinity : Math.max(0, +v.available_stock || 0));
      }, 0);
      var min = Math.min.apply(null, units);
      if (!min || !options.length) { out.textContent = "Se aktuellt utbud på produktsidan."; return; }
      var rows = products.map(function (p, i) {
        var qty = packs[i].qty, v = p && p.is_package && p.variants && p.variants[0];
        var price = v && v.price && amount(v.price.formatted_price);
        if (!price || !H.variantOrderable(v) || available < qty || price >= min * qty) return "";
        return '<span><b>' + qty + '-pack</b> ' + kr(price) + ' <small>' + kr(price / qty) + '/st</small></span>';
      }).join("");
      out.innerHTML = rows ? '<span><b>1 st</b> ' + (Math.max.apply(null, units) !== min ? "från " : "") + kr(min) + '</span>' + rows : "Inget paketpris tillgängligt just nu.";
    }).catch(function () { out.textContent = "Kunde inte hämta priserna. Öppna produkten för att se aktuellt pris."; })
      .finally(function () { delete details.dataset.loading; });
  }
  function priceToggle(item) {
    return '<details class="hz8-of-prices" data-compare="' + item.id + '"><summary>Jämför priser<span class="hz8-visually-hidden"> för ' +
      esc(item.name) + '</span></summary><div role="status"></div></details>';
  }
  function packCard(item) {
    return '<article><a href="' + esc(H.link(item.path)) + '">' + photo(item) + title(item) + '</a>' + priceToggle(item) + '</article>';
  }
  function feature(item) {
    return '<article class="hz8-of-feature"><a tabindex="-1" aria-hidden="true" href="' + esc(H.link(item.path)) + '">' + photo(item) +
      '</a><div>' + title(item) + (item.kit ?
      '<p><b>' + esc(item.price) + '</b> <del>' + esc(item.was) + '</del></p>' + link(item, "Se paketet") :
      '<p>Välj bland de varianter som finns i lager och jämför priset per styck.</p>' +
      link(item, "Välj varianter") + priceToggle(item)) + '</div></article>';
  }
  function deal(item) {
    return '<article><a href="' + esc(H.link(item.path)) + '">' + photo(item) + title(item) +
      '<span class="hz8-of-cost">' + esc(item.price) + ' <del>' + esc(item.was) + '</del></span></a></article>';
  }
  function deadlines(page) {
    var times = Object.create(null);
    page.querySelectorAll("time[data-hz8-offer][datetime]").forEach(function (el) {
      var end = el.dateTime, key = local(el.dataset.hz8Offer);
      if (key && /T.*(?:Z|[+-]\d\d:\d\d)$/i.test(end) && Number.isFinite(Date.parse(end))) times[key] = Date.parse(end);
    });
    return times;
  }
  function clock(el, end, expire) {
    var timer;
    function tick() {
      clearTimeout(timer);
      if (!el.isConnected) return;
      var s = Math.ceil((end - Date.now()) / 1000);
      if (s <= 0) { document.removeEventListener("visibilitychange", tick); expire(); return; }
      var d = Math.floor(s / 86400);
      el.textContent = (d ? d + " d " : "") + [Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60]
        .map(function (v) { return ("0" + v).slice(-2); }).join(":");
      if (!document.hidden) timer = setTimeout(tick, 1000);
    }
    document.addEventListener("visibilitychange", tick); tick();
  }

  H.mountOffers = function (page) {
    if (!/^\/sv\/page\/kampanjer\/?$/.test(location.pathname)) return false;
    if (page.querySelector(".hz8-of")) return true;
    var old = page.querySelector(".template-components__html-editor");
    var heading = old && old.querySelector(".nh-bs-hero h1");
    var source = old && old.querySelector('[data-nh-filter="discounted"]');
    if (!heading || !source || source.getAttribute("data-nh-source") !== allPath) return false;
    var times = deadlines(old), root = document.createElement("div");
    root.className = "hz8-of";
    root.innerHTML = '<div class="hz8-of-head"><h1>' + esc(heading.textContent.trim()) +
      '</h1><p>Paket och mängdrabatter</p></div><nav aria-label="På kampanjsidan" hidden></nav>' +
      '<div class="hz8-of-stock" aria-busy="true"><p role="status">Hämtar erbjudanden …</p></div>' +
      '<aside id="nyhetsbrev" class="hz8-of-mail" hidden><div><h2>Få nästa kampanj i mejlen</h2></div></aside>' +
      '<p class="hz8-of-links"><a href="' + esc(H.link(allPath)) + '">Visa alla produkter' + arrow +
      '</a><a href="' + esc(H.link("/sv/page/vara-bastsaljare")) + '">Visa alla bästsäljare' + arrow + '</a></p>';
    var mail = root.querySelector("aside"), nav = root.querySelector("nav"), stock = root.querySelector(".hz8-of-stock");
    mail.hidden = !H.mountOffersNewsletter(mail.firstChild);
    /* Originalblocket och dess länkar ligger kvar på plats som reserv.
       Bara just denna sida ersätts när den förväntade mallen finns. */
    old.before(root); old.hidden = true; old.classList.add("hz8-of-original");
    document.documentElement.classList.add("hz8-offers");
    function index() {
      var blocks = Array.from(root.querySelectorAll("[data-jump]:not([hidden])"));
      nav.innerHTML = blocks.map(function (el) { return '<a href="#' + el.id + '">' + esc(el.dataset.jump) + '</a>'; }).join("");
      nav.hidden = blocks.length < 2;
    }
    if (!mail.hidden) mail.dataset.jump = "Nyhetsbrev";
    function section(id, label, content, navLabel) {
      var box = document.createElement("section"); box.id = id;
      if (navLabel) box.dataset.jump = navLabel;
      box.innerHTML = '<h2>' + esc(label) + '</h2>' + content;
      stock.appendChild(box); return box;
    }
    function grid(rows, make) { return '<div class="hz8-of-grid">' + rows.map(make).join("") + '</div>'; }
    var items = [], seen = new Set(), partial = false;
    function scan(n) {
      return H.fetchPage(allPath + "?page=" + n, H.categoryPageCards).then(function (cards) {
        var before = items.length;
        cards.forEach(function (c) {
          if (c.retired) return;
          var x = read(c); if (!x || seen.has(x.path)) return;
          seen.add(x.path); items.push(x);
        });
        if (cards.length >= 25 && n < 12 && (items.length > before || !cards.some(function (c) { return !c.retired; }))) return scan(n + 1);
      });
    }
    function display() {
      var sales = [], kits = [], volume = [], highlights = [];
      var bases = Object.keys(table).filter(function (id) {
        return table[id].packs.some(function (p) { return p.verified && p.display === "upsell"; });
      });
      items.forEach(function (x) {
        x.id = bases.find(function (id) { return table[id].home === x.path; });
        if (x.unavailable) return;
        if (x.sale && amount(x.price) && amount(x.was) > amount(x.price)) {
          x.end = times[x.path];
          if (x.end) { if (x.end > Date.now()) sales.push(x); }
          else (x.kit ? kits : sales).push(x);
        } else if (x.id) volume.push(x);
        else if (!x.id && !x.kit && x.brand && x.price && !/\bpack\b/i.test(x.name)) highlights.push(x);
      });
      stock.innerHTML = "";
      var timed = new Map();
      sales.filter(function (x) { return x.end; }).sort(function (a,b) { return a.end - b.end; }).forEach(function (x) {
        if (!timed.has(x.end)) timed.set(x.end, []);
        timed.get(x.end).push(x);
      });
      function updateTitle() {
        root.querySelector(".hz8-of-head p").textContent = stock.querySelector(".hz8-of-time") ? "Tidsbegränsade erbjudanden" :
          (volume.length || kits.length ? "Paket och mängdrabatter" : "Erbjudanden och utvalda produkter");
      }
      timed.forEach(function (group, end) {
        var box = section("kampanj-" + end, "Tidsbegränsat", '<p class="hz8-of-time">Slutar <time datetime="' + new Date(end).toISOString() + '">' +
          new Date(end).toLocaleString("sv-SE", { timeZone: "Europe/Stockholm", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) +
          '</time><b aria-hidden="true"></b></p>' + grid(group, deal), "Erbjudanden");
        clock(box.querySelector("b"), end, function () { box.remove(); updateTitle(); index(); });
      });
      var plain = sales.filter(function (x) { return !x.end; });
      if (plain.length) section("rea", "Sänkta priser", grid(plain, deal), "Rea");
      /* Om färdiga kit saknas lyfter vi en köpbar paketfamilj i stället.
         Den räknas inte en gång till bland övriga mängdpriser. */
      var picked = volume.find(function (x) { return x.id === "261"; });
      if (!kits.length && picked && volume.length > 1) {
        volume.splice(volume.indexOf(picked), 1); kits.push(picked);
      }
      if (kits.length) section("paket", kits[0].kit ? "Paket" : "Blanda ditt paket", kits.map(feature).join(""), "Paket");
      if (picked && volume.includes(picked)) delete picked.selection;
      if (volume.length) section("mangdrabatt", "Mängdrabatt", grid(volume, packCard), "Mängdrabatt");
      if (highlights.length) section("favoriter", "Upptäck mer", grid(highlights.slice(0, 4), function (x) {
        return '<article><a href="' + esc(H.link(x.path)) + '">' + photo(x) + title(x) + '<span class="hz8-of-cost">' + esc(x.price) + '</span></a></article>';
      }), "Fler produkter");
      if (!stock.children.length || partial) stock.insertAdjacentHTML("beforeend", '<p role="status">Vi kunde inte hämta hela utbudet. <a href="' + esc(H.link(allPath)) + '">Visa alla produkter</a></p>');
      stock.removeAttribute("aria-busy"); index(); updateTitle();
      stock.querySelectorAll("details").forEach(function (el) { el.addEventListener("toggle", function () { compare(el); }); });
    }
    /* Prisjämförelsen kontrollerar lagret på nytt när den öppnas.
       Visa inte slutsålda baser eller ett kit som bara går att bevaka. */
    function available(x) {
      var base = Object.keys(table).find(function (id) { return table[id].home === x.path; });
      if (base) return state(base).then(function (p) {
        var count = ((p && p.variants) || []).filter(H.variantOrderable).reduce(function (n, v) {
          return n + (!v.track_inventory || v.always_orderable ? Infinity : +v.available_stock || 0);
        }, 0);
        x.unavailable = count < 3 || (!p || p.is_package);
        if (base === "261" && !x.unavailable) {
          var images = (p.images || []).filter(function (img) {
            return p.variants.some(function (v) { return v.image_id === img.id && H.variantOrderable(v); });
          }).map(function (img) { return img.thumb_url || img.image_url; }).filter(Boolean);
          if (images.length >= 2) x.selection = [images[0], images[1], images[2] || images[0]];
        }
      });
      if (x.sale) return H.productState(x.path).then(function (s) {
        x.unavailable = !s.inStock && !s.variantList.some(function (v) { return v.orderable; });
      });
      return Promise.resolve();
    }
    function checkItems() {
      var queue = items.slice();
      function checkNext() {
        var x = queue.shift(); if (!x) return;
        return available(x).catch(function () { x.unavailable = true; partial = true; }).then(checkNext);
      }
      return Promise.all([checkNext(), checkNext(), checkNext()]);
    }
    scan(1).catch(function () { partial = true; }).then(checkItems).then(display);
    return true;
  };
})();
