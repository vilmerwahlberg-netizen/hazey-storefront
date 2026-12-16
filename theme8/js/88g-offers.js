/* Kampanjer. En katalogläsning försörjer rea och mängdpriser.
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
    var m = /^(?:från)?(\d+(?:[,.]\d{1,2})?)kr$/i.exec(String(s || "").replace(/\s/g, ""));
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
    var was = txt(".price del") || txt(".price .comparison") || txt("del.comparison");
    var price = txt(".price ins") || txt(".price .current") || txt(".price").replace(was, "").trim();
    return { path: path, name: txt(".name"), brand: txt(".brand"), price: price, was: was,
      img: img.getAttribute("src") || img.getAttribute("data-src"),
      sale: amount(price) > 0 && amount(was) > amount(price) };
  }

  /* Det framträdande priset avser alltid hela paketet. Prisjämförelsen
     räknar per styck och använder exakt samma kontrollerade nivåer. */
  function productCard(item, qty) {
    var tier = qty && item.tiers[qty];
    var price = tier
      ? '<span class="hz8-of-cost">' + kr(tier) + '</span><span class="hz8-of-total">' + kr(tier / qty) + '/st i ' + qty + '-pack</span>'
      : '<span class="hz8-of-cost">' + esc(item.price) + ' <del>' + esc(item.was) + '</del></span>';
    return '<article><a href="' + esc(H.link(item.path + (tier ? "?hz8-pack=" + qty : ""))) + '">' +
      '<span class="hz8-of-photo product-card__image"><img loading="lazy" decoding="async" alt="" width="400" height="400" src="' + esc(item.img) + '"></span>' +
      '<strong>' + esc(item.name) + '</strong>' + price +
      '<span class="hz8-of-action">' + (tier ? "Välj " + qty + "-pack" : "Visa produkt") + arrow + '</span></a></article>';
  }

  function tableView(rows,sizes) {
    return '<div class="hz8-of-compare"><table><caption class="hz8-visually-hidden">Pris per styck i kronor</caption>' +
      '<thead><tr><th scope="col">Produkt</th><th scope="col">1 st</th>' +
      sizes.map(function (n) { return '<th scope="col">' + n + '-pack</th>'; }).join("") + '</tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr><th scope="row"><a href="' + esc(H.link(r.path)) + '"><img width="44" height="48" alt="" loading="lazy" src="' + esc(r.img) + '">' +
          '<span>' + esc(r.name) + '</span></a></th><td>' + (r.from ? "Från " : "") + kr(r.unit) + '</td>' +
          sizes.map(function (n) {
            var cost = r.tiers[n];
            return cost ? '<td><a href="' + esc(H.link(r.path + "?hz8-pack=" + n)) + '" aria-label="' + esc(r.name + ", " + n + "-pack, " + kr(cost/n) + " per styck") + '">' + kr(cost/n) + '</a></td>' : '<td><span aria-hidden="true">–</span><span class="hz8-visually-hidden">Ej tillgängligt</span></td>';
          }).join("") + '</tr>';
      }).join("") + '</tbody></table></div>';
  }

  function packageGrid(box,rows) {
    var sizes = Array.from(new Set(rows.flatMap(function (r) { return Object.keys(r.tiers).map(Number); }))).sort(function (a,b) { return a-b; });
    var types = Array.from(new Set(rows.map(function (r) { return r.group; })));
    var show = sizes[0], expanded = false;
    var heading = box.querySelector("h2");
    var tools = document.createElement("div");
    tools.className = "hz8-of-tools";
    tools.innerHTML = '<div role="group" aria-label="Paketstorlek och prisjämförelse">' +
      sizes.map(function (n) { return '<button type="button" value="' + n + '">' + n + '-pack</button>'; }).join("") +
      '<button type="button" value="compare">Jämför</button></div>' +
      '<label class="hz8-of-filter"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="1.7" width="21" height="21"><path d="M3 4h18l-7 9v8l-4-2v-6z"/></svg>' +
      '<select aria-label="Filtrera paket efter format"><option value="">Alla format</option>' +
      types.map(function (k) { return '<option>' + esc(k) + '</option>'; }).join("") + '</select></label>';
    tools.prepend(heading);
    var picker = tools.querySelector("select");
    picker.parentNode.hidden = types.length < 2;
    var cards = document.createElement("div"), more = document.createElement("button"), note = document.createElement("p");
    more.type = "button"; more.className = "hz8-of-expand";
    cards.id = "hz8-of-results"; more.setAttribute("aria-controls",cards.id);
    note.className = "hz8-of-note"; note.setAttribute("role","status");
    box.append(tools,note,cards,more);
    function paint() {
      var tableMode = show === "compare";
      var filtered = rows.filter(function (r) { return !picker.value || r.group === picker.value; });
      var selected = filtered.filter(function (r) { return tableMode || r.tiers[show]; });
      tools.querySelectorAll("button").forEach(function (b) {
        b.setAttribute("aria-pressed",String(b.value === String(show)));
      });
      heading.textContent = tableMode ? "Jämför priser" : "Mängdrabatt";
      note.classList.toggle("hz8-visually-hidden",!!selected.length && !tableMode && !picker.value);
      note.textContent = tableMode ? "Pris per styck" : selected.length ? H.countLabel(selected.length) + " med " + show + "-pack" :
        "Inga " + show + "-pack i det här formatet. Prova en annan storlek eller välj Alla format.";
      if (picker.value) note.textContent = picker.value + " · " + note.textContent;
      if (tableMode) cards.innerHTML = tableView(selected,sizes);
      else {
        var list = selected.slice(0,expanded ? selected.length : 4);
        cards.innerHTML = '<div class="hz8-of-grid">' + list.map(function (x) { return productCard(x,show); }).join("") + '</div>';
      }
      more.hidden = tableMode || selected.length <= 4;
      more.textContent = expanded ? "Visa färre ↑" : "Visa alla " + H.countLabel(selected.length) + " ↓";
      more.setAttribute("aria-expanded",String(expanded));
    }
    tools.querySelectorAll("button").forEach(function (b) {
      b.addEventListener("click",function () { show = b.value === "compare" ? b.value : Number(b.value); paint(); });
    });
    picker.onchange = function () { expanded=false; paint(); };
    more.onclick = function () {
      expanded=!expanded; paint();
      if (expanded) cards.querySelectorAll("a")[4].focus({preventScroll:true});
      else tools.querySelector("button[aria-pressed=true]").focus();
    };
    paint();
  }

  function state(id) {
    var ctl = new AbortController(), timer = setTimeout(function () { ctl.abort(); }, 9000);
    return fetch("/frontend-api/product/state", { method: "POST", credentials: "same-origin", signal: ctl.signal,
      headers: H.apiHeaders(), body: JSON.stringify({ product_id: +id, variant_ids: [null] }) })
      .then(function (res) { if (!res.ok) throw Error(); return res.json(); })
      .then(function (v) { return v.product && +v.product.id === +id ? v.product : null; })
      .finally(function () { clearTimeout(timer); });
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
      if (!el.isConnected) { document.removeEventListener("visibilitychange", tick); return; }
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
    root.innerHTML = '<div class="hz8-of-head"><p>Aktuella erbjudanden</p></div><nav aria-label="På kampanjsidan" hidden></nav>' +
      '<div class="hz8-of-stock" aria-busy="true"><p role="status">Hämtar erbjudanden …</p></div>' +
      '<aside id="nyhetsbrev" class="hz8-of-mail" hidden><div><div class="hz8-of-copy"><h2>Få nästa kampanj i mejlen</h2><p>Prenumerera på vårt nyhetsbrev.</p></div></div></aside>' +
      '<p class="hz8-of-links"><a href="' + esc(H.link(allPath)) + '">Visa alla produkter' + arrow +
      '</a><a href="' + esc(H.link("/sv/page/vara-bastsaljare")) + '">Visa alla bästsäljare' + arrow + '</a></p>';
    var mail = root.querySelector("aside"), nav = root.querySelector("nav"), stock = root.querySelector(".hz8-of-stock");
    mail.hidden = !H.mountOffersNewsletter(mail.firstChild);
    /* Originalblocket och dess länkar ligger kvar på plats som reserv.
       Bara just denna sida ersätts när den förväntade mallen finns. */
    root.firstChild.prepend(heading);
    old.before(root); old.hidden = true; old.classList.add("hz8-of-original");
    document.documentElement.classList.add("hz8-offers");
    function index() {
      var blocks = Array.from(root.querySelectorAll("[data-jump]:not([hidden])"));
      nav.innerHTML = blocks.map(function (el) { return '<a href="#' + el.id + '">' + esc(el.dataset.jump) + '</a>'; }).join("");
      nav.hidden = blocks.filter(function (el) { return el !== mail; }).length < 2;
    }
    if (!mail.hidden) mail.dataset.jump = "Nyhetsbrev";
    function section(id, label, content, navLabel) {
      var box = document.createElement("section"); box.id = id;
      if (navLabel) box.dataset.jump = navLabel;
      box.innerHTML = '<h2>' + esc(label) + '</h2>' + content;
      stock.appendChild(box); return box;
    }
    function grid(rows) { return '<div class="hz8-of-grid">' + rows.map(function (x) { return productCard(x,0); }).join("") + '</div>'; }
    var items = [], seen = new Set(), partial = false;
    var bases = Object.keys(table).filter(function (id) {
      return table[id].packs.some(function (p) { return p.verified && p.display === "upsell"; });
    });
    function scan(n) {
      return H.fetchPage(n === 1 ? allPath : allPath + "?page=" + n, H.categoryPageCards).then(function (cards) {
        var before = seen.size;
        cards.forEach(function (c) {
          if (c.retired) return;
          var x = read(c);
          if (!x || seen.has(x.path)) return;
          seen.add(x.path);
          x.end = times[x.path];
          if (x.end && x.end <= Date.now()) x.sale = false;
          x.id = bases.find(function (id) { return table[id].home === x.path; });
          if (x.sale || x.id) items.push(x);
        });
        if (cards.length < 25) return;
        if (seen.size === before && cards.some(function (c) { return !c.retired; })) { partial = true; return; }
        if (n < 12) return scan(n + 1);
        partial = true;
      });
    }
    function display() {
      var sales = items.filter(function (x) { return x.sale && !x.unavailable && (!x.end || x.end > Date.now()); });
      var volume = items.filter(function (x) { return x.tiers && Object.keys(x.tiers).length; });
      stock.innerHTML = "";
      var timed = new Map();
      sales.filter(function (x) { return x.end; }).sort(function (a,b) { return a.end - b.end; }).forEach(function (x) {
        if (!timed.has(x.end)) timed.set(x.end, []);
        timed.get(x.end).push(x);
      });
      function updateTitle() {
        var any = stock.querySelector("[data-deals]");
        root.querySelector(".hz8-of-head p").textContent = any
          ? (volume.length ? "Erbjudanden och paketpriser" : "Sänkta priser")
          : volume.length ? "Jämför paketpriser och se vad du sparar." : "Aktuella erbjudanden";
        if (!any && !partial && !volume.length && !stock.querySelector(".hz8-of-empty")) {
          stock.insertAdjacentHTML("afterbegin",'<p class="hz8-of-empty">Just nu har vi inga aktiva erbjudanden.</p>');
        }
      }
      timed.forEach(function (group, end) {
        var box = section("kampanj-" + end, "På kampanj just nu", '<p class="hz8-of-time">Slutar <time datetime="' + new Date(end).toISOString() + '">' +
          new Date(end).toLocaleString("sv-SE", { timeZone: "Europe/Stockholm", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) +
          '</time><b aria-hidden="true"></b></p>' + grid(group), "Tidsbegränsat");
        box.dataset.deals = "";
        clock(box.querySelector("b"), end, function () { box.remove(); updateTitle(); index(); });
      });
      var plain = sales.filter(function (x) { return !x.end; });
      if (plain.length) section("rea", "Sänkta priser", grid(plain), "Rea").dataset.deals = "";
      if (volume.length) packageGrid(section("mangdrabatt","Mängdrabatt","","Mängdrabatt"),volume);
      if (partial) stock.insertAdjacentHTML("beforeend", '<p role="status">Vi kunde inte hämta hela utbudet. <a href="' + esc(H.link(allPath)) + '">Visa alla produkter</a></p>');
      stock.removeAttribute("aria-busy"); index(); updateTitle();

    }
    function available(x) {
      var sale = x.sale ? H.productState(x.path).then(function (s) {
        x.unavailable = s.variantList.length
          ? !s.variantList.some(function (v) { return v.orderable && amount(v.price) === amount(x.price); })
          : !s.inStock || (s.unitPrice && amount(s.unitPrice) !== amount(x.price));
      }).catch(function () { x.unavailable = true; partial = true; }) : Promise.resolve();
      if (!x.id) return sale;
      return Promise.all([sale, state(x.id).then(function (p) {
        if (!p) throw Error();
        var options = (p.variants || []).filter(H.variantOrderable);
        if (!options.length || p.is_package) return;
        var count = options.reduce(function (n,v) {
          return n + (!v.track_inventory || v.always_orderable ? Infinity : Math.max(0,+v.available_stock || 0));
        },0);
        var prices = options.map(function (v) { return amount(v.price && v.price.formatted_price); });
        x.unit = Math.min.apply(null,prices);
        if (!x.unit) return;
        x.from = x.unit !== Math.max.apply(null,prices);
        x.group = /[0-9]\s*ml\b/i.test(x.name) ? "Vapes" : /[0-9]\s*g\b/i.test(x.name) ? "5 gram" : "Övriga";
        x.tiers = {};
        var packs = table[x.id].packs.filter(function (pack) {
          return pack.verified && pack.display === "upsell" && pack.qty <= count;
        });
        return Promise.all(packs.map(function (pack) {
          return state(pack.packageId).then(function (product) {
            if (!product) throw Error();
            var v = product.is_package && product.variants && product.variants[0];
            var price = v && v.price && amount(v.price.formatted_price);
            if (price && H.variantOrderable(v) && price < x.unit * pack.qty) x.tiers[pack.qty] = price;
          }).catch(function () { partial=true; });
        }));
      }).catch(function () { partial = true; })]);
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
