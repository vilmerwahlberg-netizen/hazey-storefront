(function () {
  "use strict";

  /* Footern är gemensam för alla sidtyper -- exakt samma markup som
     startsidan redan använder, nu även monterad på övriga sidor.
     TASK 17: THCA-B -> thca-b och CBD -> cbd (importerade kategorier). */
  function footerHTML() {
    return '<footer class="hz8-footer"><div class="hz8-footer__inner"><div class="hz8-footer__brand"><strong>HAZEY.se</strong><em>Good Plants. Brighter Days.</em></div><div class="hz8-footer__col"><b>Shop</b><a href="/sv/categories/alla-produkter">Alla produkter</a><a href="/sv/page/vara-bastsaljare">Bästsäljare</a><a href="/sv/page/butik" data-hz8-about-link>Butik</a></div><div class="hz8-footer__col"><b>Kundservice</b><a href="/sv/page/kontakt">Kontakta oss</a><a href="/sv/page/faq">Vanliga frågor</a><a href="/sv/page/kop-och-leveransvillkor">Köp- &amp; leveransvillkor</a><a href="/sv/page/integritetspolicy">Integritets- &amp; cookiepolicy</a><a href="/sv/page/kontakt#aterforsaljare">Bli återförsäljare</a><a href="/sv/account">Mitt konto</a></div><div class="hz8-footer__col"><b>Populära kategorier</b><a href="/sv/categories/thca-b">THCA-B</a><a href="/sv/categories/alla-vapes">Vapes</a><a href="/sv/categories/blommor-buds">Buds</a><a href="/sv/categories/hasch">Hasch</a><a href="/sv/categories/cbd">CBD</a><a href="/sv/categories/magic-sauce">Magic Sauce</a></div><div class="hz8-footer__col"><b>Följ oss</b><a href="https://www.instagram.com/hazey.se/">Instagram</a></div><div class="hz8-footer__col hz8-footer__col--nl"><b>Kontakt</b><div class="hz8-footer__contact"><a href="mailto:Hej@hazey.se">Hej@hazey.se</a><a href="mailto:Butik@hazey.se">Butik@hazey.se (återförsäljare)</a></div></div></div><div class="hz8-footer__trustrow"><span>Säker betalning</span><span>Diskret frakt</span><span>Skickas från Sverige</span><span>18+ åldersgräns</span></div><div class="hz8-footer__disclaimer"><p>Du måste vara minst 18 år för att handla på Hazey.se. Våra produkter är avsedda för samlings- och prydnadsändamål. Förvaras oåtkomligt för barn. Vi uppmanar inte till användning eller konsumtion av produkterna.</p></div><div class="hz8-footer__bottom"><div class="hz8-footer__pay"><span>Trygg betalning</span><img src="https://www.hazey.se/wp-content/uploads/2023/04/Swish-Logo-Secondary-Light-BG.png" alt="Swish" loading="lazy"></div><span>© 2026 Hazey.se · Stockholm, Sweden · Alla rättigheter förbehållna.</span><span>Kvalitet idag. En grönare morgondag.</span></div></footer>';
  }
  window.HZ8.footerHTML = footerHTML;

  /* Nyhetsbrev (2026-09-30): kolumnen lovade "10% på ditt första köp"
     med anmälan via kontaktsidans mailto:-formulär -- det finns ingen
     registrering och ingen rabattkod som delas ut. Löftet är borttaget
     tills Nyehandels nyhetsbrevsformulär är aktiverat (theme8/blocks/
     INFO-PAGES.md); kolumnen visar i stället kontaktadresserna.

     Footerkorrigeringar (visuell QA 2026-09-28), gemensamma för alla sidor:
     - "Om oss" visas bara när en Om oss-sida faktiskt är publicerad
       (den finns inte i Nyehandel ännu) -- annars leder länken, med rätt
       namn, till Butik-sidan som den tidigare felaktigt kallade "Om oss".
     - Mobil: länkgrupperna blir fällbara (native <details>-beteende via
       knapp + aria-expanded); juridisk text och kontakt syns alltid. */
  function enhanceFooter(footer) {
    if (!footer || footer.getAttribute("data-hz8-enhanced")) return;
    footer.setAttribute("data-hz8-enhanced", "1");
    /* Nyehandels egen (dolda) footer listar alla publicerade sidor --
       finns en Om oss-sida där används den, utan extra nätverksanrop. */
    var about = footer.querySelector("[data-hz8-about-link]");
    var nativeAbout = Array.prototype.find.call(document.querySelectorAll("footer.page-footer .page-links a[href]"), function (a) {
      return /\/page\/om-(oss|hazey)\/?$/.test(a.getAttribute("href")) || /^om (oss|hazey)$/i.test(a.textContent.trim());
    });
    if (about && nativeAbout) { about.href = nativeAbout.getAttribute("href"); about.textContent = "Om oss"; }
    var mq = window.matchMedia("(max-width: 767px)");
    var cols = footer.querySelectorAll(".hz8-footer__col:not(.hz8-footer__col--nl)");
    Array.prototype.forEach.call(cols, function (col, i) {
      var head = col.querySelector("b");
      if (!head) return;
      var id = "hz8-footer-col-" + i;
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "hz8-footer__toggle";
      btn.textContent = head.textContent;
      btn.setAttribute("aria-controls", id);
      var panel = document.createElement("div");
      panel.className = "hz8-footer__links";
      panel.id = id;
      Array.prototype.slice.call(col.querySelectorAll("a")).forEach(function (a) { panel.appendChild(a); });
      head.replaceWith(btn);
      col.appendChild(panel);
      function sync() {
        var collapsible = mq.matches;
        btn.disabled = !collapsible;
        btn.setAttribute("aria-expanded", collapsible ? String(col.classList.contains("is-open")) : "true");
        panel.hidden = collapsible && !col.classList.contains("is-open");
      }
      btn.addEventListener("click", function () { col.classList.toggle("is-open"); sync(); });
      if (mq.addEventListener) mq.addEventListener("change", sync); else mq.addListener(sync);
      sync();
    });
  }
  window.HZ8.enhanceFooter = enhanceFooter;

  window.HZ8.register("homepage-social-footer", function (context) {
    if (!context.home) return;
    var wrapper = document.createElement("div");
    /* Kundomdömena ligger i 55-reviews.js (riktig data, 2026-10-08). */
    /* Startsidans FAQ (2026-12-03): frågor och svar ordagrant från Hazeys
       befintliga FAQ-sida (/sv/page/faq, läst READ-ONLY 2026-12-03) -- inga
       egna påståenden om laglighet, leverans, betalning eller retur.
       Fler svar (labbtest, THC-halt, cannabinoider, åldersgräns) finns på
       FAQ-sidan, som länkas. Semantiska <details>/<summary>, alla stängda. */
    var FAQ = [
      ["Är Hazeys produkter lagliga i Sverige?", "Ja. Vi säljer endast cannabinoider som är lagliga i Sverige och håller oss löpande uppdaterade mot gällande lagstiftning. Våra produkter håller en THC-halt under gränsvärdet och är avsedda för samlings- och prydnadsändamål. Skulle rättsläget för en specifik cannabinoid ändras tar vi omedelbart bort produkten ur sortimentet."],
      ["Hur snabbt får jag min beställning?", "Vi skickar från Sverige inom 1–2 vardagar. Du får ett spårningsnummer via mail så snart paketet har lämnat oss. Fri frakt på alla beställningar över 499 kr."],
      ["Skickar ni diskret?", "Alltid. Alla paket skickas i neutralt, omärkt emballage – varken avsändare eller produkt framgår på utsidan. Din integritet är lika viktig för oss som för dig."],
      ["Hur betalar jag?", "Du betalar tryggt och enkelt med Swish direkt i kassan."],
      ["Kan jag ångra mitt köp eller returnera en vara?", 'Kontakta oss på <a href="mailto:Hej@hazey.se">Hej@hazey.se</a> så hjälper vi dig. Detaljer om ångerrätt och retur hittar du i våra <a href="/sv/page/kop-och-leveransvillkor">köp- och leveransvillkor</a>.']
    ];
    /* Ordning (2026-12-04): rubrik -> frågor -> vägen vidare, så att
       mobilen visar svaren direkt under rubriken. Hela FAQ-sidan är
       huvudvägen (pil), kundtjänst sekundär. */
    var ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
    wrapper.innerHTML = '<section class="hz8-home__section hz8-faq" aria-labelledby="hz8-faq-title"><div class="hz8-faq__intro"><p class="hz8-faq__kicker">Vanliga frågor</p><h2 class="hz8-faq__title" id="hz8-faq-title"><span class="hz8-faq__t-wide">Har du frågor?</span><span class="hz8-faq__t-narrow">Vanliga frågor</span></h2></div><div class="hz8-faq__list">' +
      FAQ.map(function (f) { return '<details><summary>' + f[0] + '</summary><div class="hz8-faq__a"><p>' + f[1] + '</p></div></details>'; }).join("") +
      '</div><div class="hz8-faq__more"><a class="hz8-faq__all" href="' + window.HZ8.esc(window.HZ8.link("/sv/page/faq")) + '">Alla vanliga frågor' + ARROW + '</a><p class="hz8-faq__text"><span class="hz8-faq__help">Kontakta vår kundtjänst så får du snabbt och personligt svar. </span><a href="' + window.HZ8.esc(window.HZ8.link("/sv/page/kontakt")) + '">Kontakta oss</a></p></div></section>'
      /* Footer kompletterad (2026-09-25) med innehåll som redan finns på
         Theme 6/livesajten (hämtat READ-ONLY från https://hazeyse.
         nyehandel.se/, inget ändrat där) -- ansvarstext, utökad
         Kundservice, ny "Populära kategorier"-kolumn (samma länkar som
         headerns egna kategorier, se 05-header.js CATEGORIES), kontakt-
         mejl, nyhetsbrevets erbjudandetext, trygghetsrad och Swish-
         betalningslogga. "Labbtestade produkter" (som FINNS på Theme 6:s
         trygghetsrad) är MEDVETET utelämnad -- uppdraget listade bara
         4 specifika trygghetspunkter, inte den femte, och ingen ny
         hälso-/effektrelaterad formulering ska läggas till utan
         uttryckligt godkännande. */;

    wrapper.innerHTML += footerHTML();
    while (wrapper.firstChild) context.home.appendChild(wrapper.firstChild);
    enhanceFooter(context.home.querySelector(".hz8-footer"));
  });

  /* Övriga sidtyper: samma footer före Nyehandels egen footer, som
     döljs visuellt (den finns kvar i DOM:en). Kassan kör inte Theme 8. */
  window.HZ8.register("global-footer", function (context) {
    if (context.home || context.page === "home" || document.querySelector(".hz8-footer")) return;
    var native = document.querySelector("footer.page-footer") || document.querySelector("#store-instance > footer, body > footer");
    var shell = document.createElement("div");
    shell.className = "hz8-footer-shell";
    shell.innerHTML = footerHTML();
    enhanceFooter(shell.querySelector(".hz8-footer"));
    if (native && native.parentNode) {
      native.parentNode.insertBefore(shell, native);
      native.classList.add("hz8-native-footer-hidden");
    } else {
      (document.getElementById("store-instance") || document.body).appendChild(shell);
    }
  });
})();
