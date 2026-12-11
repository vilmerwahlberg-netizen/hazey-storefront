/* Produkt-FAQ för vapes, buds och hasch (2026-12-11).

   Tre återanvändbara mallar -- vape, buds och hasch -- som fylls med fakta
   per familj (serie/ämne, producent, modell). Liknande produkter delar svar
   där fakta är desamma; där fakta skiljer sig har familjen egna svar.
   En familj saknar hellre en fråga än får ett gissat svar: frågor utan
   belagt svar finns inte med (se FAQ-SLUTLIG-2026-12-11.md i
   theme8/review/product-faq-2026-12-11/ för luckorna).

   Underlag: ägarens granskade FAQ (HZY/migrering/faq-granskning-2026-12-11/
   FAQ-RUNDA2-2026-12-11.*) och ägarens beslut 2026-12-11. Produktfakta
   kommer ur respektive produkttext i Nyehandel och ur tillverkarens egna
   sidor. Inga paketfrågor (paketregler står vid paketvalet).

   Används av 85-pdp-pilot.js (standardflödet) och 85d-pdp-chapters.js
   (produkter med författat innehåll i 85c). Familjen väljs på produkt-id
   -- inventeringen är alltså exakt och granskningsbar. Borttagna THCA-B-
   produkter (THCaB) finns inte här och får ingen FAQ.

   Laglighet: svaret ska börja med "Ja," enligt ägaren, men får bara visas
   när familjens innehåll och svenska myndighetskällor är kontrollerade.
   LEGAL_OK är tom tills dess -- frågan visas då inte alls. */
(function () {
  "use strict";
  var HZ8 = window.HZ8;
  var TERMS = "/sv/page/kop-och-leveransvillkor";
  var MAIL = '<a href="mailto:hej@hazey.se">hej@hazey.se</a>';

  /* ---- Gemensamma svar (godkända av ägaren 2026-12-11) ---- */
  function terms(t) { return '<a href="' + HZ8.link(TERMS) + '">' + t + "</a>"; }
  var COMMON = {
    defect: function () {
      return { q: "Vad gör jag om produkten är felaktig eller inte fungerar?",
        a: "Mejla " + MAIL + " med ordernummer och en beskrivning av felet. Bifoga gärna en bild eller film som visar problemet, så hjälper vi dig vidare. Reklamationer hanteras enligt våra " + terms("köp- och leveransvillkor") + "." };
    },
    /* Ägarens godkända riktning + villkorens egen regel (avsnitt 5,
       "Reklamationer & förseningar", läst 2026-12-11). Ordet
       "leveransgaranti" används inte: villkoren definierar ingen. */
    lost: function () {
      return { q: "Vad gör jag om paketet inte kommer fram?",
        a: "Vi ansvarar för att din beställning kommer fram till dig. Följ paketet med länken i mejlet med spårningsnumret. Har det inte kommit inom leveranstiden, mejla " + MAIL + " med ditt ordernummer så utreder vi vad som hänt och hjälper dig att lösa det. Enligt våra " + terms("köp- och leveransvillkor") + " ersätts ett bortkommet paket efter 14 dagar, och vid en försening på mer än 14 dagar betalar vi tillbaka frakten." };
    }
  };

  /* ---- Labbrapporter: efter verkligt dokumentläge på sidan ----
     lab = { kind: "all" | "some" | "product" | "none", n, strain } */
  function labItem(lab) {
    var a;
    lab = lab || { kind: "none" };
    if (lab.kind === "all") a = "Ja, du hittar en uppladdad labbrapport för varje strain på produktsidan. Har du frågor om underlaget, mejla " + MAIL + " så hjälper vi dig.";
    else if (lab.kind === "some" && lab.n > 1) a = "Ja, du hittar uppladdade labbrapporter på produktsidan för flera av våra strains. Hittar du inte rapporten för just den strain du söker, mejla " + MAIL + " så hjälper vi dig med underlaget.";
    else if (lab.kind === "some") a = "Ja, på produktsidan finns en uppladdad labbrapport för " + esc(lab.strain || "en av strainsen") + ". Söker du underlag för en annan strain, mejla " + MAIL + " så hjälper vi dig.";
    else if (lab.kind === "product") a = "Ja, det finns ett uppladdat analysdokument på produktsidan. Det är inte namngivet efter någon strain, så mejla " + MAIL + " om du vill ha underlag för en viss strain.";
    else a = "Det finns ingen uppladdad labbrapport för den här produkten just nu. Mejla " + MAIL + " så hjälper vi dig med underlaget.";
    return { q: "Finns det labbrapporter?", a: a };
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* ---- Producenter (en gemensam text per varumärke) ----
     Bara uppgifter med källa; se FAQ-SLUTLIG för källorna. */
  var MAKER = {
    "magic-farmers": { q: "Vilka är Magic Farmers?", a: "Magic Farmers är ett varumärke i den schweiziska Green Brothers-gruppen, som beskriver sin företagsstart 2017 och har bakgrund inom odling, extraktion och utveckling av cannabinoidprodukter. Magic Farmers ligger bakom Magic Sauce och D10." },
    "tatra-hemp": { q: "Vilka är Tatra Hemp?", a: "Tatra Hemp är ett slovakiskt hampavarumärke som grundades 2021 och tillhör Seedstore s.r.o. i Prešov. De står bakom Nano-serien, där Nano 11 är en av deras produktserier." },
    hero: { q: "Vilka är Hero?", a: "Hero är producenten bakom Hero's Core, High Life och El Gringo i vårt sortiment." },
    faraoh: { q: "Vilka är Faraoh?", a: "Faraoh är producenten bakom THCbA- och THCB-vaparna i vårt sortiment." },
    cookies: { q: "Vilka är Cookies?", a: "Cookies är ett cannabisvarumärke som grundades av Berner i San Francisco. I Europa distribueras Cookies hampaprodukter av Green Brothers-gruppen, som också står bakom Magic Farmers." },
    "cbd-group": { q: "Vilka är CBD Group?", a: "CBD Group är producenten bakom H4CBD- och THCV-vaparna från CBD Group i vårt sortiment." },
    canapuff: { q: "Vilka är Canapuff?", a: "Canapuff är ett tjeckiskt varumärke som grundades i Plzeň och lanserades 2020. I vårt sortiment finns deras H4CBD-, CBN- och THCV-vapes." },
    canntropy: { q: "Vilka är Canntropy?", a: "Canntropy är ett tjeckiskt varumärke som drivs av Brands of Hemp s.r.o. i Příbram. I vårt sortiment finns deras H4CBD- och THCV-vapes." },
    euphoria: { q: "Vilka är Euphoria?", a: "Euphoria är producenten bakom THCV-vapen från Euphoria i vårt sortiment." },
    hazey: { q: "Vem står bakom produkten?", a: "Produkten säljs under vårt eget namn, Hazey.se." }
  };

  /* ---- Förvaring (ur respektive produktanvisning) ---- */
  var STORE = {
    msVape: "Förvara vapen stående, mörkt och svalt, skyddad från direkt sol och stark värme. Förvara den oåtkomligt för barn.",
    cartCool: "Förvara carten stående, mörkt och svalt. Förvara den oåtkomligt för barn.",
    vapeCool: "Förvara vapen stående, mörkt och svalt. Förvara den oåtkomligt för barn.",
    fridge: "Förvara vapen stående i kylskåp, under 5 °C. Förvara den oåtkomligt för barn.",
    h4cbd: "Förvara vapen svalt och mörkt, helst stående. Innehållet kan kristallisera eller bli lite klibbigt med tiden. Värm då vapen försiktigt mellan händerna så återfår innehållet sin konsistens. Förvara den oåtkomligt för barn.",
    dryCool: "Förvara vapen stående på ett torrt och svalt ställe. Förvara den oåtkomligt för barn.",
    mfFlower: "Förvara buds och hasch mörkt och högst i rumstemperatur, i en väl försluten förpackning. Förvara dem oåtkomligt för barn.",
    mfBuds: "Förvara budsen mörkt och högst i rumstemperatur, i en väl försluten förpackning. Förvara dem oåtkomligt för barn.",
    mfHash: "Förvara haschet mörkt och högst i rumstemperatur, i en väl försluten förpackning. Förvara det oåtkomligt för barn.",
    nano: "Förvara buds och hasch mörkt och i rumstemperatur, i väl försluten originalförpackning. Förvara dem oåtkomligt för barn.",
    cookiesBuds: "Förvara budsen mörkt och i rumstemperatur, gärna i en glasburk. Förvara dem oåtkomligt för barn.",
    cookiesHash: "Förvara haschet mörkt, svalt och torrt, i originalförpackningen eller en lufttät glasburk. Förvara det oåtkomligt för barn.",
    gringo: "Förvara haschet mörkt och i rumstemperatur, gärna i en glasburk. Förvara det oåtkomligt för barn."
  };

  /* ---- Familjer ----
     ids: produkt-id i Nyehandel (bas + äldre paketprodukter med samma
     innehåll). fmt: vape | buds | hasch | mix (kombinerad buds/hasch-sida).
     what/how/strains/store: { q, a }; strains.a kan vara en funktion av
     sidans strains (exempel visas bara när strainen finns). */
  function has(ss, name) { return ss.some(function (s) { return s.toLowerCase() === name.toLowerCase(); }); }
  var F = [
    { key: "ms-vape-2ml", fmt: "vape", maker: "magic-farmers", label: "Magic Sauce 3.0 – 2 ml", ids: [261, 145, 147, 149],
      what: { q: "Vad är Magic Sauce 3.0?", a: "Magic Sauce 3.0 är en semisyntetisk cannabinoidblend framtagen av Magic Farmers. Den här produkten är en färdigfylld 2 ml-vape i serien, med olika doftprofiler att välja mellan." },
      how: { q: "Hur fungerar Magic Sauce-vapen, och kan den laddas?", a: "Magic Sauce 2 ml är en färdigfylld engångsvape med inbyggt batteri. Den behöver inte fyllas på och laddas via USB-C när batteriet behöver laddas. Engångsvape betyder alltså att behållaren inte fylls på – inte att batteriet saknar laddningsmöjlighet." },
      strains: { q: "Vad skiljer de olika Magic Sauce-strainsen åt?", a: function (ss) {
        var ex = [];
        if (has(ss, "High Pepito")) ex.push("High Pepito doftar kanelbulledeg");
        if (has(ss, "Bruce Banner OG")) ex.push("Bruce Banner OG går åt kiwi gelato");
        return "Framför allt varierar doftprofilen och karaktären mellan strainsen." + (ex.length ? " " + ex.join(" och ") + "." : "") + " Namnen hjälper dig att skilja varianterna åt; de är inte i sig ett besked om att olika strains har olika cannabinoidhalt eller effekt.";
      } },
      store: { q: "Hur ska Magic Sauce-vapen förvaras?", a: STORE.msVape } },
    { key: "ms-vape-5ml", fmt: "vape", maker: "magic-farmers", label: "Magic Sauce 3.0 – 5 ml", ids: [260, 166, 169],
      what: { q: "Vad är Magic Sauce 3.0?", a: "Magic Sauce 3.0 är en semisyntetisk cannabinoidblend framtagen av Magic Farmers. Den här produkten är en färdigfylld 5 ml-vape i serien, med olika doftprofiler att välja mellan." },
      how: { q: "Hur fungerar Magic Sauce 5 ml?", a: "Magic Sauce 5 ml är en färdigfylld engångsvape. Den levereras klar att använda och behållaren fylls inte på." },
      store: { q: "Hur ska Magic Sauce-vapen förvaras?", a: STORE.msVape } },
    { key: "ms-cart-1ml", fmt: "vape", maker: "magic-farmers", label: "Magic Sauce 3.0 – 1 ml", ids: [262, 151, 153, 156],
      what: { q: "Vad är Magic Sauce 3.0?", a: "Magic Sauce 3.0 är en semisyntetisk cannabinoidblend framtagen av Magic Farmers. Den här produkten är en färdigfylld 1 ml-cart i serien, med olika doftprofiler att välja mellan." },
      how: { q: "Hur fungerar Magic Sauce-carten, och kan den laddas?", a: "Carten har inget eget batteri. Den har 510-gänga och skruvas på ett separat 510-batteri, som du laddar. Kontrollera att batteriet passar cartens mått innan du köper; 510-gängan ensam räcker inte för att bekräfta passformen." },
      store: { q: "Hur ska Magic Sauce-carten förvaras?", a: STORE.cartCool } },
    { key: "d10-vape-2ml", fmt: "vape", maker: "magic-farmers", label: "D10 – 2 ml", ids: [254, 243, 245],
      /* Ingen "Vad är D10?": Magic Farmers kallar D10 Delta-10 (isomer av
         delta-9) medan produkttexten säger motsatsen -- se FAQ-SLUTLIG. */
      how: { q: "Hur fungerar D10-vapen?", a: "D10 2 ml är en färdigfylld engångsvape. Den levereras klar att använda och behållaren fylls inte på." },
      store: { q: "Hur ska D10-vapen förvaras?", a: STORE.vapeCool } },
    { key: "hero-core-2ml", fmt: "vape", maker: "hero", label: "Hero's Core – 2 ml", ids: [255, 159, 162, 164],
      what: { q: "Vad är Hero's Core?", a: "Hero's Core är en färdigfylld 2 ml-engångsvape från Hero, med olika doftprofiler att välja mellan. I produktinformationen anges innehållet som Core tillsammans med CBD, CBG, CBN och CBC." },
      how: { q: "Hur fungerar Hero's Core?", a: "Hero's Core är en färdigfylld engångsvape i en enhet med CCELL-teknik. Den levereras klar att använda och behållaren fylls inte på." },
      store: { q: "Hur ska Hero's Core förvaras?", a: STORE.vapeCool } },
    { key: "faraoh-thcba-2ml", fmt: "vape", maker: "faraoh", label: "THCbA-vapen från Faraoh", ids: [236, 140, 142, 143],
      what: { q: "Vad är Faraohs THCbA-vape?", a: "Det är en färdigfylld 2 ml-vape från Faraoh. Enligt produktinformationen består innehållet av 47 % THCbA och 53 % Faraoh Signature Live Resin Blend, i formatet full spectrum live resin." },
      how: { q: "Hur fungerar vapen, och kan den laddas?", a: "Vapen levereras färdigfylld i en CCELL-enhet som enligt produktinformationen är laddningsbar." },
      store: { q: "Hur ska THCbA-vapen förvaras?", a: "Förvara vapen stående i kylskåp, under 5 °C. Enligt produktinformationen är THCbA känsligt för värme. Förvara den oåtkomligt för barn." } },
    { key: "faraoh-thcb-1ml", fmt: "vape", maker: "faraoh", label: "THCB-vapen från Faraoh", ids: [251],
      what: { q: "Vad är Faraohs THCB-vape?", a: "Det är en färdigfylld 1 ml-engångsvape från Faraoh. Enligt produktinformationen innehåller den 35 % THC-B, 25 % THCH-O, 35 % CBG och 5 % terpener." },
      how: { q: "Hur fungerar vapen?", a: "Vapen är en färdigfylld engångsvape i en CCELL Vulkano-enhet. Den levereras klar att använda och behållaren fylls inte på." },
      store: { q: "Hur ska vapen förvaras?", a: STORE.vapeCool } },
    { key: "cookies-dual", fmt: "vape", maker: "cookies", label: "Cookies Dual Chamber", ids: [141, 144, 215],
      what: { q: "Vad är Cookies Dual Chamber?", a: "Cookies Dual Chamber är en vape med två separata kammare om 1 ml, en för varje strain. Enligt produktinformationen består innehållet av CBD och CBN med naturliga terpener." },
      how: { q: "Hur fungerar Dual Chamber, och kan den laddas?", a: "Vapen har två kammare med varsin atomizer och laddas via USB-C. En textdisplay på enheten visar vilken kammare som är aktiv, inställd styrka och hur mycket batteri som återstår." },
      strains: { q: "Vad skiljer de två strainsen åt?", a: function () { return "De två kamrarna har var sin strain med egen doftprofil, så du växlar mellan två dofter i samma enhet. Vilka två strains som ingår står i produktnamnet."; } },
      store: { q: "Hur ska vapen förvaras?", a: STORE.vapeCool } },
    { key: "cookies-cart", fmt: "vape", maker: "cookies", label: "Cookies CBD-cart", ids: [253],
      what: { q: "Vad är Cookies CBD-cart?", a: "Det är en färdigfylld 1 ml-cart från Cookies Europe. Enligt produktinformationen innehåller den 60 % CBD, ungefär 38 % CBN och 5 % terpener." },
      how: { q: "Hur fungerar carten, och kan den laddas?", a: "Carten har inget eget batteri. Den har 510-gänga och skruvas på ett separat 510-batteri, som du laddar. Kontrollera att batteriet passar cartens mått innan du köper; 510-gängan ensam räcker inte för att bekräfta passformen." },
      strains: { q: "Vad skiljer de olika strainsen åt?", a: function (ss) {
        var d = { "Triple Scoop": "vanilj, jordgubb och bubblegum", "Adios Mother F*cker!": "skarp citrus med djup sötma", "Apples and Bananas": "friskt grönt möter moget gult, en fruktig balans", "Tequila Sunrise": "apelsin, agave och citron" };
        var ex = ss.filter(function (s) { return d[s]; }).map(function (s) { return esc(s) + ": " + d[s]; });
        return ex.length < 2 ? "" : "Strainsen skiljer sig i doftprofil. " + ex.join(". ").replace(/^./, function (c) { return c.toUpperCase(); }) + ". Doften säger inget om cannabinoidhalten, som är densamma i alla strains.";
      } },
      store: { q: "Hur ska carten förvaras?", a: STORE.cartCool } },
    { key: "cbdgroup-h4cbd-2ml", fmt: "vape", maker: "cbd-group", label: "H4CBD-vapen från CBD Group", ids: [182],
      what: { q: "Vad är H4CBD?", a: "H4CBD (hexahydrocannabidiol) är en hydrerad form av CBD, alltså en semisyntetisk cannabinoid som framställs ur CBD. Den här produkten är en färdigfylld 2 ml-engångsvape från CBD Group med 97 % H4CBD och 3 % terpener enligt produktinformationen." },
      store: { q: "Hur ska vapen förvaras?", a: STORE.h4cbd } },
    { key: "cbdgroup-thcv-2ml", fmt: "vape", maker: "cbd-group", label: "THCV-vapen från CBD Group", ids: [220],
      what: { q: "Vad är THCV?", a: "THCV (tetrahydrocannabivarin) är en cannabinoid som förekommer naturligt i cannabisväxten. Den här produkten är en färdigfylld 2 ml-engångsvape från CBD Group med 20 % THCV enligt produktinformationen." },
      how: { q: "Hur fungerar vapen?", a: "Vapen är en färdigfylld engångsvape i en CCELL Ridge-enhet. Den levereras klar att använda och behållaren fylls inte på." },
      store: { q: "Hur ska vapen förvaras?", a: STORE.vapeCool } },
    { key: "canapuff-h4cbd-1ml", fmt: "vape", maker: "canapuff", label: "H4CBD-vapen från Canapuff", ids: [189],
      what: { q: "Vad är H4CBD?", a: "H4CBD (hexahydrocannabidiol) är en hydrerad form av CBD, alltså en semisyntetisk cannabinoid som framställs ur CBD. Den här produkten är en färdigfylld 1 ml-engångsvape från Canapuff med 96 % H4CBD och 4 % terpener enligt produktinformationen." },
      store: { q: "Hur ska vapen förvaras?", a: STORE.h4cbd } },
    { key: "canapuff-cbn-1ml", fmt: "vape", maker: "canapuff", label: "CBN-vapen från Canapuff", ids: [195],
      what: { q: "Vad är CBN?", a: "CBN (cannabinol) är en cannabinoid som bildas när THC bryts ned. Den här produkten är en färdigfylld 1 ml-engångsvape från Canapuff med 89 % CBN enligt produktinformationen." },
      store: { q: "Hur ska vapen förvaras?", a: STORE.vapeCool } },
    { key: "canapuff-thcv-1ml", fmt: "vape", maker: "canapuff", label: "THCV-vapen från Canapuff", ids: [199],
      what: { q: "Vad är THCV?", a: "THCV (tetrahydrocannabivarin) är en cannabinoid som förekommer naturligt i cannabisväxten. Den här produkten är en färdigfylld 1 ml-engångsvape från Canapuff med 79 % THCV enligt produktinformationen." },
      store: { q: "Hur ska vapen förvaras?", a: STORE.vapeCool } },
    { key: "canntropy-thcv-1ml", fmt: "vape", maker: "canntropy", label: "THCV-vapen från Canntropy", ids: [202],
      what: { q: "Vad är THCV?", a: "THCV (tetrahydrocannabivarin) är en cannabinoid som förekommer naturligt i cannabisväxten. Den här produkten är en färdigfylld 1 ml-engångsvape från Canntropy med 20 % THCV, 60 % CBG och 20 % CBN enligt produktinformationen." },
      store: { q: "Hur ska vapen förvaras?", a: STORE.dryCool } },
    { key: "canntropy-h4cbd-1ml", fmt: "vape", maker: "canntropy", label: "H4CBD-vapen från Canntropy", ids: [207],
      what: { q: "Vad är H4CBD?", a: "H4CBD (hexahydrocannabidiol) är en hydrerad form av CBD, alltså en semisyntetisk cannabinoid som framställs ur CBD. Den här produkten innehåller 1 ml med 95 % H4CBD och 5 % terpener enligt produktinformationen." },
      store: { q: "Hur ska vapen förvaras?", a: STORE.h4cbd } },
    { key: "euphoria-thcv-2ml", fmt: "vape", maker: "euphoria", label: "THCV-vapen från Euphoria", ids: [233],
      what: { q: "Vad är THCV?", a: "THCV (tetrahydrocannabivarin) är en cannabinoid som förekommer naturligt i cannabisväxten. Den här produkten är en färdigfylld 2 ml-engångsvape från Euphoria med 98 % THCV enligt produktinformationen." },
      how: { q: "Hur fungerar vapen, och kan den laddas?", a: "Vapen är en färdigfylld engångsvape som inte går att ladda. Den levereras klar att använda och behållaren fylls inte på." },
      store: { q: "Hur ska vapen förvaras?", a: STORE.vapeCool } },
    { key: "hazey-cbd-1ml", fmt: "vape", maker: "hazey", label: "CBD-vapen från Hazey", ids: [225],
      what: { q: "Vad är CBD?", a: "CBD (cannabidiol) är en av de vanligaste cannabinoiderna i hampa. Den här produkten är en färdigfylld 1 ml-engångsvape med 46 % CBD, 49 % cannabinoider och 5 % terpener enligt produktinformationen." },
      how: { q: "Hur fungerar vapen?", a: "Vapen är en färdigfylld engångsvape i en CCELL Flex-enhet. Den levereras klar att använda och behållaren fylls inte på." },
      store: { q: "Hur ska vapen förvaras?", a: STORE.vapeCool } },
    { key: "mf-cbd-cbn-2ml", fmt: "vape", maker: "magic-farmers", label: "CBD + CBN-vapen från Magic Farmers", ids: [259],
      what: { q: "Vad innehåller vapen?", a: "Det är en färdigfylld 2 ml-vape från Magic Farmers med 25 % CBD och 35 % CBN enligt produktinformationen. CBD och CBN är två cannabinoider som finns i hampa." },
      how: { q: "Hur fungerar vapen, och kan den laddas?", a: "Vapen levereras färdigfylld, och enligt produktinformationen är den laddningsbar." },
      store: { q: "Hur ska vapen förvaras?", a: STORE.vapeCool } },

    /* ---- Buds, hasch och kombinerade 5 g-sidor ---- */
    { key: "ms-5g", fmt: "mix", maker: "magic-farmers", label: "Magic Sauce 50 % – 5 g", ids: [278, 167, 170, 173],
      what: { q: "Vad är Magic Sauce 50 %?", a: "Magic Sauce är en semisyntetisk cannabinoidblend framtagen av Magic Farmers. Här finns serien som buds och hasch i påsar om 5 gram, märkta Magic Sauce 50 %." },
      material: { q: "Vad består Magic Sauce-budsen och -haschet av?", a: "Budsen är hampans blomknoppar som har infuserats med Magic Sauce-blenden. De är alltså inte obehandlade hampablommor. Haschet är ett pressat format i samma serie. Båda är märkta Magic Sauce 50 %." },
      strains: { q: "Vad skiljer de olika Magic Sauce-strainsen åt?", a: function (ss) {
        var b = [];
        if (has(ss, "Grape Gasoline")) b.push("Grape Gasoline har toner av druva och bränsle");
        if (has(ss, "John Lemon")) b.push("John Lemon har en citronpräglad doftprofil");
        var h = "";
        return "Strainsen skiljer sig framför allt i doftprofil och karaktär." + (b.length ? " Bland budsen beskriver Magic Farmers till exempel att " + b.join(", medan ") + "." : "") + h + " Strainnamnet ensamt säger inte vilken cannabinoidhalt en produkt har.";
      } },
      store: { q: "Hur ska buds och hasch förvaras?", a: STORE.mfFlower } },
    { key: "d10-5g", fmt: "mix", maker: "magic-farmers", label: "D10 – 5 g", ids: [284],
      material: { q: "Vad består D10-budsen och -haschet av?", a: "Enligt produktbeskrivningen är budsen märkta 50 % D10 och haschet 60 % D10. Formatet står vid varje strain." },
      store: { q: "Hur ska buds och hasch förvaras?", a: STORE.mfFlower } },
    { key: "nano11-5g", fmt: "mix", maker: "tatra-hemp", label: "7 % Nano11 – 5 g", ids: [281, 179, 181, 184],
      what: { q: "Vad är Nano-11?", a: "Nano 11 är Tatra Hemps beteckning på hur deras blommor och hasch bearbetas. Här finns serien som buds och hasch i påsar om 5 gram, märkta 7 % Nano11." },
      strains: { q: "Vad skiljer de olika Nano-11-strainsen åt?", a: function (ss) {
        var ex = [];
        if (has(ss, "Critical Berries")) ex.push("Critical Berries har söta bärtoner med jordiga, kryddiga och lätt skogiga inslag");
        if (has(ss, "Zkittlez Mousse")) ex.push("haschet Zkittlez Mousse doftar söt godis, tropisk frukt och citrusskal mot en lätt örtig bakgrund");
        return ex.length ? "Strainsen skiljer sig framför allt i doftprofil och karaktär. Tatra Hemp beskriver till exempel att " + ex.join(", medan ") + ". Strainnamnet säger inget om cannabinoidhalten." : "";
      } },
      store: { q: "Hur ska buds och hasch förvaras?", a: STORE.nano } },
    /* High Life beskrivs bara som hasch (ägaren 2026-12-11). Basen har i
       dag även två buds-strains -- se FAQ-SLUTLIG. */
    { key: "high-life-5g", fmt: "hasch", maker: "hero", label: "High Life – 5 g", ids: [287, 174, 176],
      what: { q: "Vad är High Life?", a: "High Life är hasch från Hero i påsar om 5 gram. High Life är en egen blend och inte samma sak som Heros El Gringo." } },
    { key: "el-gringo", fmt: "hasch", maker: "hero", label: "EL Gringo – Strawberry Shortcake", ids: [148],
      what: { q: "Vad är El Gringo?", a: "El Gringo är en semisyntetisk cannabinoidblend från Hero. Strawberry Shortcake är hasch som har infuserats med El Gringo, i en förpackning om 5 gram." },
      store: { q: "Hur ska haschet förvaras?", a: STORE.gringo } },
    { key: "mf-buds", fmt: "buds", maker: "magic-farmers", label: "", ids: [124, 129, 229, 249],
      what: { q: "Vad är det här för buds?", a: function (p) { return MF_BUDS[p.id] || ""; } },
      store: { q: "Hur ska budsen förvaras?", a: STORE.mfBuds } },
    { key: "mf-hash", fmt: "hasch", maker: "magic-farmers", label: "", ids: [125, 158],
      what: { q: "Vad är det här för hasch?", a: function (p) { return MF_HASH[p.id] || ""; } },
      store: { q: "Hur ska haschet förvaras?", a: STORE.mfHash } },
    { key: "cookies-buds", fmt: "buds", maker: "cookies", label: "", ids: [128, 130, 133, 136, 138, 161, 230, 232],
      what: { q: "Vad är Cookies CBD-buds?", a: "Det är inomhusodlade hampablomknoppar från Cookies, 3,5 gram i en hermetiskt försluten förpackning. Enligt produktinformationen är de märkta 30 % CBD och under 0,2 % THC." },
      store: { q: "Hur ska budsen förvaras?", a: STORE.cookiesBuds } },
    { key: "hazey-roulette", fmt: "buds", maker: "hazey", label: "Russian Roulette", ids: [127],
      what: { q: "Vad är Russian Roulette?", a: "Russian Roulette är inte en enskild strain utan en mix av små CBD-blommor från olika sorter, 10 gram per förpackning. Varje förpackning kan därför innehålla buds med olika färg, struktur och doft. Enligt produktinformationen är de märkta cirka 15 % CBD och under 0,2 % THC." } },
    { key: "cookies-hash", fmt: "hasch", maker: "cookies", label: "London Pound Cake CBD-hasch", ids: [227],
      what: { q: "Vad är London Pound Cake CBD-hasch?", a: "Det är CBD-hasch från Cookies, framställt av industrihampa och märkt 75 % CBD, 100 gram per förpackning. Strukturen är mjuk och följsam men tät, och doften är dessertinspirerad med vanilj och blåbär." },
      store: { q: "Hur ska haschet förvaras?", a: STORE.cookiesHash } }
  ];
  /* Enskilda Magic Farmers-buds och -hasch: produkttextens egna uppgifter. */
  var MF_BUDS = {
    124: "Kusher Kush är hampablomknoppar från Magic Farmers som har infuserats med H4CBD. Enligt produktinformationen är de märkta 30 % H4CBD och 6,5 % CBD, och Magic Farmers beskriver doften som kraftig kush.",
    129: "Malibu Skittelz är hampablomknoppar från Magic Farmers som har infuserats med CBN. Enligt produktinformationen är de märkta 30 % CBN, 12 % CBD och under 0,2 % THC.",
    229: "Great White Shark är hampablomknoppar från Magic Farmers som har infuserats med CBN. Enligt produktinformationen är de märkta 10 % CBN, 12 % CBD och under 0,2 % THC, och strainen har en örtig doft.",
    249: "Snow Ice är hampablomknoppar från Magic Farmers som har infuserats med CBG9. Enligt produktinformationen är de märkta 60 % CBG9 och 6,5 % CBD, och doften är frisk och subtil."
  };
  var MF_HASH = {
    125: "H-Bomb är infuserat harts från Magic Farmers. Enligt produktinformationen är det märkt 20 % H4CBD, 20 % CBN, 12 % CBG, 3 % CBD och under 0,2 % THC.",
    158: "Yellowstone är hasch från Magic Farmers. Enligt produktinformationen är det märkt 40 % CBN, 12 % CBD och under 0,2 % THC."
  };

  /* Laglighet per familj: tom tills kontrollen är gjord (se huvudkommentaren). */
  var LEGAL_OK = {};
  var LEGAL_Q = "Är produkten laglig att köpa i Sverige?";

  var byId = {};
  F.forEach(function (f) { f.ids.forEach(function (id) { byId[id] = f; }); });
  function val(x, arg) { return typeof x === "function" ? x(arg) : x; }

  HZ8.pdpFaq = {
    family: function (id) { return byId[+id] || null; },
    /* p = { id, name, strains: [namn], lab: {...} } -> { h, items: [{ key, q, a }] } */
    build: function (p) {
      var f = byId[+p.id]; if (!f) return null;
      var ss = (p.strains || []).filter(Boolean), out = [];
      function add(key, it, arg) { if (!it) return; var a = val(it.a, arg); if (a) out.push({ key: key, q: it.q, a: a }); }
      add("what", f.what, p);
      add("how", f.how, p);
      add("material", f.material, p);
      if (ss.length > 1) add("strains", f.strains, ss);
      add("maker", MAKER[f.maker], p);
      add("store", f.store, p);
      if (LEGAL_OK[f.key]) add("legal", { q: LEGAL_Q, a: LEGAL_OK[f.key] });
      add("lab", labItem(p.lab));
      add("defect", COMMON.defect());
      add("lost", COMMON.lost());
      return { h: "Vanliga frågor om " + (f.label || p.name || "produkten"), family: f.key, fmt: f.fmt, items: out };
    },
    /* Granskning och den samlade listan (FAQ-SLUTLIG): alla familjer. */
    families: function () { return F.map(function (f) { return { key: f.key, fmt: f.fmt, maker: f.maker, label: f.label, ids: f.ids.slice() }; }); }
  };
})();
