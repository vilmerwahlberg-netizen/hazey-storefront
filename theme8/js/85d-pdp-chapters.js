/* Produktkapitel för PDP:er med författat innehåll (85c-pdp-content.js).
   MS 2 ml-piloten (2026-11-16). Anropas av 85-pdp-pilot.js buildBelow()
   med produktens innehållspost och adapterns kit (samma data och samma
   kontroller som köpstationen). Generiska moduler -- all produkttext kommer
   ur innehållsposten eller ur Nyehandels egen produktdata.

   Ordning (samma i HTML på mobil och desktop):
   Produktfakta, egna strains och dokument, produktomdömen, andra
   produkter, FAQ, relaterade kategorier och kundservice.

   Regler: inga påhittade siffror, strains, omdömen eller dokument. Saknas
   data döljs raden/modulen (aldrig tom stjärnrad eller tomma kort). */
(function () {
  "use strict";
  var HZ8 = window.HZ8;

  HZ8.pdpChapters = function (host, C, k) {
    var esc = k.esc, node = k.node, ICON = k.ICON, S = k.S;
    /* C.strains saknas = ingen strainrad (en enda variant, t.ex. en
       fristående 5 g-produkt). Modulen byggs inte in på sidan alls. */
    var CS = C.strains || {};
    var article = document.querySelector("#product-information article.product-description");
    var brandA = document.querySelector(".product-detail__information .brand a[href]");
    var brand = brandA ? brandA.textContent.trim() : "";
    var here = HZ8.path(location.href).split("?")[0].replace(/\/\d+$/, "");
    var pathOf = function (href) { return HZ8.path(href || "").split("?")[0].replace(/\/\d+$/, ""); };

    /* ---- produktens egna data ---- */
    var specs = article ? k.specRows(article) : [];
    var spec = function (re) { var r = specs.filter(function (x) { return re.test(x[0]); })[0]; return r ? r[1] : ""; };
    function strains() {
      if (C.auto && k.variantModel() !== "strain") return []; // färg och storlek är inte strains
      return k.strainItems().map(function (x) {
        return Object.assign(x, { fmt: /^(Buds|Hasch|Blommor|Hash)$/.test(x.fmt) ? (x.fmt === "Blommor" ? "Buds" : x.fmt === "Hash" ? "Hasch" : x.fmt) : "" });
      });
    }
    /* Format ur variantnamnens prefix (5 g-familjebaser): [["Buds", 13],
       ["Hasch", 4]] i visningsordning. Tomt för produkter utan prefix. */
    function formats() {
      var n = {}, order = [];
      strains().forEach(function (s) { if (!s.fmt) return; if (!n[s.fmt]) { n[s.fmt] = 0; order.push(s.fmt); } n[s.fmt]++; });
      return order.map(function (f) { return [f, n[f]]; });
    }
    function list(names) {
      if (names.length < 2) return names.join("");
      return names.slice(0, -1).join(", ") + " och " + names[names.length - 1];
    }
    function contactHref() { return HZ8.link("/sv/page/kontakt"); }
    /* Labbdokument = PDF-länkar i produktens egen text vars länktext är
       en analys. Läses live -- tas en länk bort i admin försvinner den
       här också. Direktlänken vid köpdelen har ett snävare urval. */
    var artDocs = (article ? Array.prototype.slice.call(article.querySelectorAll("a[href]")) : []).filter(function (a) {
      return /\.pdf(\?|#|$)/i.test(a.getAttribute("href")) && /labb|analys|\bcoa\b|certifikat/i.test(a.textContent);
    }).map(function (a) {
      var t = a.textContent.replace(/\s+/g, " ").trim();
      return { href: a.href, text: t, name: t.replace(/^(labbtest|labbrapport|analys|coa)\s*[:\-–]?\s*/i, "").trim(), host: (function () { try { return new URL(a.href).hostname.replace(/^www\./, ""); } catch (e) { return ""; } })() };
    });
    /* Utan författad post visas bara dokument som är knutna till produkten
       eller en av dess strains. Övriga PDF-länkar döljs, inte raderas. */
    if (C.auto) {
      var keep = k.verifiedDocs, okDocs = keep.kind === "product" ? [keep.href] : Object.keys(keep.byValue || {}).map(function (n) { return keep.byValue[n]; });
      artDocs = artDocs.filter(function (d, i, all) { return okDocs.indexOf(d.href) !== -1 && all.findIndex(function (x) { return x.href === d.href; }) === i; });
      k.hideUnverifiedDocs(keep);
    }
    /* Innehållspostens egen dokumentlista (C.analysis.docs) används bara
       när produkttexten saknar labbdokument, och bara för strains som
       finns bland produktens varianter (okänd variantlista = ingen yta). */
    function docsNow() {
      if (artDocs.length || !(C.analysis && C.analysis.docs)) return artDocs;
      var ss = strains();
      return C.analysis.docs.filter(function (d) {
        return ss.some(function (s) {
          return d.strain.toLowerCase() === s.name.toLowerCase() && (!d.format || s.fmt === d.format);
        });
      }).map(function (d) {
        return { href: d.href, text: "Labbrapport – " + d.strain, name: d.strain, host: "", authored: true, format: d.format };
      });
    }
    var docs = docsNow();
    /* Saknade rapporter räknas bara om dokumenten faktiskt är namngivna
       efter strains (minst ett namn matchar). Ett produktgemensamt dokument
       ("LABBTEST") ger ingen lista över "saknade" strains. */
    function docsMissing() {
      var have = docs.map(function (d) { return d.name.toLowerCase(); });
      var ss = strains(), named = ss.some(function (s) { return have.indexOf(s.name.toLowerCase()) !== -1; });
      return named ? ss.filter(function (s) { return have.indexOf(s.name.toLowerCase()) === -1; }).map(function (s) { return s.name; }) : [];
    }
    function analysisHtml() {
      if (!docs.length) return noneHtml() || 'Labbrapporter finns inte i produktbeskrivningen just nu – <a href="' + esc(contactHref()) + '">kontakta kundservice</a> om du vill ha underlag.';
      var where = ' under <a href="#hz8-reports">' + esc(CS.h) + "</a>.";
      /* "Namngivna efter strain" bara när minst ett dokumentnamn faktiskt
         är en strain; annars beskrivs dokumenten med sina egna länktexter,
         utan påstående om vad de gäller. */
      var named = strains().some(function (s) { return docs.some(function (d) { return d.name.toLowerCase() === s.name.toLowerCase(); }); });
      if (!named) return (docs[0].authored ? "Här finns " : "Produktbeskrivningen länkar till ") + (docs.length === 1 ? "ett analysdokument (PDF): " : docs.length + " analysdokument (PDF): ") + esc(list(docs.map(function (d) { return d.text; }))) + ". " + (docs.length === 1 ? "Det" : "De") + " finns" + where;
      return (docs[0].authored ? "Det finns " : "I produktbeskrivningen finns ") + docs.length + " labbrapporter (PDF) som är namngivna efter strain: " + esc(list(docs.map(function (d) { return d.name; }))) + ". De listas" + where +
        (docsMissing().length ? ' För övriga strains finns ingen egen rapport här – <a href="' + esc(contactHref()) + '">kontakta kundservice</a> om du vill ha underlag.' : "");
    }
    /* Innehållspostens eget besked när det saknas underlag (C.analysis.none):
       ett sakligt konstaterande + kontaktlänk, inget löfte om dokument. */
    function noneHtml() {
      var A0 = C.analysis || {};
      return A0.none ? esc(A0.none) + ' <a href="' + esc(contactHref()) + '">Kontakta kundservice</a> om du har frågor om analyser.' : "";
    }
    function packsHtml() {
      var unit = k.tierUnit(k.currentVariant(), 1); if (unit == null) unit = k.commonUnit();
      var sizes = (k.packSizes() || []).filter(function (s) { return s.verified && s.price != null; });
      if (unit == null || !sizes.length) return "";
      var parts = sizes.map(function (s) { return s.qty + "-pack kostar " + esc(s.formatted || k.kr(s.price)) + " (" + esc(k.kr(Math.round(s.price / s.qty))) + "/st)"; });
      return "1 st kostar " + esc(k.kr(unit)) + ". " + list(parts) + ". I ett paket väljer du strain för varje plats bland de strains som finns i lager." +
        (sizes.some(function (s) { return !k.packFillable(s.qty); }) ? " Ett paket kan bara väljas när lagret räcker till alla platser." : "");
    }
    function deliveryHtml() {
      var lines = HZ8.commerce && HZ8.commerce.deliveryLines ? HZ8.commerce.deliveryLines() : [];
      var out = [];
      if (lines.some(function (l) { return /Sverige/.test(l); })) out.push("Vi skickar från Sverige och levererar endast inom Sverige.");
      if (lines.some(function (l) { return /^Diskret/.test(l); })) out.push("Paketet är diskret förpackat.");
      out.push("Du har 14 dagars ångerrätt enligt distansavtalslagen; returfrakten betalas av kunden.");
      return esc(out.join(" ")) + ' Frakt och villkor: <a href="' + esc(HZ8.link("/sv/page/kop-och-leveransvillkor")) + '">Köp- och leveransvillkor</a>.';
    }
    /* Mallens text escapas, sedan ersätts {token} med (redan escapad) HTML.
       En token utan data gör hela meningen tom -> raden döljs. */
    function fill(tpl) {
      var ss = strains(), names = ss.map(function (s) { return s.name; });
      var known = ss.length && ss.every(function (s) { return s.ok !== null; });
      var inStock = ss.filter(function (s) { return s.ok; }).map(function (s) { return s.name; });
      var nm = k.nameParts(k.productName());
      var T = {
        name: esc(k.productName()), brand: esc(brand),
        type: esc((spec(/produkttyp/i) || nm.type || "").split("/")[0].trim().toLowerCase()),
        size: esc(spec(/innehållsmängd|volym/i) || nm.size),
        count: ss.length ? String(ss.length) : "",
        some: esc(list(names.slice(0, 3))), all: esc(list(names)),
        /* "Buds: A, B och C. Hasch: D och E." (5 g-familjebaser). */
        allbyformat: formats().length > 1 ? esc(formats().map(function (f) { return (f[0] + ": " + list(ss.filter(function (s) { return s.fmt === f[0]; }).map(function (s) { return s.name; })) + ".").replace(/\.\.$/, "."); }).join(" ")) : "",
        instock: !known ? "" : inStock.length ? esc("Just nu i lager: " + list(inStock) + ".") : "Just nu är alla strains slutsålda.",
        compare: C.compare ? '<a href="' + esc(HZ8.link(C.compare.href)) + '">' + esc(C.compare.label) + "</a>" : "",
        allvapes: '<a href="' + esc(HZ8.link("/sv/categories/alla-vapes")) + '">alla vapes</a>',
        /* Produkttextens egna specifikationsrader, ordagrant. */
        typelabel: esc(spec(/produkttyp/i)), storage: esc(spec(/förvaring/i)),
        /* Varumärkessidan ur Nyehandels serverrenderade köpdel. */
        brandlink: (function () { var a = document.querySelector(".product-detail__information .brand a"); return a && brand ? '<a href="' + esc(a.getAttribute("href")) + '">alla produkter från ' + esc(brand) + "</a>" : ""; })(),
        analysis: analysisHtml(), packs: packsHtml(), delivery: deliveryHtml(),
        docs: docs.length ? String(docs.length) : "",
        /* 5 g-familjer: format ur variantprefixen, styckpris och paketsteg. */
        formatcount: esc(list(formats().map(function (f) { return f[1] + " " + f[0].toLowerCase(); }))),
        unitline: (function () { var u = k.commonUnit(); return u == null ? "" : "Alla strains kostar " + esc(k.kr(u)) + " styck, oavsett format."; })(),
        packprices: (function () { var u = k.commonUnit(), z = (k.packSizes() || []).filter(function (s) { return s.verified && s.price != null; }); if (!z.length) return ""; var pz = z.map(function (s) { return s.qty + "-pack " + (s.formatted || k.kr(s.price)); }); return esc("Just nu kostar " + (u == null ? list(pz) : "1 st " + k.kr(u) + ", " + list(pz)) + ".").replace(/(\d) kr\b/g, "$1&nbsp;kr"); })(),
        /* Styckpris per format när formaten kostar olika (men lika inom
           formatet): "Hasch kostar 590 kr och buds 675 kr styck." */
        fmtprices: (function () {
          if (k.commonUnit() != null || formats().length < 2) return "";
          var parts = formats().map(function (f) {
            var us = ss.filter(function (s) { return s.fmt === f[0] && s.v; }).map(function (s) { return k.tierUnit(s.v, 1); });
            return us.length && us.every(function (u) { return u != null && u === us[0]; }) ? [f[0], k.kr(us[0])] : null;
          });
          if (parts.some(function (x) { return !x; })) return "";
          return esc(list(parts.map(function (x, i) { return (i ? x[0].toLowerCase() : x[0] + " kostar") + " " + x[1]; })) + " styck.").replace(/(\d) kr\b/g, "$1&nbsp;kr");
        })(),
        packlist: (function () { var z = (k.packSizes() || []).filter(function (s) { return s.verified && s.price != null; }); return z.length ? esc(list(["1 st"].concat(z.map(function (s) { return s.qty + "-pack"; })))) : ""; })()
      };
      var missing = false;
      /* {?token} är frivillig: saknas data blir den tom utan att meningen döljs. */
      var html = esc(tpl).replace(/\{(\??)(\w+)\}/g, function (m, opt, key) { if (!(key in T)) return m; if (!T[key] && key !== "instock" && !opt) missing = true; return T[key]; });
      return missing ? "" : html.replace(/\s+/g, " ").trim();
    }

    /* ---- 1. Kort svar + snabbfakta ---- */
    var sheet = HZ8.productSheet("hz8-pcx-facts");
    var body = sheet.querySelector(".hz8-sheet__body");
    var sum = HZ8.productIntro(sheet, C.summary.h, "hz8-pcx-sum");
    host.appendChild(sheet);
    HZ8.productJump(sheet);
    function syncSummary() {
      var p = sum, t = fill(C.summary.text);
      if (p.__h !== t) { p.innerHTML = t; p.__h = t; p.hidden = !t; }
      var nm = k.nameParts(k.productName()), ss = strains();
      var cue = {
        content: ["leaf", C.auto ? nm.content.replace(/%\s+(?!\+).*$/, "%").replace(/(\d)\s*%/g, "$1\u00a0%") : ""],
        pack: ["shop", C.auto ? (k.productName().match(/\d+-pack|kollektion(?:en)?/i) || [""])[0].replace(/^k/, "K") : ""],
        type: (function (t) { if (C.auto && /\d/.test(t)) t = ""; return /^(hash|hasch)$/i.test(t) ? ["bud", "Hasch"] : /^(buds?|blommor)$/i.test(t) ? ["bud", "Buds"] : ["pen", t]; })((spec(/produkttyp/i) || nm.type || "").split("/")[0].trim()),
        size: (function (z) {
          /* Vikten väljs i köpdelen när den är själva varianten. */
          if (C.auto) z = k.variantModel() === "size" ? "" : (String(z || k.productName()).match(/\d+(?:[.,]\d+)?(?:\s*\+\s*\d+)?\s*(?:ml|gram|g)\b/i) || [""])[0];
          return [/g(?:ram)?$/i.test(z) ? "scale" : "drop", z]; })(spec(/innehållsmängd|volym/i) || nm.size),
        /* "Buds och hasch" ur variantprefixen (5 g-familjebaser). */
        formats: ["bud", (function (f) { var t = list(f.map(function (x) { return x[0].toLowerCase(); })); return t.charAt(0).toUpperCase() + t.slice(1); })(formats())],
        brand: ["shop", brand], strains: ["leaf", ss.length ? ss.length + " strains" : ""]
      };
      var facts = (C.cues || []).map(function (c) { return cue[c]; }).filter(function (c) { return c && c[1]; });
      /* Märket finns redan direkt ovanför produktnamnet. */
      if (facts.length > 3) facts = facts.filter(function (c) { return c !== cue.brand; });
      /* Högst tre fakta, som i de författade mallarna -- fler bryter orden. */
      if (C.auto) facts = facts.slice(0, 3).map(function (c) { return [c[0], c[1].replace(/^(\d+(?:[.,]\d+)?)(ml|g)\b/i, "$1 $2")]; });
      HZ8.productCues(sheet, ICONS, facts);
    }

    /* ---- 2. Den här produktens egna varianter. Inga kategorianrop. ----
       Både köpdelen och sortlistan använder samma entydiga koppling.
       Osäkra och gemensamma dokument kan läsas i listan, aldrig som en
       enskild sorts rapport. Att öppna en PDF ändrar inte köpet. */
    function reportFor(s) {
      if (!s) return "";
      var verified = k.verifiedDocs;
      var matches = docs.filter(function (d) {
        if (d.name.toLowerCase() !== s.name.toLowerCase()) return false;
        if (d.authored) return !!d.format && d.format === s.fmt;
        return verified.kind === "variant" && verified.byValue[s.full] === d.href;
      });
      return matches.length === 1 ? matches[0].href : "";
    }
    var A = C.analysis || {}, sa, reports, grid, fmtBox;
    var saFmt = "", saKeys = "", shownFor = "";
    if (C.strains) {
      if (CS.formats) document.documentElement.classList.add("hz8-pdp-formats");
      sa = sortFrame(host, CS);
      grid = sa.querySelector("ul");
      fmtBox = sa.querySelector(".hz8-sorts__formats");
      reports = node("details", "hz8-fold");
      reports.id = "hz8-reports";
      reports.innerHTML = '<summary id="hz8-pcx-ana-h"></summary><div class="hz8-docs"><p></p><ul class="hz8-pcx-ana__docs" role="list"></ul><p></p></div>';
      sa.appendChild(reports);
      HZ8.productJump(reports);
      fmtBox.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b || b.dataset.fmt === saFmt) return;
        saFmt = b.dataset.fmt;
        syncStrains();
      });
      grid.addEventListener("click", function (e) {
        var b = e.target.closest("a[data-value]");
        if (!b || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        k.chooseValue(b.dataset.value);
        window.setTimeout(function () { k.syncStation(); syncStrains(); k.toStation(); }, 80);
      });


    }
    S.updateReport = function (station, mixed) {
      if (C.auto && !C.goods) return; // batterier och tillbehör har inget analysunderlag
      var ss = strains(), active = ss.find(function (x) { return String(x.id) === String(k.currentValue()); });
      var listed = docs.some(function (d) { return active && d.name.toLowerCase() === active.name.toLowerCase(); });
      var named = docs.some(function (d) { return ss.some(function (s) { return d.name.toLowerCase() === s.name.toLowerCase(); }); });
      HZ8.productReport(station, { name: active && active.name, mixed: mixed, count: docs.length,
        href: active ? reportFor(active) : k.verifiedDocs.kind === "product" ? k.verifiedDocs.href : "", details: reports && reports.id,
        context: !!C.strains && docs.length && (!named || listed) });
    };

    function positionRow() {
      shownFor = String(k.currentValue());
      var row = Array.prototype.find.call(grid.children, function (li) { return li.dataset.sort === shownFor; });
      if (!row) grid.scrollLeft = 0;
      else {
        var box = row.getBoundingClientRect(), track = grid.getBoundingClientRect();
        if (box.width && (box.left < track.left - 1 || box.right > track.right + 1)) {
          var visible = Math.round(track.width / box.width);
          grid.scrollLeft += box.left - track.left - box.width * Math.floor((visible - 1) / 2);
        }
      }
      scrollSync(sa);
    }
    function sortRow(s) {
      var img = s.ownImg ? s.img : "", pdf = reportFor(s);
      /* v.id = Nyehandels variantadress, s.id = värdet i dess väljare. */
      var route = s.v && +s.v.id > 0 ? HZ8.link(here + "/" + s.v.id) : "";
      return sortCard(s, img, route, pdf);
    }
    function syncStrains() {
      if (!sa) return;
      var all = strains(), fs = CS.formats ? formats() : [], cur = String(k.currentValue());
      if (fs.length < 2) saFmt = "";
      var ss = saFmt ? all.filter(function (s) { return s.fmt === saFmt; }) : all;
      // Samma grupper som tidigare, med butikens ordning i varje format.
      if (!saFmt && fs.length > 1) {
        var order = fs.map(function (f) { return f[0]; });
        ss.sort(function (a, b) { return order.indexOf(a.fmt) - order.indexOf(b.fmt); });
      }
      var key = JSON.stringify([fs, saFmt, ss.map(function (s) {
        return [s.id, s.v && s.v.id, s.full, s.ok, s.v && s.v.image_id];
      }), docs]);
      if (key !== saKeys) {
        saKeys = key;
        fmtBox.hidden = fs.length < 2;
        if (!fmtBox.hidden) {
          var opts = [["", all.length]].concat(fs);
          var markup = opts.map(function (x) {
            return '<button type="button" data-fmt="' + esc(x[0]) + '">' + esc(x[0] || "Alla") + ' <span>' + x[1] + "</span></button>";
          }).join("");
          if (fmtBox.__html !== markup) { fmtBox.innerHTML = markup; fmtBox.__html = markup; }
          fmtBox.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.fmt === saFmt)); });
        }
        grid.innerHTML = ss.map(sortRow).join("");
        grid.hidden = !ss.length;
        sa.querySelector(".hz8-sorts__lead").hidden = !ss.length;
        sa.hidden = !all.length && !docs.length && !A.none;
        var listBox = reports.querySelector("ul"), note = reports.querySelector("p:last-child");
        var missing = docsMissing();
        reports.querySelector("summary").textContent = docs.length ? (docs.length === 1 ? "Analysunderlag (1)" : "Alla labbrapporter (" + docs.length + ")") : "Saknar du en labbrapport?";
        listBox.innerHTML = docs.map(function (d) {
          return '<li><a href="' + esc(d.href) + '" target="_blank" rel="noopener">' + ICONS.doc + '<span>' + esc((d.format ? d.format + " · " : "") + d.text) + '</span> PDF' + ICONS.ext + "</a></li>";
        }).join("");
        listBox.hidden = !docs.length;
        reports.querySelector("p").innerHTML = docs.length ? fill(A.text || "") : "";
        note.innerHTML = !docs.length ? noneHtml() || 'Det finns inga labbrapporter i produktbeskrivningen just nu. <a href="' + esc(contactHref()) + '">Kontakta kundservice</a> om du vill ha underlag.'
          : missing.length ? "Ingen egen rapport här för " + esc(list(missing)) + '. <a href="' + esc(contactHref()) + '">Kontakta kundservice</a> om du vill ha underlag.' : "";
        note.hidden = !note.textContent;
        grid.scrollLeft = 0;
        positionRow();
      }
      if (shownFor !== cur) positionRow();
      Array.prototype.forEach.call(grid.children, function (li) {
        var link = li.querySelector("a[data-value]");
        if (!link) return;
        if (li.dataset.sort === cur) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    }


    /* En serie där varje strain är en egen produkt: samma yta och samma
       rullista, men med länkar till respektive produktsida. */
    var pagesReady = Promise.resolve([]);
    if (!C.strains && C.series) {
      var serie = node("div", "hz8-series-slot"); host.appendChild(serie);
      pagesReady = HZ8.fetchPage(C.series, HZ8.categoryCards).then(function (cards) {
        var pages = HZ8.seriesPages(k.productId(), cards);
        if (!pages.length || !serie.isConnected) { serie.remove(); return []; }
        k.setPages(pages);
        HZ8.catalogueSorts(serie, pages);
        return pages;
      }).catch(function () { serie.remove(); return []; });
    }

    /* ---- 3. Om produkten ----
       Produkttexten delas vid sina EGNA rubriker (h2-h4 och fristående
       "<strong>Rubrik:</strong>") i grupper. Innehållsposten (C.chapter.
       sections) säger vilka grupper som visas öppet och i vilken kolumn;
       allt annat -- i originalordning -- ligger i "Full produktinformation"
       (<details>, i DOM från start). Noderna FLYTTAS, inget kopieras eller
       skrivs om. Rubrik som bara upprepar kapitelrubriken ovan döljs. */
    var CH = C.chapter;
    var ch = node("section", "hz8-pcx hz8-pcx-ch");
    ch.id = "hz8-pcx-om"; ch.setAttribute("aria-labelledby", "hz8-pcx-ch-h");
    ch.innerHTML = '<h2 id="hz8-pcx-ch-h">' + esc(CH.h) + "</h2>" +
      '<div class="hz8-pcx-ch__grid"><div class="hz8-pcx-ch__col hz8-pcx-ch__col--a"></div><div class="hz8-pcx-ch__col hz8-pcx-ch__col--b"></div></div>' +
      '<details class="hz8-pcx-full" id="hz8-pcx-full"><summary><span class="hz8-pcx-full__t">' + esc(CH.fullH) + '</span><span class="hz8-pcx-full__n">' + esc(CH.fullNote) + '</span><span class="hz8-pcx-faq__mark" aria-hidden="true"></span></summary><div class="hz8-pcx-full__body"></div></details>';
    body.appendChild(ch);
    var colA = ch.querySelector(".hz8-pcx-ch__col--a"), colB = ch.querySelector(".hz8-pcx-ch__col--b"), fullBody = ch.querySelector(".hz8-pcx-full__body");
    var specsBox = node("div", "hz8-pcx-ch__specs", "<h3>" + esc(CH.specsH) + '</h3><dl class="hz8-pcx-ch__dl"></dl>');
    /* Författade block (CH.blocks) före produkttextens grupper: rubrik +
       mening med live-token, fylls om vid varje synk. Tomt block döljs. */
    var blocks = (CH.blocks || []).map(function (b) {
      var box = node("div", "hz8-pcx-ch__sec hz8-pcx-ch__sec--authored", "<h3>" + esc(b.h) + "</h3><p></p>");
      (b.col === "b" ? colB : colA).appendChild(box);
      return { box: box, b: b };
    });
    function syncBlocks() {
      blocks.forEach(function (x) {
        var p = x.box.querySelector("p"), h = fill(x.b.text);
        if (p.__h !== h) { p.innerHTML = h; p.__h = h; }
        x.box.hidden = !h;
      });
    }
    /* Bild i uppslaget: innehållspostens stämningsbild med känt ursprung
       (C.chapter.image, README i assets-mappen) -- aldrig samma
       produktförpackning en gång till. Saknas den visas ingen bild. */
    var CI = CH.image, fig = node("figure", "hz8-pcx-ch__fig");
    if (CI && k.assetBase) fig.innerHTML = '<picture><source media="(max-width: 767px)" srcset="' + esc(k.assetBase + CI.mobile) + '"><img src="' + esc(k.assetBase + CI.desktop) + '" alt="" width="' + CI.w + '" height="' + CI.h + '" loading="lazy" decoding="async"></picture>';
    fig.hidden = !(CI && k.assetBase);
    var isHead = function (n) {
      if (n.nodeType !== 1) return false;
      if (/^H[1-6]$/.test(n.tagName)) return true;
      return /^(STRONG|B)$/.test(n.tagName) && /:\s*$/.test(n.textContent.trim()) && n.textContent.trim().length < 60;
    };
    var headText = function (n) { return n.textContent.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "").replace(/\s+/g, " ").trim(); };
    if (article) {
      k.adoptDescription(article, null);
      /* Sidans enda H1 är produktnamnet i köpdelen. En H1 i adminens
         produkttext blir H2 i den renderade sidan (text och attribut
         oförändrade; serverns HTML ändras inte -- se admin-listan). */
      article.querySelectorAll("h1").forEach(function (h) {
        var h2 = document.createElement("h2");
        Array.prototype.forEach.call(h.attributes, function (a) { h2.setAttribute(a.name, a.value); });
        while (h.firstChild) h2.appendChild(h.firstChild);
        h.parentNode.replaceChild(h2, h);
      });
      var root = article.querySelector(":scope > .content") || article;
      /* Tomma stycken och radbrytningar ur adminens editor döljs (ingen
         text). Dolda rubriker (t.ex. "Beskrivning av …") följer med till
         Full produktinformation. */
      root.querySelectorAll("p, div, span").forEach(function (el) {
        if (!el.textContent.replace(/[\s ]+/g, "") && !el.querySelector("img, a, iframe")) el.hidden = true;
      });
      var groups = [{ head: null, nodes: [] }];
      Array.prototype.slice.call(article.childNodes).forEach(function (n) { if (n !== root) groups[0].nodes.push(n); });
      Array.prototype.slice.call(root.childNodes).forEach(function (n) {
        if (isHead(n) && !n.hidden) groups.push({ head: n, title: headText(n), nodes: [n] });
        else groups[groups.length - 1].nodes.push(n);
      });
      var used = {};
      /* Utan författad indelning: textens första avsnitt läses direkt, resten
         ligger i Full produktinformation. Allt i originalordning. */
      if (CH.auto) {
        k.hideSpecList(article);
        var first = node("div", "hz8-pcx-ch__sec hz8-pcx-ch__auto"), used0 = 0;
        groups.some(function (g, i) {
          var len = g.nodes.reduce(function (n, x) { return n + (x.hidden ? 0 : x.textContent.replace(/\s+/g, " ").trim().length); }, 0);
          if (used0 && used0 + len > CH.auto) return true;
          used0 += len; used[i] = true;
          g.nodes.forEach(function (n) { first.appendChild(n); });
          return false;
        });
        if (used0) colA.appendChild(first);
      }
      (CH.sections || []).forEach(function (sec) {
        var box = node("div", "hz8-pcx-ch__sec");
        var hits = groups.filter(function (g, i) { return g.head && !used[i] && sec.match.some(function (re) { return re.test(g.title); }) && (used[i] = true); });
        if (!hits.length) return;
        hits.forEach(function (g, j) {
          /* Första gruppens rubrik är sektionens; följande gruppers rubriker
             i samma sektion (t.ex. "Vad är …?", som redan är H2 ovan) döljs. */
          if (j > 0 || sec.hideHead) { g.head.hidden = true; g.head.setAttribute("data-hz8-merged-heading", ""); }
          g.nodes.forEach(function (n) { box.appendChild(n); });
        });
        (sec.col === "b" ? colB : colA).appendChild(box);
      });
      colB.appendChild(fig);
      /* Specifikationerna under bilden i högerspalten när den har innehåll
         (balanserar den långa vänstertexten), annars i vänsterspalten. */
      (CH.auto ? colB : CH.specsCol === "a" ? colA : CH.specsCol === "b" ? colB : colB.querySelector(".hz8-pcx-ch__sec") || !fig.hidden ? colB : colA).appendChild(specsBox);
      /* Resten i originalordning, inklusive labbrapportlänkarna (synliga). */
      var restRoot = node("div", "product-description hz8-pcx-full__text");
      groups.forEach(function (g, i) { if (!used[i]) g.nodes.forEach(function (n) { restRoot.appendChild(n); }); });
      /* De delar som flyttats ut lämnar originalbehållaren tom: den
         (#product-information-artikeln) hamnar sist i Full produktinformation. */
      fullBody.appendChild(restRoot);
      article.hidden = !article.textContent.trim();
      fullBody.appendChild(article);
      if (!CH.auto) restRoot.querySelectorAll("ul, ol").forEach(function (l) { l.hidden = false; });
      if (!CH.auto) restRoot.querySelectorAll("p").forEach(function (pp) { if (/^\s*produktinformation\s*:?\s*$/i.test(pp.textContent)) pp.hidden = false; });
      ch.querySelectorAll("br").forEach(function (br) {
        var prev = br.previousSibling;
        while (prev && prev.nodeType === 3 && !prev.textContent.trim()) prev = prev.previousSibling;
        if (/^(UL|OL)$/.test(br.parentNode.nodeName) || !prev || prev.nodeName === "BR" || /^(P|UL|OL|H\d|DIV)$/.test(prev.nodeName) || prev.hidden) br.style.display = "none";
      });
      /* Emoji i rubrikerna är dekor: visas inte, läses inte upp. */
      ch.querySelectorAll("h2 span, h3 span, h4 span").forEach(function (sp) { if (!headText(sp) && sp.textContent.trim()) sp.hidden = true; });
      markClaims(ch);
      /* Bara en spalt med innehåll (t.ex. inget tillverkarkapitel): uppslaget
         blir en spalt i stället för en tom halva. */
      ch.querySelector(".hz8-pcx-ch__grid").classList.toggle("is-single", !CH.auto && !colB.querySelector(".hz8-pcx-ch__sec") && fig.hidden);
      if (CH.auto && !colA.childNodes.length) ch.querySelector(".hz8-pcx-ch__grid").classList.add("is-short");
    } else { colA.appendChild(specsBox); colB.appendChild(fig); }
    /* Korta originalbeskrivningar ryms i den första utfällningen.
       Längre texter behåller sin egen öppnare. Samma ankare och DOM-noder. */
    if (CH.auto) {
      colB.appendChild(node("div", "hz8-pcx-ch__sec hz8-pcx-ch__del", "<h3>Leverans och retur</h3>" + k.deliveryInfo()));
      colB.querySelectorAll(".hz8-acc__del h3").forEach(function (h) { h.setAttribute("aria-level", "4"); });
    }
    /* innerText är tomt i en stängd <details>: räkna texten utanför [hidden]. */
    var shownText = function (el) { var c = el.cloneNode(true); c.querySelectorAll("[hidden]").forEach(function (x) { x.remove(); }); return c.textContent.trim(); };
    if (CH.auto && !shownText(fullBody)) ch.querySelector("#hz8-pcx-full").hidden = true;
    else if (fullBody.textContent.trim().length <= 700 && !fullBody.querySelector("table, iframe, video, details")) {
      var nested = ch.querySelector("#hz8-pcx-full");
      var inline = node("section", "hz8-pcx-full hz8-full-inline");
      inline.id = nested.id;
      inline.appendChild(node("h3", "hz8-pcx-full__t", esc(CH.fullH)));
      inline.appendChild(node("span", "hz8-pcx-full__n", esc(CH.fullNote)));
      inline.appendChild(nested.querySelector(".hz8-pcx-full__body"));
      nested.replaceWith(inline);
    }
    function syncSpecs() {
      var rows = C.auto ? k.specFacts(specs).map(function (r) { return [r[0], esc(r[1])]; }) : (C.specs || []).map(function (lab) { var r = specs.filter(function (x) { return x[0].toLowerCase() === lab.toLowerCase(); })[0]; return r ? [r[0] === "Innehållsmängd" ? "Volym" : r[0], esc(r[1])] : null; }).filter(Boolean);
      (C.specsLive || []).forEach(function (r) { var v = fill(r[1]); if (v) rows.push([r[0], v]); });
      if (brand && brandA) rows.splice(1, 0, ["Tillverkare", '<a href="' + esc(brandA.getAttribute("href")) + '">' + esc(brand) + "</a>"]);
      var n = strains().length; if (n) rows.push(["Strains", String(n)]);
      var h = rows.map(function (r) { return "<div><dt>" + esc(r[0]) + "</dt><dd>" + r[1] + "</dd></div>"; }).join("");
      var dl = ch.querySelector(".hz8-pcx-ch__dl");
      if (dl.__h !== h) { dl.innerHTML = h; dl.__h = h; dl.parentNode.hidden = !h; }
    }

    /* ---- 4. Vanliga frågor ---- */
    /* Produkt-FAQ ur mallarna i 85f-pdp-faq.js (vape/buds/hasch, per
       familj). Svaren beror på strains och dokumentläge, så listan byggs
       om när de ändras; öppna frågor förblir öppna (nyckel per fråga). */
    function tplFaq() {
      if (!HZ8.pdpFaq) return null;
      var ss = strains(), names = ss.map(function (s) { return s.name; });
      var lab = { kind: "none" };
      if (docs.length) {
        var named = docs.filter(function (d) { return names.some(function (n) { return n.toLowerCase() === d.name.toLowerCase(); }); });
        if (!named.length) lab = { kind: "product" };
        else lab = { kind: docsMissing().length ? "some" : "all", n: named.length, strain: named[0].name };
      }
      return HZ8.pdpFaq.build({ id: k.productId(), name: k.productName(), strains: names, lab: lab });
    }
    var T0 = tplFaq();
    var faq = node("section", "hz8-pcx hz8-pcx-faq");
    faq.id = "hz8-pcx-faq"; faq.setAttribute("aria-labelledby", "hz8-pcx-faq-h");
    faq.innerHTML = '<h2 id="hz8-pcx-faq-h">' + esc(T0 ? T0.h : (C.faq || {}).h || "Vanliga frågor") + '</h2><div class="hz8-pcx-faq__list"></div><p class="hz8-pcx-faq__more"><a href="' + esc(HZ8.link("/sv/page/faq")) + '">Alla vanliga frågor</a></p>';
    /* Monteras efter omdömen och relaterade produkter. */
    var faqList = faq.querySelector(".hz8-pcx-faq__list");
    if (!T0 && C.faq) faqList.innerHTML = C.faq.items.map(function (it, i) {
      return '<details class="hz8-pcx-faq__item" data-i="' + i + '"><summary><h3>' + esc(it.q) + '</h3><span class="hz8-pcx-faq__mark" aria-hidden="true"></span></summary><div class="hz8-pcx-faq__a"><p></p></div></details>';
    }).join("");
    function faqItem(it, open) {
      return '<details class="hz8-pcx-faq__item" data-k="' + esc(it.key) + '"' + (open === 1 ? " open" : "") + '><summary><h3>' + esc(it.q) + '</h3><span class="hz8-pcx-faq__mark" aria-hidden="true"></span></summary><div class="hz8-pcx-faq__a"><p>' + it.a + "</p></div></details>";
    }
    function syncFaq() {
      if (!T0 && !C.faq) return;
      if (T0) {
        var T = tplFaq() || T0, keys = T.items.map(function (it) { return it.key + ":" + it.a; }).join("|");
        if (faqList.__k === keys) return;
        faqList.__k = keys;
        var open = {}, ae = document.activeElement, fk = ae && faqList.contains(ae) && ae.closest("[data-k]") ? ae.closest("[data-k]").getAttribute("data-k") : "";
        faqList.querySelectorAll(".hz8-pcx-faq__item[open]").forEach(function (d) { open[d.getAttribute("data-k")] = 1; });
        faqList.innerHTML = T.items.map(function (it) { return faqItem(it, open[it.key]); }).join("");
        if (fk) { var fs = faqList.querySelector('[data-k="' + fk + '"] > summary'); if (fs) fs.focus({ preventScroll: true }); }
        return;
      }
      faqList.querySelectorAll(".hz8-pcx-faq__item").forEach(function (d) {
        var it = C.faq.items[+d.getAttribute("data-i")], h = fill(it.a), p = d.querySelector("p");
        if (p.__h !== h) { p.innerHTML = h; p.__h = h; }
        d.hidden = !h;
      });
    }

    /* ---- 5. Upptäck fler (karusell, riktiga produktkort) ---- */
    var slot = node("div", "hz8-pcx-more-slot"); host.appendChild(slot);

    /* ---- 6. Kundomdömen (bara riktiga, godkända omdömen) ---- */
    k.mountReviews(slot, C.reviews && C.reviews.h);
    buildMore(slot);

    if (T0 || C.faq) host.appendChild(faq);
    else if (C.auto) {
      host.appendChild(faq);
      faq.hidden = true;
      k.storeFaq(C.goods).then(function (items) {
        if (!items.length) { faq.remove(); return; }
        /* Butikens svar, inte skrivna för just den här produkten. */
        faq.querySelector("h2").textContent = "Allmänna frågor";
        faq.dataset.faq = "store";
        faqList.innerHTML = items.map(faqItem).join("");
        faq.hidden = false;
      });
    }

    /* ---- 7. Relaterade kategorier + kundservice (befintliga noder) ---- */
    var rel = document.querySelector(".related-categories");
    if (rel) {
      host.appendChild(rel);
      HZ8.tidyCategories(rel);
      if (brandA && !rel.querySelector(".hz8-pp-brandlink")) rel.insertAdjacentHTML("beforeend", '<p class="hz8-pp-brandlink"><a href="' + esc(brandA.getAttribute("href")) + '">Alla produkter från ' + esc(brand) + "</a></p>");
    }
    var help = document.querySelector(".hz8-pdp-help"); if (help) host.appendChild(help);
    var native = document.querySelector(".product-page-lists__similar-products"); if (native) native.hidden = true;
    var recent = document.querySelector(".product-page-lists__recently-visited-products"); if (recent) recent.hidden = true;
    var lists = document.querySelector(".product-page-lists"); if (lists) lists.hidden = true;

    /* Granskningsläge (?hz8-factcheck=1): befintliga formuleringar som ska
       faktagranskas markeras i texten. Kunden ser dem aldrig markerade --
       och de lyfts inte till fakta, specifikationer eller nya moduler. */
    function markClaims(root) {
      if (!/[?&]hz8-factcheck=1/.test(location.search) || !C.factcheck) return;
      document.documentElement.classList.add("hz8-factcheck");
      var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), nodes = [], t;
      while ((t = walker.nextNode())) nodes.push(t);
      /* Varje textnod: tidigaste träffen bland alla formuleringar markeras,
         sedan fortsätter sökningen i resten av noden. */
      nodes.forEach(function mark(tn) {
        if (!tn || !tn.parentNode || tn.parentNode.closest("mark")) return;
        var hit = null;
        C.factcheck.forEach(function (fc) { var m = tn.textContent.match(fc.re); if (m && (!hit || m.index < hit.m.index)) hit = { m: m, fc: fc }; });
        if (!hit) return;
        var mid = tn.splitText(hit.m.index), rest = mid.splitText(hit.m[0].length);
        var mk = document.createElement("mark"); mk.className = "hz8-fc"; mk.setAttribute("data-why", hit.fc.why); mk.title = "Faktagranskas: " + hit.fc.why;
        mid.parentNode.insertBefore(mk, mid); mk.appendChild(mid);
        mark(rest);
      });
    }

    function syncAll() { docs = docsNow(); syncSummary(); syncStrains(); syncSpecs(); syncBlocks(); syncFaq(); }
    syncAll();
    var t = 0; HZ8.watch(function () { window.clearTimeout(t); t = window.setTimeout(syncAll, 90); });
    var sel = document.querySelector("#product-variants select");
    if (sel) sel.addEventListener("change", function () { window.setTimeout(syncAll, 80); });
    [600, 1800, 4000].forEach(function (ms) { window.setTimeout(syncAll, ms); });

    /* Karusell "Upptäck fler": små egna produktkort (bild, varumärke,
       namn, riktigt pris) ur produktens vapekategorier, prioritetsordning
       enligt innehållsposten. Bort: aktuell PDP, paketartiklar (alla
       paketroutes i HZ8.packageTable + "N-pack" i namnet), frakt/avgift och
       serier som inte marknadsförs just nu (C.more.exclude, bara i den här
       karusellen -- katalogen ändras inte). Namn med dubbelkodade tecken
       (&amp;amp;) avkodas. */
    function decode(t) { var ta = document.createElement("textarea"), n = 0; t = String(t || ""); while (/&(amp|#\d+|quot|lt|gt);/.test(t) && n++ < 3) { ta.innerHTML = t; t = ta.value; } return t.replace(/\s+/g, " ").trim(); }
    function buildMore(slot) {
      var M = C.more; if (!M) { slot.remove(); return; }
      var packRoutes = {};
      var PT = HZ8.packageTable || {};
      Object.keys(PT).forEach(function (id) { (PT[id].packs || []).forEach(function (p) { packRoutes[pathOf(p.route)] = true; }); });
      var taken = {}; taken[here] = true;
      pagesReady.then(function (pages) {
        pages.forEach(function (p) { taken[pathOf(p.path)] = true; });
        return Promise.all(M.sources.map(function (src) { return HZ8.fetchPage(src, HZ8.categoryCards).catch(function () { return []; }); }));
      }).then(function (groups) {
        var items = collect(groups, M.formats);
        if (items.length >= 2 || !C.auto) return show(items, M.h, M.all);
        /* Inget eget format eller för få varor: butikens bästsäljare. */
        taken = {}; taken[here] = true;
        return k.bestsellerCards().then(function (cards) {
          show(collect([cards], null), "Bästsäljare just nu", { href: "/sv/page/vara-bastsaljare", label: "Alla bästsäljare" });
        });
      }).catch(function () { slot.remove(); });
      function collect(groups, only) {
        var items = [];
        groups.forEach(function (g) {
          var ok = [];
          g.forEach(function (c) {
            var d = HZ8.cardContent(c.html);
            var a = d.querySelector("a[href*='/products/']"), nameEl = d.querySelector(".name"), price = d.querySelector(".price ins") || d.querySelector(".price"), img = d.querySelector("img");
            if (!a || !nameEl || !price) return;
            var href = a.getAttribute("href"), p = pathOf(href), name = decode(nameEl.textContent);
            if (taken[p] || packRoutes[p] || /\b\d+\s*[-‑]?\s*pack\b|paket|frakt|avgift|presentkort/i.test(name)) return;
            if (M.exclude && M.exclude.test(name)) return;
            /* M.formats: bara kort vars format hör till rubriken. Samma
               klassning som seriehubben (81: namn, sedan adress; isolat
               egen typ). Utan typord gäller källkategorins format. */
            if (only) {
              var slug = p.split("/").pop(), key = HZ8.cardTypeOf ? HZ8.cardTypeOf(name) || HZ8.cardTypeOf(slug) : "";
              if (!key && /\b(isolat|isolate)\b/i.test(name + " " + slug)) return;
              if (key && only.indexOf(key) === -1) return;
            }
            taken[p] = true;
            ok.push({ href: href, name: name, brand: decode((d.querySelector(".brand") || {}).textContent), price: decode(price.textContent), img: img ? img.getAttribute("src") || img.getAttribute("data-src") || "" : "" });
          });
          if (M.preferBrand && brand) ok = ok.filter(function (c) { return c.brand === brand; }).concat(ok.filter(function (c) { return c.brand !== brand; }));
          items = items.concat(ok);
        });
        return items.slice(0, M.limit || 10);
      }
      function show(items, title, all) {
        if (items.length < 2) { slot.remove(); return; }
        var sameMaker = brand && items.every(function (it) { return it.brand === brand; });
        HZ8.productShelf(slot, sameMaker ? "Fler från " + brand : title, items, all);
      }
    }
  };

  /* Samma sortlista och produktkort för redaktionella kapitel och
     katalogserier. En separat produkt har en egen länk, aldrig data-value. */
  function sortFrame(host, CS) {
    var esc = HZ8.esc, sa = document.createElement("section");
    sa.className = "hz8-sorts";
    sa.id = "hz8-pcx-strains";
    sa.setAttribute("aria-labelledby", "hz8-pcx-sa-h");
    sa.innerHTML = '<div class="hz8-sorts__head"><h2 id="hz8-pcx-sa-h">' + esc(CS.h) +
      '</h2><div class="hz8-sorts__formats" role="group" aria-label="Visa strains efter format" hidden></div></div>' +
      '<p class="hz8-sorts__lead hz8-visually-hidden" id="hz8-sorts-instructions">' + esc(CS.lead) + '</p>' +
      '<div class="hz8-sorts__line">' + navHtml("hz8-pcx-sa-list", "strains") +
      '<ul class="hz8-sorts__grid" id="hz8-pcx-sa-list" role="list" aria-describedby="hz8-sorts-instructions"></ul></div>';
    host.appendChild(sa);
    var grid = sa.querySelector("ul");
    bindScroller(sa, grid);
    grid.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      var li = e.target.closest("li[data-sort]");
      if (!li) return;
      var next = e.key === "ArrowRight" ? li.nextElementSibling : li.previousElementSibling;
      if (!next) return;
      e.preventDefault();
      (next.querySelector("a") || next).focus();
    });
    return sa;
  }
  function sortCard(s, img, route, pdf) {
    var esc = HZ8.esc, name = esc(s.name), format = s.fmt ? esc(s.fmt) + " · " : "";
    var stock = esc(s.meta || "") || (s.ok === null ? "" : s.ok ? "I lager" : "Slutsåld");
    var tag = route ? "a" : "span";
    var who = (s.fmt ? esc(s.fmt) + " " : "") + name;
    var doc = pdf ? '<a class="hz8-sorts__pdf" href="' + esc(pdf) + '" target="_blank" rel="noopener" aria-label="Labbrapport för ' +
      who + ' (PDF, öppnas i ny flik)">Labbrapport' + ICONS.ext + '</a>' : "";
    return '<li tabindex="-1" data-sort="' + esc(s.id) + '"><' + tag + ' class="hz8-sorts__pick"' +
      (route ? ' href="' + esc(route) + '"' + (s.path ? ' aria-label="Visa ' + who + '"' :
        ' data-value="' + esc(s.id) + '" aria-label="Välj ' + who + ' i köpdelen"') : "") + '>' +
      '<span class="hz8-sorts__image' + (img ? '"><img loading="lazy" decoding="async" alt="" width="180" height="180" src="' + esc(img) + '">' : ' is-empty"><span aria-hidden="true">' + name + "</span>") + "</span>" +
      '<span class="hz8-sorts__name">' + name + '</span></' + tag + '>' +
      '<span class="hz8-sorts__meta"><span class="hz8-sorts__' + (s.path ? "price" : "stock" + (s.ok === false ? " is-out" : "")) + '">' + format + stock + '</span>' + doc + '</span></li>';
  }
  HZ8.productShelf = function (slot, title, items, all) {
    var esc = HZ8.esc, sec = document.createElement("section");
    sec.className = "hz8-pcx hz8-pcx-more";
    sec.id = "liknande"; sec.setAttribute("aria-labelledby", "hz8-pcx-more-h"); sec.setAttribute("data-hz8-ms-rail", "");
    sec.innerHTML = '<div class="hz8-pcx-more__head"><h2 id="hz8-pcx-more-h">' + esc(title) + "</h2>" + navHtml("hz8-pcx-more-list", "produkter") +
      (all ? '<a class="hz8-pcx-more__all" href="' + esc(HZ8.link(all.href)) + '">' + esc(all.label) + "</a>" : "") + "</div>" +
      '<ul class="hz8-pcx-more__list" id="hz8-pcx-more-list" role="list">' + items.map(function (it) {
        return '<li><a class="hz8-pcx-more__card" href="' + esc(it.href) + '">' +
          '<span class="hz8-pcx-more__img">' + (it.img ? '<img src="' + esc(it.img) + '" alt="" width="180" height="180" loading="lazy" decoding="async">' : "") + "</span>" +
          '<span class="hz8-pcx-more__txt"><span class="hz8-pcx-more__name">' + esc(it.name) + '</span><span class="hz8-pcx-more__brand">' + esc(it.brand) + '</span><span class="hz8-pcx-more__price">' + esc(it.price) + "</span></span>" +
          '<span class="hz8-pcx-more__go" aria-hidden="true">' + ICONS.next + "</span></a></li>";
      }).join("") + "</ul>";
    slot.replaceWith(sec);
    bindScroller(sec, sec.querySelector(".hz8-pcx-more__list"));
    return sec;
  };

  HZ8.catalogueSorts = function (host, pages) {
    var sa = sortFrame(host, { h: "Strains och analys", lead: "Varje strain har en egen produktsida." });
    var grid = sa.querySelector("ul");
    grid.innerHTML = pages.map(function (p) { return sortCard(p, p.img, p.href, ""); }).join("");
    Array.prototype.forEach.call(grid.children, function (li, i) {
      if (!pages[i].current) return;
      li.querySelector(".hz8-sorts__pick").setAttribute("aria-current", "page");
      grid.scrollLeft += li.getBoundingClientRect().left - grid.getBoundingClientRect().left - (grid.clientWidth - li.offsetWidth) / 2;
    });
    scrollSync(sa);
    return sa;
  };

  /* Relaterade kategorier: samma namn visas en gång, även när två
     kategorier i admin har samma namn (den först listade behålls, den
     andra ligger kvar i DOM). Förkortade serienamn skrivs ut med
     katalogkartans serienamn. Inga adresser ändras. */
  HZ8.tidyCategories = function (rel) {
    var seen = {}, plain = function (t) { return t.toLowerCase().replace(/[^a-z0-9åäö]/g, ""); };
    rel.querySelectorAll("a[href]").forEach(function (a) {
      var t = a.textContent.replace(/\s+/g, " ").trim(), c = HZ8.catalog && HZ8.catalog.contextFor(a.href);
      if (c && c.type === "combo" && c.series && c.format && /^ms\b/i.test(t) && plain(t).indexOf(plain(c.series.name)) === -1) t = c.series.name + " " + t.replace(/^ms\s+/i, "");
      else if (/^ms\s/i.test(t) && /magic sauce/i.test(rel.textContent)) t = "Magic Sauce " + t.replace(/^ms\s+/i, "");
      if (a.textContent.trim() !== t) a.textContent = t;
      var box = a.closest(".tag") || a, key = plain(t);
      if (seen[key]) box.hidden = true;
      seen[key] = true;
    });
  };

  /* ---- delad svepbar lista: pilar i rubriken, avstängda vid kanterna,
     dolda utan overflow; tangentbord via vanliga knappar + Tab ---- */
  function navHtml(listId, what) {
    return '<div class="hz8-pcx-nav" role="group" aria-label="Bläddra bland ' + what + '" hidden>' +
      '<button type="button" class="hz8-pcx-nav__btn" data-dir="-1" aria-controls="' + listId + '" aria-label="Föregående">' + ICONS.prev + "</button>" +
      '<button type="button" class="hz8-pcx-nav__btn" data-dir="1" aria-controls="' + listId + '" aria-label="Nästa">' + ICONS.next + "</button></div>";
  }
  function scrollSync(sec) {
    var list = sec.querySelector("[role=list]"), nav = sec.querySelector(".hz8-pcx-nav");
    if (!list || !nav) return;
    var max = list.scrollWidth - list.clientWidth;
    nav.hidden = max <= 2;
    var b = nav.querySelectorAll("button");
    b[0].disabled = list.scrollLeft <= 2; b[1].disabled = list.scrollLeft >= max - 2;
  }
  function bindScroller(sec, list) {
    var nav = sec.querySelector(".hz8-pcx-nav"); if (!nav) return;
    nav.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b || b.disabled || !list.clientWidth) return;
      var li = list.querySelector("li"), step = li ? li.getBoundingClientRect().width + (parseFloat(getComputedStyle(list).columnGap) || 0) : list.clientWidth * .8;
      if (!step) return;
      var per = Math.max(1, Math.floor((list.clientWidth + 1) / step) - 1);
      // Räkna från första bilden så att avrundning inte byggs på vid varje tryck.
      var index = Math.round(list.scrollLeft / step) + Number(b.dataset.dir) * per;
      list.scrollTo({ left: Math.round(index * step), behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    });
    var r = 0, later = function () { if (!r) r = window.requestAnimationFrame(function () { r = 0; scrollSync(sec); }); };
    list.addEventListener("scroll", later, { passive: true });
    window.addEventListener("resize", later, { passive: true });
    window.setTimeout(later, 500);
  }

  var SV = ' viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"';
  var ICONS = {
    pen: "<svg" + SV + ' width="30" height="30" stroke-width="1.3"><path d="M16.5 3.5l4 4L9 19l-4.5.5L5 15z"/><path d="M14 6l4 4M5 15l4 4"/></svg>',
    drop: "<svg" + SV + ' width="30" height="30" stroke-width="1.3"><path d="M12 3.5c3 3.6 5.5 6.8 5.5 10a5.5 5.5 0 0 1-11 0c0-3.2 2.5-6.4 5.5-10z"/></svg>',
    shop: "<svg" + SV + ' width="30" height="30" stroke-width="1.3"><path d="M4 9.5V20h16V9.5M3 9.5l1.6-5h14.8l1.6 5zM3 9.5a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0M10 20v-5h4v5"/></svg>',
    leaf: "<svg" + SV + ' width="30" height="30" stroke-width="1.3"><path d="M5 19C5 10 10 5 20 4c0 9-5 15-15 15zM5 19l8-8"/></svg>',
    bud: "<svg" + SV + ' width="30" height="30" stroke-width="1.3"><path d="M12 20.5v-5"/><path d="M12 15.5c-3.2 0-5.5-2.4-5.5-5.6 0-2.6 2.2-5.5 5.5-6.9 3.3 1.4 5.5 4.3 5.5 6.9 0 3.2-2.3 5.6-5.5 5.6z"/><path d="M12 15.5c-1.4-2.4-1.6-5.6 0-9.4M12 15.5c1.4-2.4 1.6-5.6 0-9.4"/></svg>',
    scale: "<svg" + SV + ' width="30" height="30" stroke-width="1.3"><path d="M5.5 8.5h13l1.8 11.5H3.7z"/><path d="M9.5 8.5a2.5 2.5 0 1 1 5 0"/><path d="M9.6 15.6h4.8"/></svg>',
    doc: "<svg" + SV + ' width="22" height="22" stroke-width="1.4"><path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h7M9 15.5h7"/></svg>',
    ext: "<svg" + SV + ' width="16" height="16" stroke-width="1.6"><path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/></svg>',
    prev: "<svg" + SV + ' width="18" height="18" stroke-width="1.7"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
    next: "<svg" + SV + ' width="18" height="18" stroke-width="1.7"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
  };
})();
