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
      row.innerHTML = '<strong>Volym</strong>' + [1, 2].map(function (n) {
        return '<a href="' + H.esc(H.link(bySize[n])) + '"' + (bySize[n] === here ? ' aria-current="page"' : "") + '>' + n + ' ml</a>';
      }).join("");
      st.querySelector(".hz8-pp__status").after(row);
    }).catch(function () {});
  }

  H.pdpPairing = function (st, id, name) {
    var here = primaryPath(location.href), f = H.pdpFaq && H.pdpFaq.family(id);
    size(st, name, here);
    var cart = f && f.fmt === "cart";
    if (!cart && id !== 278 && id !== 281) return;
    var path = cart ? "/sv/categories/pennor" : "/sv/categories/cbd-buds-1";
    var title = cart ? "510-batterier från CCELL" : "CBD-buds";
    var sub = cart ? "Passar våra 1 ml-carts" : "Upptäck fler sorter";
    var link = document.createElement("a");
    link.className = "hz8-pair"; link.href = H.link(path);
    link.innerHTML = '<span><small>' + sub + '</small><strong>' + title + '</strong></span><span aria-hidden="true">→</span>';
    /* Den inbyggda batteriraden har företräde. Först när raden är i
       närheten av skärmen behövs kategoriläsningen. */
    function show() {
      H.fetchPage(path, H.categoryCards).then(function (rows) {
        var item = rows.map(card).find(function (x) {
          return x.image && x.path && (cart ? /\bccell\b/i.test(x.brand + " " + x.name) && /\b510\b/.test(x.name) :
            /\bcbd\b/i.test(x.name) && /\bbuds\b/i.test(x.name + " " + x.path));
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

  /* Olikt köpvarianter har dessa produkter egna länkar. Använd befintlig
     familj och enbart kort ur aktuellt format. Ingen extra förfrågan. */
  H.pdpPeers = function (id, format, brand, cards) {
    var family = H.pdpFaq && H.pdpFaq.family(id);
    if (!family || !format || !brand) return null;
    var heading, matches;
    if (family.key === "cookies-buds" && format.key === "buds") {
      heading = "Fler buds från " + brand;
      matches = function (s) { return /\bCBD\s*30\s*%/i.test(s) && /\b3[,.]5\s*g\b/i.test(s); };
    } else if (family.key === "cookies-dual" && format.key === "vapes") {
      heading = "Fler " + family.label;
      matches = function (s) { return /\bCBD\b/i.test(s) && /\b1\s*\+\s*1\s*ml\b/i.test(s); };
    } else if (family.fmt === "battery" && format.key === "batterier") {
      heading = "Fler batterier från " + brand;
      matches = function (s) { return /\bbatteri\b/i.test(s) && /\b510\b/.test(s); };
    } else return null;
    var seen = new Set([primaryPath(location.href)]);
    var peers = cards.filter(function (c) {
      var entry = card(c);
      if (!entry.path || seen.has(entry.path) || !entry.brand ||
          entry.brand.trim().toLowerCase() !== brand.toLowerCase() ||
          !matches(entry.name) || /\b(?:kit|startpaket|pack|kollektion)\b/i.test(entry.name)) return false;
      seen.add(entry.path);
      return true;
    });
    return peers.length >= 2 ? { title: heading, cards: peers } : null;
  };
})();
