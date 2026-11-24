(function () {
  "use strict";

  /* Godkänd kategorilista (från uppdraget, inte nyehandels nuvarande
     mega-meny) -- hrefs är VERIFIERADE riktiga Nyehandel-kategorisidor
     (kontrollerade live 2026-09-22 mot hazeyse.nyehandel.se), inte
     gissade. Dropdown-innehållet byggs av DROPDOWN_CONTENT nedan.

     KORRIGERING 2026-09-24: CBD-triggerns/CTA:ns mål bytt från
     "cbd-group" (en 2-produkters VARUMÄRKES-sida, "CBD Group" --
     bekräftat i Vapes egen Varumärke-filterfacett, inte en CBD-hubb)
     till "h4cbd" (29 produkter, den riktiga, största konsoliderade
     CBD-hubben på plattformen). Se DROPDOWN_CONTENT.cbd för samma
     korrigering i undersidorna.

     "Bästsäljare" tillagd som egen huvudlänk (uppdrag 2026-09-24 §9)
     -- pekar på nyehandels EGNA, riktiga, merchant-kurerade
     "Våra bästsäljare"-sida (verifierad live, ~45 riktiga produkter),
     inte en gissad/konstruerad lista. */
  var CATEGORIES = [
    { label: "Alla produkter", href: "https://hazeyse.nyehandel.se/sv/categories/alla-produkter", dropdown: false },
    { label: "Bästsäljare", href: "https://hazeyse.nyehandel.se/sv/page/vara-bastsaljare", dropdown: false },
    { label: "Vapes", href: "https://hazeyse.nyehandel.se/sv/categories/alla-vapes", dropdown: true },
    { label: "Buds", href: "https://hazeyse.nyehandel.se/sv/categories/blommor-buds", dropdown: true },
    { label: "Hasch", href: "https://hazeyse.nyehandel.se/sv/categories/hasch", dropdown: true },
    /* TASK 02 (2026-11-12): toppnivån heter "Cannabinoider" i headern och
       mobilmenyn (navLabel) och är en knapp, eftersom ingen samlad
       cannabinoidsida finns (/sv/categories/cannabinoider = 404). label/href
       är oförändrade för övriga konsumenter (tom minicart, sökytans
       genvägar, kategorisidornas grupprälsar): de visar fortfarande "CBD"
       -> CBD-kategorin. Panelinnehållet = HEADER_PANELS.cbd nedan. */
    { label: "CBD", navLabel: "Cannabinoider", key: "cbd", button: true, href: "https://hazeyse.nyehandel.se/sv/categories/cbd", dropdown: true },
    { label: "Kampanjer", href: "https://hazeyse.nyehandel.se/sv/page/kampanjer", dropdown: false, campaign: true }
  ];

  /* ============ Entré-animation ============
     Ordning matchar samma order:-värden headern redan använder i CSS
     (hamburgare=0, logga=1, nav/mobil-sök-trigger=2, sök=3, konto=4,
     varukorg=5) -- ren vänster-till-höger-stagger, inget hittepå. */
  var ANIM_ITEM_SELECTORS = [
    ".hamburger",
    ".brand.header-logo a",
    ".hz8-header-nav",
    "#mobile-search-trigger",
    "#search-container",
    ".account-button",
    ".basket-icon"
  ];
  var ANIM_BASE_DELAY = 420; // ms -- inom kravet 400-500ms efter start
  var ANIM_STAGGER = 50;     // ms -- inom kravet 45-70ms
  var ANIM_SAFETY_TIMEOUT = 1600; // ms -- gott om marginal över ~950ms total animation

  /* Semi-sticky header (2026-10-16). Samma bubbla och material hela
     tiden -- scrollen styr bara om den syns:
     - inom TOP_ZONE från toppen syns den alltid;
     - döljs först efter HIDE_AFTER sammanhängande px nedåt bortom
       TOP_ZONE, kommer tillbaka efter SHOW_AFTER sammanhängande px uppåt;
     - riktningsbyte nollställer den ackumulerade rörelsen (inget fladder);
     - ett hopp större än JUMP i en bildruta (ankare, återställd scroll)
       räknas inte som en rörelse. */
  var TOP_ZONE = 180;   // px
  var HIDE_AFTER = 108; // px nedåt (2026-10-21: 96-120)
  var SHOW_AFTER = 28;  // px uppåt (24-32)
  var JUMP = 320;       // px per bildruta
  /* Materiallägen: sektioner där headern ska vara mörk (varmvitt innehåll
     på olivglas). Allt annat = ljust (fallback). Sektioner kan också
     sätta data-hz8-tone="light|dark|photo" själva. photo = mörkt läge. */
  var TONE_SECTIONS = [
    ["[data-hz8-tone]", null],
    [".hz8-hero", "photo"],                          // startsidans hero (10-hero.js)
    [".hz8-rv", "photo"],                            // omdömen: mörk olivbotten + miljöplåt (55-reviews)
    ["html.hz8-series-hub .hz8-cat-hero", "dark"],   // seriehubbens masthead (81-series-hub)
    [".hz8-svc-mast--photo, .hz8-svc-mast--band", "photo"], // servicesidornas foto-/olivmasthead (89-service)
    [".hz8-footer", "dark"]                          // footern (läses, ändras inte)
  ];

  /* Låst synlig: sök (fokus eller öppna förslag), dropdown, mobilmeny,
     varukorg, fokus i headern, pekaren över headern, kategorisidans
     öppna filterpanel, scroll-lås (dialog/overlay). */
  var pointerIn = false;
  function headerLocked(header) {
    var a = document.activeElement;
    var drop = header.querySelector(".store-search__dropdown");
    return !!(
      pointerIn ||
      (a && a !== document.body && header.contains(a)) ||
      document.body.classList.contains("hz8-scroll-locked") ||
      header.querySelector(".hz8-header-nav .is-open") ||
      (drop && drop.getClientRects().length) ||
      document.querySelector("#hz8MobileDrawer.is-open, .hz8-msearch.is-open, #hz8DesktopSearch.is-open, #cart-side-wrap.is-active, .upselling-sidebar__container.is-active, .hz8-pdock.is-open")
    );
  }
  function initHeaderScroll(header) {
    var html = document.documentElement;
    var lastY = Math.max(0, window.scrollY), acc = 0, dir = 0, hidden = false, ticking = false;
    function setHidden(h) {
      if (h === hidden) return;
      hidden = h;
      html.classList.toggle("hz8-header-hidden", h);
    }
    /* Headerns synliga underkant (för fasta element under den, t.ex.
       kategorisidans verktygsrad). Mäts i vila; ändras bara vid resize. */
    function syncReserve() {
      var m = header.querySelector(".main");
      if (m) html.style.setProperty("--hz8-header-reserve", Math.round(m.offsetTop + m.offsetHeight) + "px");
    }
    function sync() {
      ticking = false;
      var y = Math.max(0, window.scrollY), dy = y - lastY;
      lastY = y;
      if (y <= TOP_ZONE || headerLocked(header) || Math.abs(dy) > JUMP) { acc = 0; dir = 0; setHidden(false); return; }
      var d = dy > 0 ? 1 : dy < 0 ? -1 : 0;
      if (!d) return;
      if (d !== dir) { dir = d; acc = 0; }
      acc += Math.abs(dy);
      if (d > 0 && !hidden && acc >= HIDE_AFTER) { setHidden(true); acc = 0; }
      else if (d < 0 && hidden && acc >= SHOW_AFTER) { setHidden(false); acc = 0; }
    }
    function schedule() { if (!ticking) { ticking = true; window.requestAnimationFrame(sync); } }
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", function () { window.requestAnimationFrame(function () { syncReserve(); sync(); }); }, { passive: true });
    /* Fokus i headern (Tab) eller en öppnad meny/sök/varukorg visar den
       direkt och kräver en ny nedåtrörelse innan den får döljas igen. */
    header.addEventListener("focusin", function () { acc = 0; dir = 0; setHidden(false); });
    /* Mus/penna över headern = interaktion pågår (aldrig touch: där är
       pekaren kvar efter ett tryck). */
    header.addEventListener("pointerenter", function (e) { if (e.pointerType !== "touch") pointerIn = true; });
    header.addEventListener("pointerleave", function () { pointerIn = false; });
    var raf = 0;
    new MutationObserver(function () {
      if (raf) return;
      raf = window.requestAnimationFrame(function () { raf = 0; if (headerLocked(header)) { acc = 0; dir = 0; setHidden(false); } });
    }).observe(document.body, { attributes: true, subtree: true, attributeFilter: ["class"] });
    syncReserve();
    sync();
  }
  /* Materialläge efter sektionen under headerns mittlinje: en
     IntersectionObserver med en 1 px hög mätlinje i headerns höjd. Ingen
     pixelanalys, ingen scrollloop. Fallback = ljust. */
  function initHeaderTone(header) {
    header.setAttribute("data-hz8-tone", "light");
    if (!("IntersectionObserver" in window)) return;
    var active = new Set(), io = null, tracked = new Set();
    function toneOf(el) {
      var t = el.getAttribute("data-hz8-tone");
      if (!t) for (var i = 1; i < TONE_SECTIONS.length; i++) if (el.matches(TONE_SECTIONS[i][0])) { t = TONE_SECTIONS[i][1]; break; }
      return t === "dark" || t === "photo" ? "dark" : "light";
    }
    function apply() {
      var tone = "light", best = -Infinity;
      active.forEach(function (el) { var top = el.getBoundingClientRect().top; if (top > best) { best = top; tone = toneOf(el); } });
      if (header.getAttribute("data-hz8-tone") !== tone) header.setAttribute("data-hz8-tone", tone);
    }
    function build() {
      if (io) io.disconnect();
      active.clear(); tracked.clear();
      var m = header.querySelector(".main"), line = m ? Math.round(m.offsetTop + m.offsetHeight / 2) : 40;
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) active.add(e.target); else active.delete(e.target); });
        apply();
      }, { rootMargin: "-" + line + "px 0px -" + Math.max(0, window.innerHeight - line - 1) + "px 0px", threshold: 0 });
      observe();
    }
    function observe() {
      TONE_SECTIONS.forEach(function (t) {
        document.querySelectorAll(t[0]).forEach(function (el) { if (el !== header && !header.contains(el) && !tracked.has(el)) { tracked.add(el); io.observe(el); } });
      });
    }
    build();
    /* Sektioner som byggs senare (hero, omdömen, footer) plockas upp när
       de läggs i DOM:en (strypt till en gång per bildruta); resize bygger
       om mätlinjen. */
    var mraf = 0;
    new MutationObserver(function () { if (!mraf) mraf = window.requestAnimationFrame(function () { mraf = 0; observe(); }); })
      .observe(document.body, { childList: true, subtree: true });
    window.addEventListener("load", observe);
    var rt = 0;
    window.addEventListener("resize", function () { window.clearTimeout(rt); rt = window.setTimeout(build, 200); }, { passive: true });
  }

  function initHeaderEntrance(header) {
    var html = document.documentElement;
    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    /* Efter en maskerad boot (html.hz8-settling, 00-bootstrap.js) visas
       headern komplett direkt när masken släpps -- ingen tom bubbla som
       växer innan innehållet kommer (TASK 01C). */
    var maskedBoot = html.classList.contains("hz8-settling") || html.classList.contains("hz8-boot");
    if (reduceMotion || maskedBoot) {
      /* Ingen "priming"-klass läggs alls -- default-CSS:en (panel full
         bredd, allt innehåll synligt) gäller direkt, exakt kravet
         "visa den färdiga headern omedelbart utan skala, stagger eller
         väntetid". */
      return;
    }

    var items = [];
    ANIM_ITEM_SELECTORS.forEach(function (sel) {
      var el = header.querySelector(sel);
      if (el) items.push(el);
    });
    /* Nav-kategoriernas EGNA barn (chip-länkarna) räknas inte som egna
       stagger-steg -- hela .hz8-header-nav är redan ETT steg i listan
       ovan, matchar uppdragets "navigationslänkar" som EN grupp. */

    items.forEach(function (el, i) {
      el.classList.add("hz8-header-anim-item");
      el.style.setProperty("--hz8-anim-delay", (ANIM_BASE_DELAY + i * ANIM_STAGGER) + "ms");
    });

    /* Arma det gömda läget FÖRST här -- aldrig som ett obetingat
       CSS-default -- och bara om vi faktiskt tänker animera. Utan
       JavaScript, eller om detta aldrig körs, förblir headern i sitt
       normala (fullt synliga) default-läge permanent. */
    html.classList.add("hz8-header-priming");

    var settled = false;
    function settle() {
      if (settled) return;
      settled = true;
      html.classList.remove("hz8-header-priming");
      html.classList.add("hz8-header-entering");

      /* Städa bort alla tillfälliga klasser/inline-egenskaper när sista
         objektet garanterat hunnit klart (sista stagger-steget + dess
         egen 280ms-transition + marginal) -- annars ligger "entering"
         kvar på <html> och --hz8-anim-delay kvar inline för alltid.
         Harmlöst rent visuellt (samma sluttillstånd som default-CSS:en
         utan klasserna), men städat bort ändå så ingen framtida,
         orelaterad opacity/transform-ändring på dessa element av misstag
         skulle kunna ärva ett gammalt transition-delay. */
      var lastItemDelay = ANIM_BASE_DELAY + Math.max(0, items.length - 1) * ANIM_STAGGER;
      var itemTransitionDuration = 280;
      window.setTimeout(function () {
        html.classList.remove("hz8-header-entering");
        items.forEach(function (el) {
          el.classList.remove("hz8-header-anim-item");
          el.style.removeProperty("--hz8-anim-delay");
        });
      }, lastItemDelay + itemTransitionDuration + 100);
    }

    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(settle);
    });

    /* Säkerhetsnät: oavsett om rAF-kedjan ovan av någon anledning
       aldrig kör klart (t.ex. en bildresurs eller ett annat skript
       fryser fliken), tvingas det synliga läget fram efter en fast
       tidsgräns -- innehållet kan alltså aldrig förbli permanent
       osynligt. */
    window.setTimeout(settle, ANIM_SAFETY_TIMEOUT);
  }

  /* ============ Dropdown-innehåll ============
     EN samlad datakälla, återanvänd av BÅDE desktop-dropdown och
     mobil-accordion. Håll ALL manuell kuration -- länkar, ordning,
     utvald produkt -- HÄR, ingenstans annanstans (inte i CSS, inte i
     en andra JS-fil).

     NAMNBYTE (uppdrag 2026-09-24 §1): "THCaB" är det NYA kundvända
     namnet för det GAMLA/interna "THC-A"/"THCA" -- och "THCbA" för
     det gamla/interna "THC-B"/"THCB". De interna Nyehandel-slugarna
     (thca-vapes, thcb-vapes, osv) fortsätter använda de gamla
     namnen; bara den kundvända etiketten här har bytts. "D10" är
     Vilmers egna tidigare valda kundnamn -- dess enda verifierade
     interna motsvarighet på plattformen är "10-OH-THC" (10-oh-thc-*),
     inte bokstavligen "D10" någonstans i Nyehandels egen data.

     STOR KORRIGERING 2026-09-24 (efter en andra, djupare research-
     omgång): THCaB/THCbA/D10 trodddes tidigare sakna riktiga
     destinationer helt. De gör INTE det för Vapes -- Nyehandel har
     egna cannabinoid-nivå-kategorisidor (thca-vapes/thcb-vapes/
     10-oh-thc-vapes) utöver Serie-filtret (Core/Magic Sauce). Kvar
     som "kommer snart" ENDAST där en riktig destination verkligen
     saknas per format (se kommentarer per länk).

     "product"-fältet per dropdown är headerns EGEN, centrala plats
     för "utvald produkt"-konfigurationen. badge är "POPULÄRAST"
     ENDAST när produkten är verifierad mot Nyehandels egen, riktiga
     "Våra bästsäljare"-sida (https://hazeyse.nyehandel.se/sv/page/
     vara-bastsaljare) -- annars "UTVALD PRODUKT". Aldrig gissat. */
  var DROPDOWN_CONTENT = {
    vapes: {
      groups: [
        {
          heading: "SERIER",
          links: [
            /* Egen, dedikerad kategorisida -- verifierad live. href är
               relationskartans route (06-catalog-map läser den); navHref
               är vart headerlänken går (2026-10-21): Alla Vapes med Magic
               Sauce förvald (vapes + carts i serien). ?serie= är Alla
               Vapes-pilotens eget, verifierade flervalsstate (80-category)
               -- ingen ny sida, canonical är fortfarande /alla-vapes. */
            /* TASK 17 (2026-11-03, efter migreringen): routes = de
               importerade kategorierna som speglar WooCommerce (ms-vapes,
               thcab-vapes, thcba-vapes, core-vapes, d10-vapes). De gamla
               (m-s-vapes, thca-vapes, 10-oh-thc-vapes ...) finns kvar men
               är tomma, och Serie-/Varumärke-filtren finns inte längre
               (filterpanelen har bara Lagerstatus). Se
               theme8/review/catalog-reconciliation-2026-11/. */
            { label: "Magic Sauce", href: "https://hazeyse.nyehandel.se/sv/categories/ms-vapes", navHref: "https://hazeyse.nyehandel.se/sv/categories/alla-vapes?serie=magic-sauce" },
            /* THCaB = WooCommerce "THCA-B" (thca-b / thcab-vapes). */
            { label: "THCaB", href: "https://hazeyse.nyehandel.se/sv/categories/thcab-vapes" },
            /* THCbA = WooCommerce "THCbA" (thcba-vapes). thcb-vapes är
               den äldre THCB-serien (legacy), inte THCbA. */
            { label: "THCbA", href: "https://hazeyse.nyehandel.se/sv/categories/thcba-vapes" },
            /* Core-familjen (Hero Vapes): Core-vapen har egen kategori. */
            { label: "Core", href: "https://hazeyse.nyehandel.se/sv/categories/core-vapes" },
            /* D10 = Magic Farmers egen formula (produkttexten: "ska inte
               förväxlas med delta-10-THC") -- aldrig 10-OH-THC. */
            { label: "D10", href: "https://hazeyse.nyehandel.se/sv/categories/d10-vapes" },
            /* Extra aktiva cannabinoider hittade utöver minimilistan
               (uppdraget bad om att inventera och lägga till fler om
               de finns) -- båda egna kategorisidor, verifierade live. */
            { label: "THCV", href: "https://hazeyse.nyehandel.se/sv/categories/thcv-vape" },
            { label: "HHCPM", href: "https://hazeyse.nyehandel.se/sv/categories/hhcpm-vapes" }
          ]
        },
        {
          heading: "FORMAT",
          links: [
            /* TASK 17: volym = Alla Vapes egna, verifierade typ- och
               volymstate (80-category.js, TASK 01E: läses ur namnet,
               "1+1ml" = 2 ml). Ingen ny sida; ett värde utan riktiga
               produkter visas inte i filtret. 5 ml finns nu (Magic
               Sauce 3.0 – 5ml). */
            { label: "1 ml engångsvapes", href: "https://hazeyse.nyehandel.se/sv/categories/alla-vapes?typ=vapes&volym=1ml" },
            { label: "2 ml engångsvapes", href: "https://hazeyse.nyehandel.se/sv/categories/alla-vapes?typ=vapes&volym=2ml" },
            { label: "5 ml engångsvapes", href: "https://hazeyse.nyehandel.se/sv/categories/alla-vapes?typ=vapes&volym=5ml" },
            { label: "Carts", href: "https://hazeyse.nyehandel.se/sv/categories/alla-cartridges" },
            { label: "510-batterier & tillbehör", href: "https://hazeyse.nyehandel.se/sv/categories/pennor" },
            /* Refill/Liquid 10 ml: importerad kategori alla-liquids
               (WooCommerce "Alla Liquids", Magic Sauce 3.0 – 10ml). */
            { label: "Refill/Liquid 10 ml", href: "https://hazeyse.nyehandel.se/sv/categories/alla-liquids" }
          ]
        }
      ],
      cta: { label: "Alla vapes", href: "https://hazeyse.nyehandel.se/sv/categories/alla-vapes" },
      /* TASK 17: den tidigare produkten (vape-magic-sauce-99-2ml) finns
         inte efter migreringen (301 till en tom kategori). Ersatt med
         seriens nuvarande 2ml-vape (WooCommerce-taggad bestseller, listad,
         i lager 2026-11-03). Badge UTVALD PRODUKT: Nyehandels bästsäljar-
         sida kan inte belägga den efter importen. Namn/pris/bild ur
         Nyehandels product/state 2026-11-03. */
      product: {
        badge: "UTVALD PRODUKT",
        name: "Magic Sauce 3.0 - 2ml",
        price: "575 kr",
        image: "https://d3dnwnveix5428.cloudfront.net/eyJrZXkiOiJzdG9yZV8xODNhNTExYS0wZGVkLTQ0YzktODI5ZC0yMTA5OWIwMTU4ZjlcL2ltYWdlc1wvbWFnaWMtc2F1Y2UtdmFwZXMtZXJzYXR0LXRoY2EtMm1sLW1hZ2ljLWZhcm1lcnMtY2Y1YjA3ZmUuanBlZyIsImVkaXRzIjp7InJlc2l6ZSI6eyJ3aWR0aCI6NDAwLCJoZWlnaHQiOjQwMCwiZml0IjoiaW5zaWRlIn19fQ==",
        url: "https://hazeyse.nyehandel.se/sv/products/vape-magic-sauce-magic-farmers-2ml",
        stock: null
      }
    },
    buds: {
      groups: [
        {
          heading: "SERIER",
          links: [
            { label: "Magic Sauce", href: "https://hazeyse.nyehandel.se/sv/categories/ms-buds" },
            /* TASK 17: THCaB finns bara som vape och cart efter
               migreringen (thca-blommor är tom, inga THCA-B-buds i
               WooCommerce). */
            { label: "THCaB", href: null },
            /* THCbA/Core/D10: research hittade INGEN egen buds-
               destination för något av dessa tre (varken kategorisida
               eller Serie-filtervärde -- Buds egna Serie-facett
               innehåller bara Nano11 och Magic Sauce). D10 och THCbA
               visas ändå (uppdraget kräver att de finns under Buds
               även om ofullständiga) som "kommer snart". Core
               utelämnas INTE heller (samma minimilista), samma status. */
            /* TASK 17: Core-familjens buds (High Life) är bara sökbara i
               WooCommerce (high-life-buds visar inga egna produkter) --
               ägarbeslut, ingen länk tills de listas. D10 buds: d10-buds. */
            { label: "THCbA", href: null },
            { label: "Core", href: null },
            { label: "D10", href: "https://hazeyse.nyehandel.se/sv/categories/d10-buds" },
            { label: "Nano11", href: "https://hazeyse.nyehandel.se/sv/categories/nano11-blommor" },
            /* Extra aktiva serier/cannabinoider hittade utöver
               minimilistan -- båda egna kategorisidor, verifierade live. */
            { label: "HHCPM", href: "https://hazeyse.nyehandel.se/sv/categories/hhcpm-blommor" },
            { label: "THCNM", href: "https://hazeyse.nyehandel.se/sv/categories/thcnm-blommor" }
          ]
        },
        {
          heading: "FORMAT",
          links: [
            { label: "Buds/Blommor", href: "https://hazeyse.nyehandel.se/sv/categories/blommor-buds" },
            /* Pre-rolls: finns nu (Magic Sauce, Nano11, CBD), men varken
               WooCommerce eller Nyehandel har en pre-roll-kategori --
               adminåtgärd (ADMIN-CATEGORY-ACTIONS.md), ingen gissad länk. */
            { label: "Pre-rolls", href: null }
            /* Flerpack/Bundles: uppdraget bad om detta ENDAST "om en
               riktig aktiv destination finns" -- ingen hittades, så
               utelämnas helt (villkorad, till skillnad från D10/THCbA
               som uttryckligen ska finnas kvar oavsett). */
          ]
        }
      ],
      cta: { label: "Alla buds", href: "https://hazeyse.nyehandel.se/sv/categories/blommor-buds" },
      /* TASK 17: THCA-produkten finns inte efter migreringen. Ersatt med
         en listad Magic Sauce-buds i lager (2026-11-03), UTVALD PRODUKT. */
      product: {
        badge: "UTVALD PRODUKT",
        name: "Magic Sauce 50% – Yoda Ice Cream – 5g",
        price: "495 kr",
        image: "https://d3dnwnveix5428.cloudfront.net/eyJrZXkiOiJzdG9yZV8xODNhNTExYS0wZGVkLTQ0YzktODI5ZC0yMTA5OWIwMTU4ZjlcL2ltYWdlc1wvbWFnaWMtc2F1Y2UtYnVkcy10aGNhLWJ1ZHMteW9kYS1pY2UtY3JlYW0tbWFnaWMtZmFybWVycy10aGMtYnVkcy1pLXN2ZXJpZ2UtY2RjYmQyYzQuanBlZyIsImVkaXRzIjp7InJlc2l6ZSI6eyJ3aWR0aCI6NDAwLCJoZWlnaHQiOjQwMCwiZml0IjoiaW5zaWRlIn19fQ==",
        url: "https://hazeyse.nyehandel.se/sv/products/magic-sauce-buds-yoda-ice-cream-5-gram",
        stock: null
      }
    },
    hasch: {
      groups: [
        {
          heading: "SERIER",
          links: [
            /* TASK 17: Magic Sauce har en egen hasch-kategori (ms-hash);
               Serie-filtret finns inte längre. THCaB-hasch finns inte
               (thca-hash är tom). Core-familjens hasch (High Life + El
               Gringo) = high-life-hash, D10 = d10-hash. */
            { label: "Magic Sauce", href: "https://hazeyse.nyehandel.se/sv/categories/ms-hash" },
            { label: "THCaB", href: null },
            { label: "THCbA", href: null },
            { label: "Core", href: "https://hazeyse.nyehandel.se/sv/categories/high-life-hash" },
            { label: "D10", href: "https://hazeyse.nyehandel.se/sv/categories/d10-hash" },
            /* Extra: THCNM har en egen hasch-kategorisida (thcnm-hash,
               4 produkter) -- verifierad live. Nano11/Nano-11
               UTELÄMNAS helt här (inte "kommer snart") -- uppdraget
               bad om Nano11 under Hasch bara "om serien har aktuella
               haschprodukter", och ingen sådan destination hittades
               (Hasch egen Serie-facett innehåller bara Magic Sauce). */
            { label: "THCNM", href: "https://hazeyse.nyehandel.se/sv/categories/thcnm-hash" }
          ]
        }
        /* Inget eget Format-behov hittat under Hasch -- research fann
           inga verifierade sub-format utöver huvudkategorin. */
      ],
      cta: { label: "Allt hasch", href: "https://hazeyse.nyehandel.se/sv/categories/hasch" },
      /* KORRIGERING (CBD-separation, uppdrag 2026-09-24 §3): föregående
         kort visade "Hash – CBD 15% – Primero", en CBD-familjeprodukt
         -- bryter mot den nya, hårda regeln att CBD/CBG/CBN ALDRIG ska
         visas under Vapes/Buds/Hasch. Ersatt med en riktig, icke-CBD
         Hasch-bästsäljare ("Hash – THCA 50% – Bubble Hash",
         verifierad på Nyehandels egna "Våra bästsäljare"-sida). Den
         gamla CBD-produkten flyttad till CBD→Hasch-formatlänken
         nedan istället, där den hör hemma. */
      /* TASK 17: THCA-haschen finns inte efter migreringen. Ersatt med
         ett listat Magic Sauce-hasch i lager (2026-11-03), UTVALD PRODUKT. */
      product: {
        badge: "UTVALD PRODUKT",
        name: "Magic Sauce 50% – KitKat – 5g",
        price: "495 kr",
        image: "https://d3dnwnveix5428.cloudfront.net/eyJrZXkiOiJzdG9yZV8xODNhNTExYS0wZGVkLTQ0YzktODI5ZC0yMTA5OWIwMTU4ZjlcL2ltYWdlc1wvbWFnaWMtc2F1Y2UtMzAtaGFzaC1raXRrYXQtbWFnaWMtZmFybWVycy10aGNhLWhhc2gtc3ZlcmlnZS03Y2ZkMjkzZS5qcGVnIiwiZWRpdHMiOnsicmVzaXplIjp7IndpZHRoIjo0MDAsImhlaWdodCI6NDAwLCJmaXQiOiJpbnNpZGUifX19",
        url: "https://hazeyse.nyehandel.se/sv/products/magic-sauce-hash-kitkat-5g",
        stock: null
      }
    },
    cbd: {
      groups: [
        /* KORRIGERING 2026-09-24: föregående version hade CBD/CBG
           helt utelämnade. Uppdraget kräver nu uttryckligen att alla
           tre (CBD/CBG/CBN) visas -- CBG som "kommer snart" om ingen
           destination finns, ALDRIG helt dold. */
        {
          heading: "CANNABINOIDER",
          links: [
            /* Ingen fristående "CBD"-sida finns (404) -- Nyehandels
               egen, största konsoliderade CBD-hubb är "h4cbd" (29
               produkter). Används som den mest verifierat riktiga
               motsvarigheten till ren "CBD", dokumenterat här snarare
               än att gissa en annan URL. */
            /* TASK 17: en riktig CBD-kategori finns nu (cbd, WooCommerce
               "CBD"); h4cbd är H4CBD-familjen. */
            { label: "CBD", href: "https://hazeyse.nyehandel.se/sv/categories/cbd" },
            /* CBG: research bekräftade NOLL produkter/kategorier för
               CBG någonstans i sortimentet. Visas ändå (uppdragets
               minimilista är ovillkorad för CBD/CBG/CBN) som
               "kommer snart", inte dold. */
            { label: "CBG", href: null },
            { label: "CBN", href: "https://hazeyse.nyehandel.se/sv/categories/cbn" }
          ]
        },
        {
          heading: "FORMAT",
          links: [
            /* Alla FORMAT-länkar här pekar på CBD/H4CBD-SPECIFIKA
               kategorisidor, INTE de allmänna Vapes/Buds/Hasch-sidorna
               -- exakt uppdragets krav ("CBD → Hasch ska visa CBD-
               relaterat hasch, inte allmänt hasch"). */
            /* TASK 17: importerad CBD Buds = cbd-buds-1 (cbd-buds är tom). */
            { label: "Buds/Blommor", href: "https://hazeyse.nyehandel.se/sv/categories/cbd-buds-1" },
            /* h4cbd-hasch: enda produkten där är en riktig, verifierad
               bästsäljare ("Hash – H4CBD 20% + CBN 20% – H-Bomb"). */
            { label: "Hasch", href: "https://hazeyse.nyehandel.se/sv/categories/h4cbd-hasch" },
            /* Pre-rolls finns inte alls i sortimentet (se Buds-
               kommentaren ovan) -- gäller alla format, inklusive CBD. */
            { label: "Pre-rolls", href: null },
            /* KORRIGERING: tidigare pekade detta på "cbd-group", en
               2-produkters VARUMÄRKES-sida (bekräftat i Vapes egen
               Varumärke-filterfacett), inte en CBD-vapes-kategori.
               Rätt destination är "h4cbd-vape" (18 produkter). */
            /* TASK 17: importerad CBD Vapes (cbd-vapes, inkl. 1+1 ml). */
            { label: "Vapes", href: "https://hazeyse.nyehandel.se/sv/categories/cbd-vapes" },
            /* Riktiga CBD-carts-produkter existerar (t.ex. "Cart - CBD
               60% - Tatra Hemp"), men ingen egen, filtrerad
               kategorisida hittades för dem. */
            { label: "Carts", href: null }
          ]
        }
      ],
      /* KORRIGERING: "cbd-group" (huvudtrigger + denna CTA) var en
         2-produkters VARUMÄRKES-sida, inte en CBD-hubb -- bytt till
         "h4cbd" (29 produkter), plattformens riktiga, största
         konsoliderade CBD-samlingssida. */
      cta: { label: "Visa allt inom CBD", href: "https://hazeyse.nyehandel.se/sv/categories/cbd" },
      /* Redan verifierad på Nyehandels riktiga "Våra bästsäljare"-sida
         -- äkta POPULÄRAST (uppgraderad från UTVALD PRODUKT, samma
         produkt som innan). */
      /* TASK 17: samma produkt efter migreringen (gammalt id 88 ->
         WooCommerce -> nytt id 161, STALE-ID-MAP.md); nytt namn, pris
         och bild ur product/state 2026-11-03. */
      product: {
        badge: "UTVALD PRODUKT",
        name: "CBD 30% – Tequila Sunrise – 3,5g",
        price: "395 kr",
        image: "https://d3dnwnveix5428.cloudfront.net/eyJrZXkiOiJzdG9yZV8xODNhNTExYS0wZGVkLTQ0YzktODI5ZC0yMTA5OWIwMTU4ZjlcL2ltYWdlc1wvY29va2llcy1jYmQtYnVkcy10ZXF1aWxhLXN1bnJpc2UtY2FubmFiaXMtaW5kdXN0cmktaGFtcGEtOGE5YmRkMDAucG5nIiwiZWRpdHMiOnsicmVzaXplIjp7IndpZHRoIjo0MDAsImhlaWdodCI6NDAwLCJmaXQiOiJpbnNpZGUifX19",
        url: "https://hazeyse.nyehandel.se/sv/products/cbd-buds-cookies-tequila-sunrise-35-gram",
        stock: null
      }
    }
  };

  /* Samma verifierade kategorikarta återanvänds av kategorisidornas
     format-/serienavigering (80-category.js) -- EN datakälla. */
  window.HZ8.navContent = DROPDOWN_CONTENT;
  window.HZ8.navCategories = CATEGORIES;

  /* ============ Cannabinoider (TASK 02, 2026-11-12) ============
     Header-bara panel för toppnivån "Cannabinoider" (desktop + mobilmeny).
     Ligger MEDVETET utanför DROPDOWN_CONTENT: kategorisidornas rälsar,
     relationskartan (06-catalog-map) och dess cannabinoidvokabulär läser
     DROPDOWN_CONTENT och ska inte ändras av headerns etikett.
     Destinationer verifierade live 2026-11-12 i Theme 8-previewn
     (theme8/review/header-cannabinoids-search-2026-11/evidence/routes.json):
     alla HTTP 200 med egna produkter. Ingen "kommer snart" i headern.
     - THCaB = THCA-B-hubben (thca-b). Sortimentet är KVAR synligt; inget
       beslut om att dölja det (2026-11-12).
     - THCbA (thcba).
     - Serier och blandningar: Magic Sauce (magic-sauce), D10 (d10-1,
       Magic Farmers egen formula, aldrig 10-OH-THC), Nano-11 (nano-11).
     - CBD-familjen: CBD (cbd), H4CBD (h4cbd), CBN (cbn). CBG saknar
       kategori (404) och produkter -> visas inte.
     - Utelämnade: THCV (pausad, legacy i 06-catalog-map), HHCPM/THCNM
       (tomma), Core (varumärke).
     - Ingen "Utforska alla"-sida finns -> CTA = Alla produkter.
     Formatlänkarna och produktkortet återanvänds ur DROPDOWN_CONTENT.cbd. */
  var HEADER_PANELS = {
    cbd: {
      groups: [
        { heading: "Cannabinoider", links: [
          { label: "THCaB", href: "/sv/categories/thca-b" },
          { label: "THCbA", href: "/sv/categories/thcba" }
        ] },
        /* Serier/blandningar, inte enskilda cannabinoider (2026-11-12).
           Magic Sauce = seriens kategori magic-sauce (HTTP 200, 22
           produkter, samma hubb som 06-catalog-map), inte ms-vapes. */
        { heading: "Serier och blandningar", links: [
          { label: "Magic Sauce", href: "/sv/categories/magic-sauce" },
          { label: "D10", href: "/sv/categories/d10-1" },
          { label: "Nano-11", href: "/sv/categories/nano-11" }
        ] },
        { heading: "CBD-familjen", links: [
          { label: "CBD", href: "/sv/categories/cbd" },
          { label: "H4CBD", href: "/sv/categories/h4cbd" },
          { label: "CBN", href: "/sv/categories/cbn" }
        ] },
        { heading: "CBD efter format", links: (DROPDOWN_CONTENT.cbd.groups[1] || { links: [] }).links.filter(function (l) { return !!l.href; }) }
      ],
      cta: { label: "Alla produkter", href: "/sv/categories/alla-produkter" },
      product: DROPDOWN_CONTENT.cbd.product
    }
  };
  function panelFor(cat) {
    var key = cat.key || cat.label.toLowerCase();
    return HEADER_PANELS[key] || DROPDOWN_CONTENT[key];
  }
  function catKeyOf(cat) { return cat.key || cat.label.toLowerCase(); }
  function navLabelOf(cat) { return cat.navLabel || cat.label; }
  /* Sökytornas genvägar (05a-mobile-nav.js): Cannabinoider, Serier och
     blandningar, CBD-familjen -- med gruppernas egna rubriker. */
  window.HZ8.headerCannabinoids = HEADER_PANELS.cbd.groups.slice(0, 3);

  /* Butikens egna absoluta URL:er (https://hazeyse.nyehandel.se/...) ->
     sökväg, så att samma meny fungerar på den slutliga domänen. Preview-
     parametern läggs på vid klick av 01-preview-links.js. */
  (function relativize(node) {
    if (!node || typeof node !== "object") return;
    Object.keys(node).forEach(function (k) {
      var v = node[k];
      if (k === "href" && typeof v === "string") node[k] = v.replace(/^https:\/\/hazeyse\.nyehandel\.se(?=\/)/, "");
      else if (v && typeof v === "object") relativize(v);
    });
  })({ c: CATEGORIES, d: DROPDOWN_CONTENT });

  function chevronSvg() {
    return '<svg width="10" height="10" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  /* Länkar utan bekräftad destination (href:null) renderas som INAKTIV
     text, inte klickbara och inte href="#" -- uppdraget förbjuder
     uttryckligen båda. En liten "(kommer snart)"-etikett gör det
     tydligt att det INTE är ett fel, bara ännu inte kopplat. */
  function renderDropdownLink(link, listClass) {
    if (!link.href) {
      return '<li><span class="' + listClass + '__missing" aria-disabled="true">'
        + link.label + ' <em>(kommer snart)</em></span></li>';
    }
    return '<li><a href="' + (link.navHref || link.href) + '">' + link.label + '</a></li>';
  }

  function renderProductCard(product, variant) {
    if (!product || !product.name) return "";
    var cls = variant === "mobile" ? "hz8-mobile-accordion__product" : "hz8-dropdown__product";
    var img = product.image
      ? '<img src="' + product.image + '" alt="" loading="lazy">'
      : "";
    var stock = product.stock
      ? '<span class="' + cls + '-stock">' + product.stock + '</span>'
      : "";
    if (variant === "mobile") {
      return '<a class="' + cls + '" href="' + product.url + '">'
        + '<span class="' + cls + '-media">' + img + '</span>'
        + '<span class="' + cls + '-body">'
        + '<span class="' + cls + '-badge">' + product.badge + '</span>'
        + '<span class="' + cls + '-name">' + product.name + '</span>'
        + '<span class="' + cls + '-price">' + product.price + '</span>'
        + '</span>'
        + '</a>';
    }
    return '<a class="' + cls + '" href="' + product.url + '">'
      + '<span class="' + cls + '-media">'
      + img
      + '</span>'
      + '<span class="' + cls + '-body">'
      + '<span class="' + cls + '-badge">' + product.badge + '</span>'
      + '<span class="' + cls + '-name">' + product.name + '</span>'
      + '<span class="' + cls + '-price">' + product.price + '</span>'
      + stock
      + '<span class="' + cls + '-link">Visa produkten</span>'
      + '</span>'
      + '</a>';
  }

  /* Bygger den GEMENSAMMA gruppmarkupen (rubriker + länklistor + CTA)
     -- variant styr bara vilka klassnamn som används (desktop-panelen
     resp. mobil-accordionens klasspar), datan och strukturen är
     identisk mellan de två. */
  function buildDropdownGroups(content, variant) {
    var groupClass = variant === "mobile" ? "hz8-mobile-accordion__group" : "hz8-dropdown__group";
    var headingClass = variant === "mobile" ? "hz8-mobile-accordion__heading" : "hz8-dropdown__heading";
    var listClass = variant === "mobile" ? "hz8-mobile-accordion__list" : "hz8-dropdown__list";
    var ctaClass = variant === "mobile" ? "hz8-mobile-accordion__cta" : "hz8-dropdown__cta";
    var groupsHtml = content.groups.map(function (group) {
      if (!group.links.length) return "";
      return '<div class="' + groupClass + '">'
        + '<h3 class="' + headingClass + '">' + group.heading + '</h3>'
        + '<ul class="' + listClass + '">'
        + group.links.map(function (l) { return renderDropdownLink(l, listClass); }).join("")
        + '</ul>'
        + '</div>';
    }).join("");
    var ctaHtml = content.cta
      ? '<a class="' + ctaClass + '" href="' + content.cta.href + '">' + content.cta.label + '</a>'
      : "";
    return groupsHtml + ctaHtml;
  }

  function buildDesktopDropdownPanel(cat) {
    var content = panelFor(cat);
    if (!content) return "";
    var product = renderProductCard(content.product, "desktop");
    return '<div class="hz8-dropdown__grid">'
      + '<div class="hz8-dropdown__col hz8-dropdown__col--links">'
      + buildDropdownGroups(content, "desktop")
      + '</div>'
      + (product ? '<div class="hz8-dropdown__col hz8-dropdown__col--product">' + product + '</div>' : '')
      + '</div>';
  }

  function buildDesktopNav() {
    var nav = document.createElement("nav");
    nav.className = "hz8-header-nav";
    nav.setAttribute("aria-label", "Huvudkategorier");
    nav.innerHTML = CATEGORIES.map(function (cat) {
      var campaignClass = cat.campaign ? " hz8-cat--campaign" : "";
      if (!cat.dropdown) {
        return '<a href="' + cat.href + '" class="hz8-cat' + campaignClass + '">' + cat.label + '</a>';
      }
      var catKey = catKeyOf(cat), label = navLabelOf(cat);
      var panelId = "hz8Dropdown-" + catKey;
      /* Utan egen sida (Cannabinoider) är triggern en knapp som bara
         öppnar panelen -- aldrig en länk till en sida som inte motsvarar
         etiketten. */
      var trigger = cat.button
        ? '<button type="button" class="hz8-cat hz8-cat--button" aria-expanded="false" aria-controls="' + panelId + '">' + label + chevronSvg() + '</button>'
        : '<a href="' + cat.href + '" class="hz8-cat" aria-haspopup="true" aria-expanded="false" aria-controls="' + panelId + '">' + label + chevronSvg() + '</a>';
      return '<div class="hz8-cat-item' + (cat.button ? ' hz8-cat-item--wide' : '') + '" data-hz8-cat="' + catKey + '">'
        + trigger
        + '<div class="hz8-dropdown" id="' + panelId + '" role="region" aria-label="' + label + ' -- undersortiment">'
        + buildDesktopDropdownPanel(cat)
        + '</div>'
        + '</div>';
    }).join("");
    return nav;
  }

  /* Mobil-accordion för en kategori med dropdown -- ÅTERANVÄNDER samma
     DROPDOWN_CONTENT/buildDropdownGroups/renderProductCard som desktop,
     bara annan yttre skal-markup (knapp + kollapsbar panel i stället
     för hover-panel). id:t kopplas till knappens aria-controls. */
  function buildMobileAccordionItem(cat) {
    var catKey = catKeyOf(cat), label = navLabelOf(cat);
    var content = panelFor(cat);
    var panelId = "hz8Accordion-" + catKey;
    var groupsHtml = content ? buildDropdownGroups(content, "mobile") : "";
    var productHtml = content ? renderProductCard(content.product, "mobile") : "";
    return '<div class="hz8-mobile-accordion" data-hz8-cat="' + catKey + '">'
      + '<button type="button" class="hz8-mobile-accordion__trigger" aria-expanded="false" aria-controls="' + panelId + '">'
      + '<span>' + label + '</span><span class="hz8-mobile-accordion__chev" aria-hidden="true">' + chevronSvg() + '</span>'
      + '</button>'
      + '<div class="hz8-mobile-accordion__panel" id="' + panelId + '" role="region" aria-label="' + label + ' -- undersortiment">'
      + '<div class="hz8-mobile-accordion__inner">'
      + groupsHtml
      + productHtml
      + '</div>'
      + '</div>'
      + '</div>';
  }

  function buildMobileDrawer(assetBase) {
    var wrap = document.createElement("div");
    wrap.className = "hz8-mobile-drawer";
    wrap.id = "hz8MobileDrawer";
    var logoSrc = assetBase ? assetBase + "hazey-logo.webp" : "";
    /* Trust: bara stabila, verifierade uppgifter (ingen leveranstid,
       transportör eller betyg). Fri frakt följer samma lanseringsspärr
       som minicarten (HZ8.commerce.goalsEnabled). */
    var trust = ["Skickas från Sverige", "Diskret förpackning"];
    if (window.HZ8.commerce && window.HZ8.commerce.goalsEnabled()) trust.unshift("Fri frakt från " + window.HZ8.commerce.rules.freeShippingFrom + " kr");
    wrap.innerHTML = ''
      + '<div class="hz8-mobile-drawer__backdrop" data-hz8-drawer-backdrop></div>'
      + '<div class="hz8-mobile-drawer__panel" role="dialog" aria-modal="true" aria-label="Meny">'
      + '<div class="hz8-mobile-drawer__header">'
      + (logoSrc ? '<img src="' + logoSrc + '" alt="Hazey.se">' : '<strong>HAZEY.se</strong>')
      + '<button type="button" class="hz8-mobile-drawer__close" data-hz8-drawer-close aria-label="Stäng meny">'
      + '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
      + '</button>'
      + '</div>'
      + '<button type="button" class="hz8-mobile-drawer__search" data-hz8-open-search aria-haspopup="dialog">'
      + '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>'
      + '<span>Sök produkter</span></button>'
      + '<nav class="hz8-mobile-drawer__list" aria-label="Sortiment">'
      + CATEGORIES.map(function (cat) {
          if (cat.dropdown) {
            return buildMobileAccordionItem(cat);
          }
          var campaignClass = cat.campaign ? " hz8-cat--campaign" : "";
          return '<a href="' + cat.href + '" class="' + campaignClass.trim() + '">' + cat.label + '</a>';
        }).join("")
      + '</nav>'
      + '<nav class="hz8-mobile-drawer__utility" aria-label="Konto och kundservice">'
      + '<a href="/sv/account" data-hz8-account>'
      + '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>'
      + '<span>Mitt konto</span></a>'
      + '<a href="/sv/page/kontakt">'
      + '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg>'
      + '<span>Kontakt</span></a>'
      + '<a href="/sv/page/faq">'
      + '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17.5v.01"/></svg>'
      + '<span>Vanliga frågor</span></a>'
      + '</nav>'
      + '<ul class="hz8-mobile-drawer__trust">' + trust.map(function (t) { return '<li>' + t + '</li>'; }).join("") + '</ul>'
      + '</div>';
    return wrap;
  }

  /* ============ Desktop dropdown-interaktion ============
     JS-styrd (.is-open), inte ren :hover/:focus-within -- se kravet
     "hover OCH klick OCH tangentbord". En panel åt gången; kort
     kort öppnings-fördröjning när ingen panel är öppen (skydd mot att
     pekaren bara passerar navet), direkt byte mellan öppna paneler och
     stängnings-fördröjning (tid att flytta pekaren
     från länken till panelen -- själva panelen ligger DOM-mässigt
     inuti .hz8-cat-item, så mouseleave på hela item-wrappern täcker
     redan förflyttningen dit, ingen separat panel-hover-koppling
     behövs). */
  function initDropdowns(header) {
    var items = Array.prototype.slice.call(header.querySelectorAll(".hz8-cat-item[data-hz8-cat]"));
    if (!items.length) return;

    var OPEN_DELAY = 45;
    var CLOSE_DELAY = 220;
    var openTimer = null;
    var closeTimer = null;
    var current = null;

    function clearTimers() {
      if (openTimer) { window.clearTimeout(openTimer); openTimer = null; }
      if (closeTimer) { window.clearTimeout(closeTimer); closeTimer = null; }
    }

    function openItem(item, immediate) {
      clearTimers();
      function doOpen() {
        if (current && current !== item) closeItem(current, true);
        item.classList.add("is-open");
        var trigger = item.querySelector(".hz8-cat");
        if (trigger) trigger.setAttribute("aria-expanded", "true");
        current = item;
      }
      if (immediate) doOpen();
      else openTimer = window.setTimeout(doOpen, OPEN_DELAY);
    }

    function closeItem(item, immediate) {
      clearTimers();
      function doClose() {
        item.classList.remove("is-open");
        var trigger = item.querySelector(".hz8-cat");
        if (trigger) trigger.setAttribute("aria-expanded", "false");
        if (current === item) current = null;
      }
      if (immediate) doClose();
      else closeTimer = window.setTimeout(doClose, CLOSE_DELAY);
    }

    function focusTrigger(item) {
      var trigger = item.querySelector(".hz8-cat");
      if (trigger) trigger.focus();
    }

    items.forEach(function (item) {
      var trigger = item.querySelector(".hz8-cat");
      if (!trigger) return;

      item.addEventListener("mouseenter", function () { openItem(item, !!current); });
      item.addEventListener("mouseleave", function () { closeItem(item, false); });

      /* Toppnivålänken är en riktig länk till formatets egen sida (Vapes ->
         Alla Vapes osv., href ur kategorikartan). Panelen öppnas med hover,
         Mellanslag eller Pil ned. Bara på enheter utan hover öppnar första
         trycket panelen (som har "Alla ..."-länken) -- annars vore panelen
         onåbar där. */
      var noHover = window.matchMedia && window.matchMedia("(hover: none)");
      /* Knapptrigger (Cannabinoider): klick/Enter växlar panelen. Har
         pekaren redan öppnat den (hover) stänger första klicket den inte. */
      if (trigger.tagName === "BUTTON") {
        item.addEventListener("mouseenter", function () { item.__hz8Hover = true; });
        item.addEventListener("mouseleave", function () { item.__hz8Hover = false; });
        trigger.addEventListener("click", function (e) {
          /* Enter ger click med detail 0; Mellanslag hanteras i keydown. */
          if (!item.classList.contains("is-open")) openItem(item, true);
          else if (!item.__hz8Hover || e.detail === 0) closeItem(item, true);
          else openItem(item, true);
        });
      }
      trigger.addEventListener("click", function (e) {
        if (trigger.tagName === "BUTTON") return;
        if (noHover && noHover.matches && !item.classList.contains("is-open")) {
          e.preventDefault();
          openItem(item, true);
        }
      });

      trigger.addEventListener("keydown", function (e) {
        if (e.key === " " || e.key === "Spacebar") {
          e.preventDefault();
          if (item.classList.contains("is-open")) closeItem(item, true);
          else openItem(item, true);
        } else if (e.key === "ArrowDown") {
          e.preventDefault();
          openItem(item, true);
          var first = item.querySelector(".hz8-dropdown a");
          if (first) first.focus();
        } else if (e.key === "Escape" && item.classList.contains("is-open")) {
          closeItem(item, true);
          focusTrigger(item);
        }
      });

      item.addEventListener("focusout", function (e) {
        /* Stäng bara om fokus lämnar hela item-wrappern (inte vid en
           intern Tab mellan panelens egna länkar/produktkort). */
        if (!item.contains(e.relatedTarget)) closeItem(item, false);
      });
    });

    document.addEventListener("click", function (e) {
      if (current && !current.contains(e.target)) closeItem(current, true);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && current) {
        var item = current;
        closeItem(item, true);
        focusTrigger(item);
      }
    });
  }

  /* ============ Mobil accordion-interaktion ============
     En sektion åt gången (samma princip som desktop, för konsekvent
     beteende mellan brytpunkterna). `inert` utesluter en hopfälld
     panels länkar/produktkort ur både tabbordning och skärmläsare
     samtidigt som max-height-övergången i CSS kan animeras mjukt
     (till skillnad från `hidden`, som inte kan transitionas). */
  function initMobileAccordions(drawer) {
    var sections = Array.prototype.slice.call(drawer.querySelectorAll(".hz8-mobile-accordion"));
    if (!sections.length) return;

    function setInert(panel, isInert) {
      if ("inert" in panel) panel.inert = isInert;
      else if (isInert) panel.setAttribute("aria-hidden", "true");
      else panel.removeAttribute("aria-hidden");
    }

    sections.forEach(function (section) {
      var trigger = section.querySelector(".hz8-mobile-accordion__trigger");
      var panel = section.querySelector(".hz8-mobile-accordion__panel");
      if (!trigger || !panel) return;
      setInert(panel, true);

      trigger.addEventListener("click", function () {
        var isOpen = panel.classList.contains("is-open");
        sections.forEach(function (other) {
          if (other === section) return;
          var otherTrigger = other.querySelector(".hz8-mobile-accordion__trigger");
          var otherPanel = other.querySelector(".hz8-mobile-accordion__panel");
          if (otherPanel && otherPanel.classList.contains("is-open")) {
            otherPanel.classList.remove("is-open");
            setInert(otherPanel, true);
          }
          if (otherTrigger) otherTrigger.setAttribute("aria-expanded", "false");
        });
        panel.classList.toggle("is-open", !isOpen);
        setInert(panel, isOpen);
        trigger.setAttribute("aria-expanded", String(!isOpen));
      });
    });
  }

  window.HZ8.register("header", function (context) {
    if (document.querySelector("[data-hz8-header]")) return;
    var header = context.nativeHeader;
    /* Global header -- körs på ALLA sidtyper, inte bara startsidan.
       Kräver bara att den riktiga #store-header hittades (se
       00-bootstrap.js), inte context.home (som bara finns på
       startsidan). Ingen egen header byggs om det riktiga elementet
       saknas -- gissar/uppfinner aldrig en ersättning. */
    if (!header || header.id !== "store-header") return;
    header.setAttribute("data-hz8-header", "1");

    var leftCol = header.querySelector(".left");
    if (leftCol && !header.querySelector(".hz8-header-nav")) {
      leftCol.insertAdjacentElement("afterend", buildDesktopNav());
    }

    initHeaderEntrance(header);
    initDropdowns(header);

    /* Native loggabilden är en admin-konfigurerad, lågupplöst
       mini-variant (t.ex. "mini-header-hazey.webp") -- byter bara
       src-attributet mot den godkända wordmark-loggan från prototypen.
       Rör INTE <img>-taggens övriga attribut/position i DOM:en, så
       Vues egen bindning till elementet (href, alt osv via samma <a>)
       påverkas inte. */
    var logoImg = header.querySelector(".brand.header-logo img");
    if (logoImg && context.assetBase) {
      logoImg.src = context.assetBase + "hazey-logo.webp";
    }

    /* Mobil-drawer: ersätter INTE native #mobile-menu i DOM:en (den
       döljs bara visuellt via CSS, display:none!important, oavsett
       Vues egen öppen/stängd-transform-state -- den är Vue-hanterad
       och skulle kunna skriva över injicerat innehåll vid ett
       re-render). Vår egen, fristående drawer nedan har samma sex
       kategorier som desktop-navet och triggas av samma riktiga
       hamburgerknapp (dess native klick-hanterare fortsätter köra
       ofarligt i bakgrunden mot den nu dolda native-drawern). */
    if (!document.getElementById("hz8MobileDrawer")) {
      var drawer = buildMobileDrawer(context.assetBase);
      document.body.appendChild(drawer);

      var burger = document.getElementById("mobile-nav-menu") || header.querySelector(".hamburger");
      /* Öppna/stäng, scroll-lås, fokusfälla, Escape och konflikter med
         sök/minicart ägs av HZ8.mobileNav (05a-mobile-nav.js). */
      window.HZ8.mobileNav.initDrawer(drawer, burger);
      initMobileAccordions(drawer);
    }
    var searchTrigger = document.getElementById("mobile-search-trigger");
    var browse = CATEGORIES.filter(function (c) { return !c.campaign; });
    if (searchTrigger) window.HZ8.mobileNav.initSearch(searchTrigger, browse);
    /* Desktop (≥1180 px): Theme 8-popover i stället för Nyehandels breda
       förslagspanel, samma sökmotor som mobilen (05a-mobile-nav.js). */
    window.HZ8.mobileNav.initDesktopSearch(browse);

    initHeaderScroll(header);
    initHeaderTone(header);
  });
})();
