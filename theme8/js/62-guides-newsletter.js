/* "Guider & aktuellt" + nyhetsbrev (2026-10-08). Startsidan, efter FAQ och
   före footern. Referens: theme8/review/guides-newsletter-concepts-2026-10/.

   GUIDER (omgjort 2026-12-04, kontrollerat read-only samma dag):
   - De tre planerade guidesidorna /sv/page/{vad-ar-thcab, vapes-carts-
     eller-buds, sa-arbetar-vi-med-analyser} ger fortfarande 404 och visas
     inte längre, inte heller i previewn. Kapitlet länkar i stället till
     det riktiga artikelbiblioteket (/sv/posts, "Guider & fördjupning")
     och lyfter EN redan publicerad artikel.
   - ARTICLES är ett redaktionellt urval (endast artiklar som innehålls-
     granskningen theme8/review/blog-seo-2026-11/CONTENT-DECISIONS.md
     märkt KLAR, utan hälso- eller sortimentsflaggor). Titel, ingress
     (meta description), bild (og:image) och datum läses från artikelns
     egen sida när kapitlet närmar sig; svarar sidan inte som en riktig
     artikel visas bara bibliotekslänken. Ingen egen artikeltext här.
   - Nyhetsbrev (2026-12-04): samma anrop som Nyehandels egen
     newsletter-form-komponent (foundation.js): POST /frontend-api/
     newsletter-form med {email, g-recaptcha-response} och reCAPTCHA v2
     (window.config.rcsk), som kontaktformuläret i 89-service.js. Felsvaren
     (422 per fält) är verifierade mot servern; tacktexten är Nyehandels
     egen och visas bara efter ett riktigt 2xx-svar.
   - Kunder ser INTE formuläret förrän NEWSLETTER.recipientVerified och
     consentVerified är satta (se round3/NYHETSBREV-KRAV.md): att en
     anmälan når rätt lista (ActiveCampaign enligt integritetspolicyn) och
     att samtyckestexten är godkänd är ännu inte bekräftat. I previewn är
     formuläret skarpt, så att en människa kan göra testanmälan.
   - 10 %-erbjudandet visas bara med offerVerified (rabattkod, villkor och
     leverans verifierade); då skickas även collect_discount som i
     Nyehandels popup. Annars ingen rabatt-copy alls.
   - E-post lagras eller loggas aldrig av den här koden; den skickas bara
     till Nyehandels egen endpoint vid ett aktivt klick. Endast UI-status
     sparas i sessionStorage. Ingen Offer- eller Discount-schema. */
(function () {
  "use strict";

  var HZ8 = window.HZ8;
  var LIBRARY = "/sv/posts";
  var ARTICLES = ["/sv/post/ar-nano-11-lagligt"];
  var ARTICLE_KEY = "hz8-gd-article-v1";
  /* Kortbilder (runda 3): produktfria stämningsbilder, utsnitt och
     gradering ur befintliga Theme 8-assets så att båda korten får samma
     varma ljus (assets/home-guides-2026-12/README.md). De är illustrativa,
     inte artikelns omslag. Saknas en rad används artikelns egen og:image. */
  var ARTICLE_MEDIA = { "/sv/post/ar-nano-11-lagligt": "home-guides-2026-12/guide-botanical-860.webp" };
  var LIBRARY_MEDIA = "home-guides-2026-12/guide-coast-860.webp";
  var MONTHS = ["januari", "februari", "mars", "april", "maj", "juni", "juli", "augusti", "september", "oktober", "november", "december"];
  /* endpoint/success = Nyehandels egna (foundation.js, verifierat
     2026-12-04). Flaggorna sätts först när respektive punkt i
     round3/NYHETSBREV-KRAV.md är bekräftad. */
  var NEWSLETTER = {
    endpoint: "/frontend-api/newsletter-form",
    successText: "Tack, du har registrerats till vårt nyhetsbrev!",
    recipientVerified: false,
    consentVerified: false,
    offerVerified: false,
    termsUrl: null,
    privacyUrl: "/sv/page/integritetspolicy"
  };
  var DISMISS_KEY = "hz8-nl-trigger-dismissed";
  var ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
  var MAIL = '<svg class="hz8-nl__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5.5" width="18" height="13" rx="1.5"/><path d="M3.5 6.5l8.5 6.5 8.5-6.5"/></svg>';
  var CLOSE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

  function previewActive() {
    try { return !!new URLSearchParams(location.search).get("preview"); } catch (e) { return false; }
  }
  function newsletterLive() {
    return !!(NEWSLETTER.endpoint && NEWSLETTER.recipientVerified && NEWSLETTER.consentVerified);
  }
  function offerOn() { return !!(NEWSLETTER.offerVerified && NEWSLETTER.termsUrl); }
  function submitLabel() { return offerOn() ? "Ge mig 10 %" : "Prenumerera"; }

  /* ---------- Guider ---------- */
  /* Rubrikspalt + två redaktionella kort: den verifierade artikeln (fylls
     i när den svarat) och en tydligt märkt ingång till samlingssidan
     /sv/posts. Artikelplatsen är reserverad under laddning och tas bort om
     ingen artikel svarar -- då står kunskapsbankens kort ensamt. */
  function asset(file) { return (window.HZ8_ASSET_BASE || "") + file; }

  function cardHtml(c) {
    return '<article class="hz8-gd-card hz8-gd-card--' + c.kind + '" aria-labelledby="hz8-gd-' + c.kind + '-title">' +
      (c.img ? '<div class="hz8-gd-card__media"><img src="' + HZ8.esc(c.img) + '" alt="" loading="lazy" decoding="async" width="' + c.w + '" height="' + c.h + '"></div>' : '') +
      '<div class="hz8-gd-card__body">' +
      '<p class="hz8-gd-card__meta">' + c.meta + '</p>' +
      '<h3 class="hz8-gd-card__title" id="hz8-gd-' + c.kind + '-title"><a href="' + HZ8.esc(HZ8.link(c.route)) + '">' + HZ8.esc(c.title) + '</a></h3>' +
      (c.text ? '<p class="hz8-gd-card__text">' + HZ8.esc(c.text) + '</p>' : '') +
      '<span class="hz8-gd-card__cta" aria-hidden="true">' + c.cta + ARROW + '</span>' +
      '</div></article>';
  }

  function articleCard(a) {
    var own = ARTICLE_MEDIA[a.route];
    return cardHtml({
      kind: "article", route: a.route, title: a.title, text: a.text, cta: "Läs artikeln",
      img: own ? asset(own) : a.img, w: own ? 860 : 800, h: own ? 344 : 800,
      meta: "Artikel" + (a.date ? ' · <time datetime="' + a.date.iso + '">' + a.date.label + '</time>' : "")
    });
  }

  function libraryCard() {
    return cardHtml({
      kind: "library", route: LIBRARY, title: "Guider & fördjupning", cta: "Till kunskapsbanken",
      meta: "Samlingssida", text: "Alla publicerade guider och artiklar, samlade på ett ställe.",
      img: asset(LIBRARY_MEDIA), w: 860, h: 344
    });
  }

  function guidesHtml() {
    return '<section class="hz8-home__section hz8-gd" aria-labelledby="hz8-gd-title">' +
      '<div class="hz8-gd__intro">' +
      '<p class="hz8-gd__kicker">Kunskap &amp; inspiration</p>' +
      '<h2 class="hz8-gd__title" id="hz8-gd-title">Guider &amp; aktuellt</h2>' +
      '<p class="hz8-gd__lead">Artiklar om cannabinoider och vad som gäller i Sverige, samlade i vår kunskapsbank.</p>' +
      '</div>' +
      '<div class="hz8-gd__cards"><div class="hz8-gd__slot" data-hz8-loading></div>' + libraryCard() + '</div>' +
      '</section>';
  }

  /* Hämtar artikelns egen sida: 200, samma sökväg efter ev. omdirigering
     och en riktig rubrik krävs -- annars null. */
  function readArticle(route) {
    return fetch(route, { credentials: "same-origin" }).then(function (r) {
      if (r.status !== 200 || HZ8.path(r.url).split("?")[0].replace(/\/$/, "") !== route) return null;
      return r.text().then(function (t) {
        var doc = new DOMParser().parseFromString(t, "text/html");
        var h1 = doc.querySelector("h1");
        var title = h1 ? h1.textContent.replace(/\s+/g, " ").trim() : "";
        if (!title || /hittades inte/i.test(title)) return null;
        var meta = function (sel) { var m = doc.querySelector(sel); return m ? (m.getAttribute("content") || "").trim() : ""; };
        var img = meta('meta[property="og:image"]');
        var d = (doc.body ? doc.body.textContent : "").match(/Publicerad\s+(\d{4})-(\d{2})-(\d{2})/);
        return {
          route: route, title: title, text: meta('meta[name="description"]'),
          img: /^https:\/\//.test(img) ? img : "",
          date: d ? { iso: d[1] + "-" + d[2] + "-" + d[3], label: +d[3] + " " + MONTHS[+d[2] - 1] + " " + d[1] } : null
        };
      });
    }).catch(function () { return null; });
  }

  function firstArticle() {
    try { var c = JSON.parse(sessionStorage.getItem(ARTICLE_KEY) || "null"); if (c && c.route && ARTICLES.indexOf(c.route) !== -1) return Promise.resolve(c); } catch (e) { /* privat läge */ }
    var i = 0;
    function next() {
      if (i >= ARTICLES.length) return Promise.resolve(null);
      return readArticle(ARTICLES[i++]).then(function (a) { return a || next(); });
    }
    return next().then(function (a) {
      if (a) { try { sessionStorage.setItem(ARTICLE_KEY, JSON.stringify(a)); } catch (e) { /* privat läge */ } }
      return a;
    });
  }

  function fillFeature(section) {
    var slot = section.querySelector(".hz8-gd__slot");
    var started = false;
    function run() {
      if (started) return; started = true;
      firstArticle().then(function (a) {
        if (a) { slot.outerHTML = articleCard(a); }
        else { slot.parentNode.removeChild(slot); section.classList.add("hz8-gd--solo"); }
      });
    }
    if (!("IntersectionObserver" in window)) return run();
    var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { io.disconnect(); run(); } }, { rootMargin: "1400px 0px" });
    io.observe(section);
  }

  /* ---------- Nyhetsbrev (delad formulärfabrik) ---------- */
  var formSeq = 0;
  function formHtml(variant) {
    var n = ++formSeq;
    var id = "hz8-nl-email-" + n;
    return '<form class="hz8-nl-form hz8-nl-form--' + variant + '" novalidate>' +
      '<div class="hz8-nl-form__row">' +
      '<label class="hz8-visually-hidden" for="' + id + '">E-postadress</label>' +
      '<input class="hz8-nl-form__input" id="' + id + '" name="email" type="email" inputmode="email" autocomplete="email" required maxlength="160" placeholder="Din e-postadress" aria-describedby="' + id + '-err ' + id + '-terms">' +
      '<button class="hz8-nl-form__submit" type="submit"><span>' + submitLabel() + '</span>' + ARROW + '</button></div>' +
      '<p class="hz8-nl-form__error" id="' + id + '-err" hidden></p>' +
      '<div class="hz8-nl-form__captcha" hidden><div class="hz8-nl-form__captcha-box"></div><p class="hz8-nl-form__error" id="' + id + '-captcha-err" hidden></p></div>' +
      '<p class="hz8-nl-form__terms" id="' + id + '-terms">Vi använder din e-postadress för nyhetsbrevet. Avsluta när du vill via länken i mejlet. Läs mer i vår <span class="hz8-nowrap"><a href="' + HZ8.esc(HZ8.link(NEWSLETTER.privacyUrl)) + '">integritetspolicy</a>.</span>' +
      (offerOn() ? ' <a href="' + HZ8.esc(HZ8.link(NEWSLETTER.termsUrl)) + '">Villkor för rabatten</a>.' : '') + '</p>' +
      (previewActive() && !newsletterLive() ? '<p class="hz8-nl-form__note">Förhandsvisning: formuläret är dolt för kunder tills mottagare och samtycke är bekräftade. En anmälan här skickas på riktigt till Nyehandel.</p>' : '') +
      '<p class="hz8-nl-form__status" role="status" aria-live="polite"></p></form>';
  }

  /* reCAPTCHA v2 som Nyehandels egen komponent: laddas först när någon
     interagerar med formuläret (fokus/tryck), sedan explicit render. */
  var captchaWait = null;
  function loadCaptcha() {
    if (window.grecaptcha && window.grecaptcha.render) return Promise.resolve(window.grecaptcha);
    if (captchaWait) return captchaWait;
    captchaWait = new Promise(function (resolve, reject) {
      var done = false;
      function ok() { if (!done && window.grecaptcha && window.grecaptcha.render) { done = true; resolve(window.grecaptcha); } }
      window.hz8RecaptchaLoaded = ok;
      if (!document.querySelector('script[src*="recaptcha/api.js"]')) {
        var sc = document.createElement("script");
        var hl = (window.config && window.config.locale) || "sv";
        sc.src = "https://www.google.com/recaptcha/api.js?render=explicit&onload=hz8RecaptchaLoaded&hl=" + encodeURIComponent(hl);
        sc.async = true; sc.defer = true;
        sc.onerror = function () { if (!done) { done = true; reject(new Error("captcha")); } };
        document.head.appendChild(sc);
      }
      /* Annan sidkod kan redan ha laddat skriptet med egen onload. */
      var t = window.setInterval(function () { ok(); if (done) window.clearInterval(t); }, 250);
      window.setTimeout(function () { window.clearInterval(t); if (!done) { done = true; captchaWait = null; reject(new Error("captcha")); } }, 15000);
    });
    return captchaWait;
  }

  function submitNewsletter(email, token) {
    var body = { email: email, "g-recaptcha-response": token };
    if (offerOn()) body.collect_discount = true;
    return fetch(NEWSLETTER.endpoint, { method: "POST", credentials: "same-origin", headers: HZ8.apiHeaders(), body: JSON.stringify(body) })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, status: r.status, data: d }; });
      }, function () { return { ok: false, status: 0, data: {} }; });
  }

  function wireForm(form, onSuccess) {
    var input = form.querySelector("input[type=email]");
    var err = form.querySelector("#" + input.id + "-err");
    var capWrap = form.querySelector(".hz8-nl-form__captcha");
    var capBox = form.querySelector(".hz8-nl-form__captcha-box");
    var capErr = form.querySelector("#" + input.id + "-captcha-err");
    var btn = form.querySelector(".hz8-nl-form__submit");
    var label = btn.querySelector("span");
    var status = form.querySelector(".hz8-nl-form__status");
    var key = window.config && window.config.rcsk;
    var widget = null;
    function show(el, msg) { el.textContent = msg || ""; el.hidden = !msg; }
    function setErr(msg) { show(err, msg); if (msg) input.setAttribute("aria-invalid", "true"); else input.removeAttribute("aria-invalid"); }
    function setStatus(kind, msg) { status.className = "hz8-nl-form__status" + (kind ? " is-" + kind : ""); status.textContent = msg || ""; }
    function renderCaptcha() {
      if (widget !== null || !key) return;
      loadCaptcha().then(function (g) {
        if (widget !== null) return;
        capWrap.hidden = false;
        try { widget = g.render(capBox, { sitekey: key, callback: function () { show(capErr, ""); } }); } catch (e) { widget = null; }
      }).catch(function () {
        setStatus("error", "Säkerhetskontrollen kunde inte laddas. Ladda om sidan och försök igen.");
      });
    }
    if (!key) { btn.disabled = true; setStatus("error", "Anmälan är inte tillgänglig just nu."); return; }
    form.addEventListener("focusin", renderCaptcha);
    form.addEventListener("pointerdown", renderCaptcha);
    input.addEventListener("input", function () { if (input.checkValidity()) setErr(""); });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (btn.getAttribute("aria-busy") === "true") return;
      var email = input.value.trim();
      setStatus("", "");
      if (!email || !input.checkValidity()) { setErr("Skriv en giltig e-postadress, till exempel namn@exempel.se."); input.focus(); return; }
      setErr("");
      renderCaptcha();
      var token = widget !== null && window.grecaptcha ? window.grecaptcha.getResponse(widget) : "";
      if (!token) { show(capErr, "Bekräfta att du inte är en robot."); return; }
      show(capErr, "");
      btn.setAttribute("aria-busy", "true"); btn.disabled = true; label.textContent = "Skickar…";
      submitNewsletter(email, token).then(function (res) {
        if (res.ok) {
          setStatus("success", NEWSLETTER.successText);
          input.value = "";
          if (onSuccess) onSuccess(res.data);
          return;
        }
        var errs = (res.data && res.data.errors) || {};
        var fieldErr = false;
        if (errs.email) { setErr([].concat(errs.email)[0]); fieldErr = true; input.focus(); }
        if (errs["g-recaptcha-response"]) { show(capErr, [].concat(errs["g-recaptcha-response"])[0]); fieldErr = true; }
        if (!fieldErr) {
          setStatus("error", res.status === 419 ? "Sidan har varit öppen länge. Ladda om sidan och försök igen." :
            res.status === 0 ? "Ingen kontakt med servern. Kontrollera anslutningen och försök igen." :
            "Det gick inte att registrera dig just nu. Försök igen – din e-postadress finns kvar i fältet.");
        }
      }).then(function () {
        btn.removeAttribute("aria-busy"); btn.disabled = false; label.textContent = submitLabel();
        if (widget !== null && window.grecaptcha) { try { window.grecaptcha.reset(widget); } catch (x) { /* ignorera */ } }
      });
    });
  }

  function signupHtml() {
    return '<section class="hz8-home__section hz8-nl" aria-labelledby="hz8-nl-title"><div class="hz8-nl__card">' +
      '<div class="hz8-nl__offer">' + MAIL +
      '<div><h2 class="hz8-nl__title" id="hz8-nl-title">' + (offerOn() ? "10 % på din första order" : "Nyheter från Hazey") + '</h2>' +
      '<p class="hz8-nl__text">Få produktnyheter, guider och utvalda lanseringar<span class="hz8-nl__more"> – utan onödigt brus</span>.</p></div></div>' +
      formHtml("inline") + '</div></section>';
  }

  /* Mobil: liten sticky etikett -> tillgängligt bottom sheet. */
  function mountSticky(home) {
    if (!offerOn()) return; /* etiketten är ett erbjudande -- bara med verifierat erbjudande */
    var mq = window.matchMedia("(max-width: 767px)");
    var dismissed = false;
    try { dismissed = sessionStorage.getItem(DISMISS_KEY) === "1"; } catch (e) { /* privat läge */ }
    if (dismissed) return;
    var wrap = document.createElement("div");
    wrap.className = "hz8-nl-sticky";
    wrap.innerHTML =
      '<div class="hz8-nl-tab" hidden>' +
      '<button type="button" class="hz8-nl-tab__open" aria-haspopup="dialog" aria-controls="hz8-nl-sheet">Få 10 % på första ordern' + ARROW + '</button>' +
      '<button type="button" class="hz8-nl-tab__close" aria-label="Stäng erbjudandet">' + CLOSE + '</button></div>' +
      '<div class="hz8-nl-sheet" id="hz8-nl-sheet" role="dialog" aria-modal="true" aria-labelledby="hz8-nl-sheet-title" hidden>' +
      '<div class="hz8-nl-sheet__backdrop" data-hz8-nl-close></div>' +
      '<div class="hz8-nl-sheet__panel">' +
      '<button type="button" class="hz8-nl-sheet__close" data-hz8-nl-close aria-label="Stäng">' + CLOSE + '</button>' +
      '<p class="hz8-nl__badge hz8-nl__badge--sheet" aria-hidden="true">10 %</p>' +
      '<h2 class="hz8-nl__title" id="hz8-nl-sheet-title">10 % på din första order</h2>' +
      '<p class="hz8-nl__text">Få produktnyheter, guider och utvalda lanseringar – utan onödigt brus.</p>' +
      formHtml("sheet") + '</div></div>';
    document.body.appendChild(wrap);
    var tab = wrap.querySelector(".hz8-nl-tab");
    var openBtn = wrap.querySelector(".hz8-nl-tab__open");
    var sheet = wrap.querySelector(".hz8-nl-sheet");
    var release = null;
    var state = { pastHero: false, footer: false, open: false, done: false, gone: false };

    function blocked() {
      return document.documentElement.classList.contains("hz8-scroll-locked") && !state.open ||
        document.body.classList.contains("hz8-scroll-locked") ||
        !!document.querySelector("#cart-side-wrap.is-active");
    }
    function sync() {
      var show = mq.matches && state.pastHero && !state.footer && !state.open && !state.done && !state.gone && !blocked();
      tab.hidden = !show;
    }
    function open() {
      state.open = true; sheet.hidden = false; sync();
      HZ8.lockScroll();
      window.requestAnimationFrame(function () { sheet.classList.add("is-open"); });
      release = HZ8.trapFocus(sheet, close);
      var input = sheet.querySelector("input"); if (input) input.focus({ preventScroll: true });
    }
    function close() {
      if (!state.open) return;
      state.open = false; sheet.classList.remove("is-open"); sheet.hidden = true;
      HZ8.unlockScroll();
      if (release) release(); release = null;
      sync();
      if (!tab.hidden) openBtn.focus({ preventScroll: true });
    }
    openBtn.addEventListener("click", open);
    wrap.querySelector(".hz8-nl-tab__close").addEventListener("click", function () {
      state.gone = true; sync();
      try { sessionStorage.setItem(DISMISS_KEY, "1"); } catch (e) { /* privat läge */ }
    });
    sheet.querySelectorAll("[data-hz8-nl-close]").forEach(function (b) { b.addEventListener("click", close); });
    wireForm(sheet.querySelector("form"), function () { state.done = true; window.setTimeout(close, 1600); });

    var hero = document.querySelector(".hz8-hero") || document.querySelector("[data-hz8-hero]");
    var footer = home.querySelector(".hz8-footer");
    if ("IntersectionObserver" in window) {
      if (hero) new IntersectionObserver(function (en) { state.pastHero = !en[0].isIntersecting && en[0].boundingClientRect.top < 0; sync(); }).observe(hero);
      else state.pastHero = true;
      if (footer) new IntersectionObserver(function (en) { state.footer = en[0].isIntersecting; sync(); }).observe(footer);
    }
    /* Meny/varukorg: reagera på klassändringar, ingen polling. */
    var mo = new MutationObserver(sync);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    mo.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    var cart = document.getElementById("cart-side-wrap");
    if (cart) mo.observe(cart, { attributes: true, attributeFilter: ["class"] });
    if (mq.addEventListener) mq.addEventListener("change", function () { if (!mq.matches) close(); sync(); });
  }

  /* Samma mottagare, samtycke, validering och skydd som på startsidan.
     Kampanjer öppnar aldrig ett formulär med enbart ?preview. */
  HZ8.mountOffersNewsletter = function (host) {
    if (!newsletterLive() || host.querySelector("form")) return false;
    host.insertAdjacentHTML("beforeend", formHtml("offers"));
    wireForm(host.querySelector("form"));
    return true;
  };

  HZ8.register("homepage-guides-newsletter", function (context) {
    if (!context.home) return;
    var home = context.home;
    var footer = home.querySelector(".hz8-footer");
    var preview = previewActive();
    function insert(html) {
      var holder = document.createElement("div");
      holder.innerHTML = html;
      var el = holder.firstChild;
      if (footer) home.insertBefore(el, footer); else home.appendChild(el);
      return el;
    }
    var guides = insert(guidesHtml());
    /* Mobilens svepbara kortrad: Chrome rullar inte raden när fokus når
       ett delvis synligt kort -- rulla kortet in i raden vid tangentfokus. */
    guides.querySelector(".hz8-gd__cards").addEventListener("focusin", function (e) {
      var rail = e.currentTarget, card = e.target.closest(".hz8-gd-card");
      if (!card || rail.scrollWidth <= rail.clientWidth) return;
      var pad = parseFloat(getComputedStyle(rail).scrollPaddingLeft) || 0;
      rail.scrollLeft += card.getBoundingClientRect().left - rail.getBoundingClientRect().left - pad;
    });
    fillFeature(guides);

    var signupShown = preview || newsletterLive();
    if (!signupShown) return;
    /* Signupen ligger i flödet direkt före footern på alla bredder
       (runda 2, 2026-12-04). Startsidan monterar därför inte längre den
       mobila sticky-etiketten (mountSticky) -- två konkurrerande vägar
       till samma erbjudande. Funktionen finns kvar för en ev. annan sida. */
    var nl = insert(signupHtml());
    wireForm(nl.querySelector("form"));
  });
})();
