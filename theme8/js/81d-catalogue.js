/* Varumärkes- och ämnessidor. Samma kort, lagerkälla och prisordning
   som kategorierna. Inga filter förrän hela underlaget är tillgängligt. */
(function () {
  "use strict";
  var HZ8 = window.HZ8;
  var formats = { vapes:"Vapes", carts:"Carts", buds:"Buds", hasch:"Hasch",
    prerolls:"Pre-rolls", liquid:"Refillvätska", isolat:"Isolat", battery:"Batterier", kit:"Startpaket", pack:"Flerpack", other:"Övrigt" };
  var sorts = { "":"Standard", price_low:"Lägsta pris", price_high:"Högsta pris", name_a:"Namn A–Ö", name_z:"Namn Ö–A" };
  var series = [
    { name:"Magic Sauce", slug:"magic-sauce", pattern:/\bmagic[ -]sauce\b|^ms(?:50)?-/i, scene:"coastal-guide/sunset.webp" },
    { name:"D10", slug:"d10-1", pattern:/\bd10\b/i, scene:"coastal-guide/slope.webp" }
  ];
  var labels = { series:"Serie", format:"Format", subject:"På etiketten", maker:"Varumärke", stock:"Lager" };
  var marks = ["CBD", "CBN", "CBN+", "CBG9", "CBG", "H4CBD", "THC-V", "THCbA", "THCB"];
  var slider = '<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M2 7h6m6 0h8M2 17h10m6 0h4"/><circle cx="11" cy="7" r="3"/><circle cx="15" cy="17" r="3"/></svg>';

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  }
  function button(cls,text) {
    var node = el("button", cls, text); node.type = "button"; return node;
  }
  function read(card) {
    var tpl = el("template"); tpl.innerHTML = card.html;
    var doc = tpl.content, link = doc.querySelector('a[href*="/products/"]');
    var title = doc.querySelector(".name"), brand = doc.querySelector(".brand"), img = doc.querySelector("img");
    if (!link || !title) throw new Error("Ofullständigt produktkort");
    var path = card.path || HZ8.path(link.getAttribute("href")).split("?")[0].replace(/\/\d+$/, "");
    var name = card.product || title.textContent.trim();
    var slug = path.split("/").pop();
    var type = /\bstartpaket\b/i.test(name) ? "kit" :
      /\b(eliquid|e-liquid|refillvätska|10ml)\b/i.test(slug) ? "liquid" :
      HZ8.cardTypeOf(name) || HZ8.cardTypeOf(slug);
    if (!type && /\bbatter(i|y)\b/i.test(name + " " + slug)) type = "battery";
    if (!type && /\bisolat[e]?\b/i.test(name)) type = "isolat";
    /* Variantkort visar produktnamnet på varumärkets rad (04). */
    var maker = brand ? (brand.getAttribute("data-hz8-brand") || brand.textContent).trim() : "";
    /* En variant ligger bara i sitt eget format, aldrig i syskonens. */
    var own = card.variant && (card.variant.format || (!type && card.variant.kind));
    if (own) type = own;
    var s = series.find(function (def) { return def.pattern.test(slug) || def.pattern.test(name); });
    var tokens = name.toUpperCase().replace(/THC[ -]?V\b/g,"THC-V").match(/\b(?:H4CBD|CBD|CBN|CBG9?|THC-V|THCBA|THCB)\b\+?/g) || [];
    return { html:card.html, path:path, name:name, slug:slug, format:[type || "other"], series:s ? [s.name] : [],
      subject:marks.filter(function (m) { return tokens.includes(m.toUpperCase()); }),
      maker:maker ? [maker] : [],
      image:img && (img.getAttribute("data-src") || img.getAttribute("src")), variant:card.variant };
  }
  function classify(entry) {
    /* På blandbara blomsidor avgör det riktiga variantfältet Typ.
       Utgå aldrig från att 5 g betyder både buds och hasch. */
    if (/\b\d+\s*-?\s*pack\b/i.test(entry.name)) {
      entry.format = entry.format[0] === "other" ? ["pack"] : entry.format.concat("pack");
    }
    if (entry.format[0] !== "other" || !/\b5\s*(?:g|gram)\b/i.test(entry.name)) return entry;
    return HZ8.productState(entry.path).then(function (state) {
      entry.mixed = state.variantList.filter(function (v) { return v.format || v.kind; });
      if (entry.mixed.length) entry.format = Array.from(new Set(entry.mixed.map(function (v) { return v.format || v.kind; })));
      return entry;
    }).catch(function () { return entry; });
  }
  function seriesLinks(rows, hero) {
    var row = el("nav","hz8-label-series");
    row.setAttribute("aria-label","Serier från Magic Farmers");
    series.forEach(function (def) {
      var items = rows.filter(function (r) { return r.series.includes(def.name) && !/pack|kollektion|startpaket/.test(r.slug); });
      if (!items.length) return;
      var names = Object.keys(formats).filter(function (k) {
        return k !== "other" && items.some(function (r) { return r.format.includes(k); });
      }).map(function (k) { return formats[k]; });
      var a = el("a"), text = el("span"), bg = el("img","hz8-scene"), arrow = el("i");
      a.href = HZ8.link("/sv/categories/" + def.slug);
      bg.alt = ""; bg.src = (window.HZ8_ASSET_BASE || "") + def.scene;
      text.append(el("b","",def.name), el("small","",names.map(function (n) { return n.replace("Pre-rolls","Pre‑rolls"); }).join(" · ")));
      arrow.setAttribute("aria-hidden","true");
      arrow.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>';
      a.append(bg,text,arrow);
      var used = new Set();
      ["buds","hasch","vapes"].forEach(function (key) {
        if (used.size >= 2) return;
        var item = items.find(function (r) { return r.image && r.format.includes(key) && !used.has(r.image); });
        if (!item) return;
        used.add(item.image);
        var im = el("img","hz8-packshot"); im.alt = ""; im.src = item.image;
        im.onerror = function () { im.remove(); }; a.appendChild(im);
      });
      row.appendChild(a);
    });
    if (row.children.length) { hero.after(row); hero.classList.add("hz8-has-series"); }
  }

  function catalogue(rows, opts) {
    if (!rows.length) return null;
    var section = el("section","hz8-catalogue");
    section.id = opts.cbd ? "hz8-sh-nav" : "hz8-label-results";
    section.tabIndex = -1;
    section.setAttribute("aria-labelledby","hz8-inventory-title");
    var heading = el("div","hz8-inv-heading"), title = el("h2","",opts.title);
    title.id = "hz8-inventory-title";
    var status = el("span","hz8-inv-count"); status.setAttribute("role","status");
    var trigger = button("hz8-inv-open");
    trigger.innerHTML = slider + '<span>Filter<span> &amp; sortera</span></span><b hidden></b>';
    trigger.setAttribute("aria-haspopup","dialog");
    heading.append(title,status,trigger);
    var chips = el("div","hz8-inv-tags"), grid = el("div","hz8-inv-grid");
    var empty = el("div","hz8-inv-empty"), reset = button("","Rensa filter");
    empty.append(el("p","","Inga produkter matchar dina val."),reset);
    section.append(heading);
    var state, controls = [], options = {}, stockReady = false;
    function values(key) {
      return Array.from(new Set(rows.flatMap(function (r) { return r[key]; })));
    }
    function add(key, picks) {
      if (picks.length > 1 || (picks.length && key !== "format" && rows.some(function (r) { return !r[key].length; }))) {
        options[key] = picks;
      }
    }
    if (opts.mf) add("series", values("series").sort().reverse());
    add("format",Object.keys(formats).filter(function (k) { return rows.some(function (r) { return r.format.includes(k); }); }));
    if (!opts.cbd && !opts.buds) add("subject",marks.filter(function (s) { return rows.some(function (r) { return r.subject.includes(s); }); }));
    if (opts.cbd || opts.buds) add("maker",values("maker").sort());
    options.stock = ["I lager"];
    function label(k,v) { return k === "format" ? formats[v] : v; }
    function fresh() {
      var o = {order:""}; Object.keys(options).forEach(function (k) { o[k]=[]; }); return o;
    }
    function load() {
      var params = new URLSearchParams(location.search), o = fresh();
      Object.keys(options).forEach(function (k) {
        o[k] = options[k].filter(function (v) { return params.getAll("hz-" + k).includes(v); });
      });
      var order = params.get("hz-order"); if (Object.prototype.hasOwnProperty.call(sorts, order)) o.order = order;
      return o;
    }
    function save() {
      var u = new URL(location.href);
      Object.keys(options).forEach(function (k) {
        u.searchParams.delete("hz-" + k);
        state[k].forEach(function (v) { u.searchParams.append("hz-" + k,v); });
      });
      if (state.order) u.searchParams.set("hz-order",state.order); else u.searchParams.delete("hz-order");
      if (u.href !== location.href) history.pushState(history.state,"",u.href);
    }
    function match(row, q) {
      return Object.keys(options).every(function (key) {
        if (!q[key].length) return true;
        if (key === "stock") {
          if (!stockReady) return true;
          if (row.variant) return row.variant.orderable;
          if (row.mixed && row.mixed.length) return row.mixed.some(function (v) {
            return v.orderable && (!q.format || !q.format.length || q.format.includes(v.format || v.kind));
          });
          return row.available;
        }
        return q[key].some(function (v) { return row[key].includes(v); });
      });
    }
    function results(q) { return rows.filter(function (r) { return match(r,q); }); }
    function apply(q, write) {
      state = q;
      var picked = results(state);
      var ordered = HZ8.categoryInventory.sort(picked,state.order);
      if (!ordered) { state.order = ""; ordered = picked; }
      var fragment = document.createDocumentFragment();
      ordered.forEach(function (r,i) {
        if (!r.cell) {
          r.cell = el("div"); r.cell.appendChild(HZ8.cardContent(r.html,i>=4));
          HZ8.enhanceCards(r.cell);
        }
        fragment.appendChild(r.cell);
      });
      grid.replaceChildren(fragment);
      empty.hidden = !!ordered.length;
      var count = HZ8.countLabel(ordered.length);
      status.textContent = count;
      var active = 0;
      chips.replaceChildren();
      function tag(text,remove) {
        var chip = button("",text + " ×"); chip.setAttribute("aria-label","Ta bort " + text);
        chip.onclick = function () { remove(); apply(state,true); trigger.focus({preventScroll:true}); };
        chips.appendChild(chip);
      }
      Object.keys(options).forEach(function (k) {
        state[k].forEach(function (v) {
          active++;
          tag(label(k,v), function () { state[k] = state[k].filter(function (x) { return x !== v; }); });
        });
      });
      if (state.order) tag(sorts[state.order],function () { state.order = ""; });
      if (chips.childElementCount > 1) {
        var clear = button("hz8-inv-clear","Rensa alla"); clear.onclick = reset.onclick; chips.appendChild(clear);
      }
      trigger.setAttribute("aria-label","Filter & sortera, " + count);
      trigger.lastChild.textContent = active; trigger.lastChild.hidden = !active;
      controls.forEach(function (item) { item.sync(); });
      if (write) save();
    }
    function rail(cls, keys, choices) {
      if (!choices.length) return;
      var bar = el("div","hz8-inv-rail " + cls);
      bar.setAttribute("role","group"); bar.setAttribute("aria-label",keys.length > 1 ? "Serier och innehåll" : labels[keys[0]]);
      [["","Alla"]].concat(choices).forEach(function (choice) {
        var key = choice[0], val = choice[1], b = button("",label(key,val));
        if (key === "subject" && val === "CBD" && rows.every(function (r) { return !r.subject.includes("CBD") || r.subject.includes("CBN"); })) b.textContent = "CBD + CBN";
        b.onclick = function () {
          var pressed = key && b.getAttribute("aria-pressed") === "true";
          (key ? keys : Object.keys(options)).forEach(function (k) { if (state[k]) state[k]=[]; });
          if (key && !pressed) state[key] = [val];
          apply(state,true);
          var offset = b.getBoundingClientRect().left - bar.getBoundingClientRect().left;
          if (offset < 0 || offset+b.offsetWidth>bar.clientWidth) bar.scrollLeft += offset + (b.offsetWidth-bar.clientWidth)/2;
        };
        controls.push({sync:function () {
          var on = key ? state[key].includes(val) : !Object.keys(options).some(function (k) { return state[k] && state[k].length; });
          b.setAttribute("aria-pressed",String(on));
        }});
        bar.appendChild(b);
      });
      section.appendChild(bar);
    }
    if (opts.mf && options.series) {
      rail("hz8-inv-by-label",["series","subject"],["series","subject"].flatMap(function (k) {
        return (options[k] || []).map(function (v) { return [k,v]; });
      }));
    }
    if (!options.format && options.subject && !opts.mf) rail("",["subject"],options.subject.map(function (v) { return ["subject",v]; }));
    if (options.format) rail(opts.mf && options.series ? "hz8-inv-phone" : "",["format"],options.format.map(function (k) { return ["format",k]; }));
    section.append(chips,empty,grid);
    reset.onclick = function () { apply(fresh(),true); trigger.focus({preventScroll:true}); };

    var modal = el("dialog","hz8-inv-dialog"), form = el("form"), panel = el("div","hz8-inv-body");
    modal.setAttribute("aria-labelledby","hz8-inv-title"); modal.id="hz8-inv-filters";
    trigger.setAttribute("aria-controls",modal.id);
    var head = el("div","hz8-inv-head"), close = button("","×");
    close.setAttribute("aria-label","Stäng filter");
    head.append(el("h3","","Filter & sortera"),close); head.firstChild.id="hz8-inv-title";
    var sort = el("select"), sortLabel = el("label","hz8-inv-sort","Sortera efter");
    Object.keys(sorts).forEach(function (k) { sort.add(new Option(sorts[k],k)); });
    sortLabel.appendChild(sort); panel.appendChild(sortLabel);
    var fields = [], stockField;
    Object.keys(options).forEach(function (k) {
      var group = el("fieldset");
      group.appendChild(el("legend","",labels[k]));
      options[k].forEach(function (v) {
        var opt = el("label"), input = el("input");
        input.type="checkbox"; input.name=k; input.value=v;
        var n = el("small"); n.setAttribute("aria-hidden","true");
        opt.append(input,el("span","",label(k,v)),n);
        fields.push({input:input,n:n,key:k,value:v});
        group.appendChild(opt);
      });
      if (k === "stock") { stockField = group; group.disabled=true; }
      panel.appendChild(group);
    });
    var foot = el("div","hz8-inv-foot"), submit = el("button"), clearAll = button("","Rensa alla");
    submit.type = "submit"; submit.setAttribute("aria-live","polite"); foot.append(clearAll,submit);
    form.append(head,panel,foot); modal.appendChild(form); section.appendChild(modal);
    function draft() {
      var q = fresh(); q.order = sort.value;
      fields.forEach(function (f) { if (f.input.checked && !f.input.disabled) q[f.key].push(f.value); });
      return q;
    }
    function update() {
      var q = draft(), total = results(q).length;
      submit.textContent = total ? "Visa " + HZ8.countLabel(total) : "Inga träffar";
      submit.disabled = !total;
      fields.forEach(function (f) {
        var check = Object.assign({},q); check[f.key] = [f.value];
        var n = results(check).length;
        f.n.textContent = f.key === "stock" && !stockReady ? "…" : n;
        f.input.disabled = !n && !f.input.checked;
      });
    }
    function populate(q) {
      fields.forEach(function (f) { f.input.disabled = false; f.input.checked = q[f.key].includes(f.value); });
      sort.value=q.order; update();
    }
    var stockJob;
    function ensureStock() {
      if (stockJob) return stockJob;
      stockJob = HZ8.categoryInventory.load(location.pathname + "?filters=smart-filter_in-stock").then(function (list) {
        var paths = new Set(list.map(function (card) { return read(card).path; }));
        rows.forEach(function (row) { row.available = paths.has(row.path); });
        stockReady = true; stockField.disabled = false;
        update();
      }).catch(function () {
        stockField.hidden=true; state.stock=[];
        stockField.querySelector("input").checked = false;
        if (modal.open) populate(state);
      });
      return stockJob;
    }
    trigger.onclick = function () { populate(state); modal.showModal(); panel.scrollTop = 0; ensureStock(); };
    form.onchange = update;
    clearAll.onclick = function () { populate(fresh()); };
    form.onsubmit = function (e) { e.preventDefault(); if (!submit.disabled) { apply(draft(),true); modal.close(); } };
    close.onclick = function () { modal.close(); };
    modal.onclick = function (e) { if (e.target === modal) modal.close(); };
    modal.onclose = function () { trigger.focus({preventScroll:true}); };
    function restore() {
      state = load();
      if (state.stock.length && !stockReady) ensureStock().then(function () { apply(state,false); });
      else apply(state,false);
    }
    restore();
    window.addEventListener("popstate",function () { if (section.isConnected) { if (modal.open) modal.close(); restore(); } });
    return section;
  }

  function mountBrand(o) {
    var native = o.grid.closest("section");
    if (!native || !native.contains(o.shelf) || !window.HTMLDialogElement) return;
    var mf = o.path === "/sv/brand/magic-farmers";
    HZ8.categoryInventory.load(o.path).then(function (cards) {
      cards = cards.filter(function (c) { return !HZ8.variantCards.isPackageCard(c.html); });
      var rows = cards.map(read);
      if (o.buds) rows = rows.filter(function (r) {
        return HZ8.isCbdBud(r.name,r.path,r.maker[0] || "");
      }).map(function (r) { r.format = ["buds"]; return r; });
      /* Ett kort per strain, samma regel och ordning som kategorierna.
         Kan en produkts val inte läsas ligger dess vanliga kort kvar.
         CBD-buds visar produkter, inte strains. */
      var shown = o.buds ? null : HZ8.variantCards.expand(cards).then(function (list) {
        return Promise.all(HZ8.variantCards.settle(list,"").map(read).map(classify));
      });
      return Promise.all([Promise.all(rows.map(classify)), shown]);
    }).then(function (both) {
      var products = both[0], rows = both[1] || products;
      if (!o.grid.isConnected || !o.hero.isConnected || !rows.length || location.pathname.replace(/\/$/,"") !== o.path) return;
      var view = catalogue(rows,{ title:o.buds ? "Alla sorter" : "Hela sortimentet", mf:mf, buds:o.buds });
      if (!view) return;
      if (mf) seriesLinks(products,o.hero);
      if (o.buds && o.shelf.querySelector("a")) {
        var back = o.shelf.querySelector("a").cloneNode(true);
        back.className="hz8-inv-back"; view.appendChild(back);
      }
      native.before(view);
      native.classList.add("hz8-inv-original");
      o.shelf.hidden = true;
    }).catch(function () {
      /* En ofullständig katalog får aldrig ersätta butikens egna sidlänkar. */
    });
  }

  function cbd(byFormat) {
    if (!window.HTMLDialogElement) return null;
    var rows = [];
    var keys = Object.keys(byFormat);
    ["buds","hasch","carts","vapes"].concat(keys).forEach(function (k, i, all) {
      if (all.indexOf(k) !== i) return;
      (byFormat[k] || []).forEach(function (card) {
        var r = read(card);
        r.format = [k]; rows.push(r);
      });
    });
    return catalogue(rows,{cbd:true,title:"Produkter med CBD"});
  }
  HZ8.labelCatalogue = {brand:mountBrand, cbd:cbd};
})();
