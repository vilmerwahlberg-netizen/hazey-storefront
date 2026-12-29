/* Produkt-FAQ per familj (2026-12-11, omgång 2).

   Grundmallar: vape, cart (1 ml), batteri, startpaket samt buds / hasch /
   kombinerad 5 g-sida. Varje familj fyller mallen med egna fakta (serie,
   ämne, producent, modell). En familj saknar hellre en fråga än får ett
   gissat svar.

   Underlag, i prioritetsordning:
   1. Ägarens uttryckliga beslut 2026-12-11 (AGARBESKED-2026-12-11.json).
   2. HZY/migrering/faq-granskning-2026-12-11/FAQ-SORTIMENT-2026-12-11.*
      (30 produktsidor). Kundtexterna därifrån används ordagrant, med de
      rättelser som står i theme8/review/product-faq-2026-12-11/LUCKOR.md.
   3. Produkttexter i Nyehandel och tillverkarnas egna sidor (för de
      ytterligare familjerna utanför de 30 sidorna).
   Interna noteringar ur underlaget visas aldrig här.

   Används av 85-pdp-pilot.js (standardflödet) och 85d-pdp-chapters.js
   (produkter med författat innehåll i 85c). Familjen väljs på produkt-id.
   Borttagna THCA-B-produkter (THCaB) och gamla inaktiva fasta paket har
   ingen familj och får ingen FAQ härifrån.

   Batterier och startpaket får aldrig frågor om cannabinoider, labb eller
   laglighet.

   Laglighet: svaret ska börja med "Ja," enligt ägaren men visas bara för
   en familj i LEGAL_OK, dvs. när produktidentitet och svenskt rättsläge
   är belagda. LEGAL_OK är tom (se LUCKOR.md). */
(function () {
  "use strict";
  var HZ8 = window.HZ8;
  var TERMS = "/sv/page/kop-och-leveransvillkor";
  var MAIL = '<a href="mailto:hej@hazey.se">hej@hazey.se</a>';
  function terms(t) { return '<a href="' + HZ8.link(TERMS) + '">' + t + "</a>"; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function has(ss, name) { return ss.some(function (s) { return s.toLowerCase() === name.toLowerCase(); }); }

  /* ---- Gemensamma svar (godkända av ägaren) ---- */
  var DEFECT = { q: "Vad gör jag om produkten är felaktig eller inte fungerar?",
    a: "Mejla " + MAIL + " med ordernummer och en beskrivning av felet. Bifoga gärna en bild eller film som visar problemet, så hjälper vi dig vidare. Reklamationer hanteras enligt våra " + terms("köp- och leveransvillkor") + "." };
  var LOST = { q: "Vad gör jag om mitt paket inte kommer fram?",
    a: "Vi ansvarar för att din beställning kommer fram till dig. Följ paketet med länken i mejlet med spårningsnumret. Har det inte kommit inom " + terms("leveranstiden") + ", mejla " + MAIL + " med ditt ordernummer så utreder vi vad som hänt och hjälper dig att lösa det." };

  /* ---- Labbrapporter: efter verkligt dokumentläge på sidan ----
     lab = { kind: "all" | "some" | "product" | "none", n, strain }.
     En familj kan ha ett eget labbsvar (f.lab) när dokumenten på sidan
     inte bevisligen gäller just den produkten (carts har alltid CART.lab). */
  function labItem(lab) {
    var a;
    lab = lab || { kind: "none" };
    if (lab.kind === "all") a = "Ja, du hittar en uppladdad labbrapport för varje strain på produktsidan. Har du frågor om underlaget, mejla " + MAIL + " så hjälper vi dig.";
    else if (lab.kind === "some" && lab.n > 1) a = "Ja, du hittar uppladdade labbrapporter på produktsidan för flera av våra strains. Hittar du inte rapporten för just den strain du söker, mejla " + MAIL + " så hjälper vi dig med underlaget.";
    else if (lab.kind === "some") a = "Ja, på produktsidan finns en uppladdad labbrapport för " + esc(lab.strain || "en av strainsen") + ". Söker du underlag för en annan strain, mejla " + MAIL + " så hjälper vi dig.";
    else if (lab.kind === "product") a = "Produktinformationen länkar till analysdokument. Kontakta " + MAIL + " om du behöver veta vilket underlag som gäller just den variant du tittar på.";
    else a = "Det finns ingen labbrapport uppladdad på den här produktsidan just nu. Mejla " + MAIL + " och ange produkt och variant om du behöver analysunderlag.";
    return { q: "Finns det labbrapporter?", a: a };
  }

  /* ---- Producenter ---- */
  var MAKER = {
    "magic-farmers": { q: "Vilka är Magic Farmers?", a: "Magic Farmers ingår i den schweiziska Green Brothers-gruppen. Gruppen startade 2017 och har sin bakgrund i odling, extraktion och utveckling av cannabinoidprodukter. Hos Hazey hittar du bland annat deras serier Magic Sauce och D10." },
    "tatra-hemp": { q: "Vilka är Tatra Hemp?", a: "Tatra Hemp är ett slovakiskt hampavarumärke som grundades 2021 och tillhör Seedstore s.r.o. i Prešov. De står bakom Nano-serien, där Nano 11 är en av deras produktserier." },
    hero: { q: "Vilka är Hero?", a: "Hero är varumärket bakom bland annat Hero’s Core, High Life och El Gringo i vårt sortiment. Företaget beskriver sin bakgrund som ett initiativ av vänner och erbjuder flera typer av cannabinoidprodukter. Serierna har egna produktprofiler och ska inte förväxlas med varandra." },
    faraoh: { q: "Vilka är Faraoh?", a: "Faraoh är varumärket bakom denna vape. Hazey beskriver det som ett svenskt företag inom cannabinoidprodukter. I vårt sortiment finns deras produkter i olika format; kontrollera alltid att du väljer rätt produkt och innehåll." },
    /* Grundandeår och medgrundare utelämnade: cookies.co gick inte att läsa
       (utgånget certifikat). Berner + San Francisco: Green Brothers. */
    cookies: { q: "Vilka är Cookies?", a: "Cookies grundades av Berner och har sina rötter i San Francisco. Varumärket är känt för sina strainnamn och har också ett europeiskt CBD-sortiment. Den här produkten tillhör vårt Cookies-sortiment med CBD." },
    "cbd-group": { q: "Vilka är CBD Group?", a: "CBD Group är ett tjeckiskt företag inom cannabinoidprodukter och vapehårdvara. De har sin kontaktadress i České Budějovice och presenterar sig som auktoriserad distributör av CCELL. Hos Hazey finns bland annat deras H4CBD- och THCV-vapes." },
    canapuff: { q: "Vilka är Canapuff?", a: "Canapuff är ett tjeckiskt varumärke som grundades i Plzeň och lanserades 2020. I vårt sortiment finns deras H4CBD-, CBN- och THCV-vapes." },
    canntropy: { q: "Vilka är Canntropy?", a: "Canntropy är ett tjeckiskt varumärke som drivs av Brands of Hemp s.r.o. i Příbram. I vårt sortiment finns deras H4CBD- och THCV-vapes." },
    /* Euphorias egen sida stöder Prag, sortiment och familjeorientering,
       inte "CBD-produkter och vapes för den europeiska marknaden". */
    euphoria: { q: "Vilka är Euphoria?", a: "Euphoria är ett tjeckiskt företag med bas i Prag och ett brett sortiment av hampaprodukter. Företaget beskriver sig som familjeorienterat." },
    hazey: { q: "Vem står bakom produkten?", a: "Produkten säljs under vårt eget namn, Hazey.se." }
  };

  /* ---- Ämnesdefinitioner (samma ordalydelse överallt) ---- */
  var H4CBD = "H4CBD är en hydrogenerad form av CBD, alltså CBD som har bearbetats genom att väte tillförts. Det är inte samma ämne som vanlig CBD.";
  var THCV = "THCV står för tetrahydrocannabivarin, en cannabinoid som förekommer i cannabisväxten. Det är ett eget ämne och ska inte förväxlas med THC.";

  /* ---- Förvaring ---- */
  var STORE = {
    msVape: "Förvara vapen stående, mörkt och svalt, skyddad från direkt sol och stark värme. Förvara den oåtkomligt för barn.",
    upright: "Förvara produkten stående, mörkt och svalt, skyddad från direkt sol och stark värme. Förvara den oåtkomligt för barn.",
    sealed: "Förvara produkten väl försluten, mörkt och i rumstemperatur, skyddad från stark värme. Förvara den oåtkomligt för barn.",
    thcba: "Enligt produktens förvaringsanvisning ska vapen stå upprätt i kylskåp under 5 °C. Förvara den oåtkomligt för barn.",
    vapeCool: "Förvara vapen stående, mörkt och svalt. Förvara den oåtkomligt för barn.",
    h4cbd: "Förvara vapen svalt och mörkt, helst stående. Innehållet kan kristallisera eller bli lite klibbigt med tiden. Värm då vapen försiktigt mellan händerna så återfår innehållet sin konsistens. Förvara den oåtkomligt för barn.",
    dryCool: "Förvara vapen stående på ett torrt och svalt ställe. Förvara den oåtkomligt för barn.",
    nano: "Förvara buds och hasch mörkt och i rumstemperatur, i väl försluten originalförpackning. Förvara dem oåtkomligt för barn.",
    cookiesBuds: "Förvara budsen mörkt och i rumstemperatur, gärna i en glasburk. Förvara dem oåtkomligt för barn.",
    cookiesHash: "Förvara haschet mörkt, svalt och torrt, i originalförpackningen eller en lufttät glasburk. Förvara det oåtkomligt för barn."
  };
  function st(a, q) { return { q: q || "Hur ska produkten förvaras?", a: a }; }

  /* ---- Carts, batterier och startpaket ----
     Kompatibilitet: ägarens praktiska test av alla egna 1 ml-cart- och
     batterikombinationer (2026-12-11). Löftet gäller vårt sortiment; inget
     millimetermått anges. */
  var CART = {
    compat: { q: "Vilka batterier passar carten?", a: "Alla våra 1 ml-carts passar samtliga 510-batterier i vårt sortiment. Batteriet väljer du separat, om du inte köper ett startpaket där det ingår." },
    charging: { q: "Ska själva carten laddas?", a: "Nej. Det är batteriet som laddas. Carten innehåller vätskan och ansluts till batteriets 510-fäste. Hur batteriet laddas beror på batterimodellen." },
    included: { q: "Ingår ett batteri?", a: "Nej, på denna produktsida säljs carten separat. Ett batteri ingår bara om det uttryckligen står att du köper ett startpaket." },
    lab: { q: "Vilket analysunderlag finns för carten?", a: "Mejla " + MAIL + " och ange produkt och strain om du behöver analysunderlag för din cart." }
  };
  function battery(model, charging, connection, settings) {
    return {
      compat: { q: "Vilka carts passar " + model + "?", a: "Alla våra 1 ml-carts passar " + model + ". Kombinationerna i vårt sortiment är praktiskt testade. För carts från andra butiker behöver du kontrollera anslutning och passform." },
      charging: { q: "Hur laddar jag " + model + "?", a: charging },
      connection: { q: "Hur ansluts carten?", a: connection },
      settings: { q: "Kan jag ändra inställningen?", a: settings },
      included: { q: "Ingår en cart?", a: "Nej, denna produktsida gäller batteriet. En cart ingår bara om det uttryckligen står att du köper ett startpaket." }
    };
  }
  var ANY_STRAINS = { q: "Vad skiljer de olika doftvarianterna åt?", a: "Framför allt varierar doftprofilen och karaktären mellan varianterna." };
  var SORTS_5G = "Sorterna kan skilja sig i doftprofil, utseende och karaktär. För hasch kan även struktur och konsistens variera. Vilket format du väljer framgår vid varianten.";

  /* ---- Familjer ----
     ids: produkt-id i Nyehandel (bas + aktiva paketprodukter med samma
     innehåll; blandbara pack öppnar basen via ?hz8-pack=).
     fmt: vape | cart | battery | kit | buds | hasch | mix.
     Fälten är { q, a }; a kan vara en funktion av sidans strains (exempel
     visas bara när strainen finns på sidan). */
  var F = [
    /* -- Vapes 2 ml (sortimentsunderlaget) -- */
    { key: "ms-vape-2ml", fmt: "vape", maker: "magic-farmers", label: "Magic Sauce 3.0 – 2 ml", ids: [261, 145, 147, 149],
      what: { q: "Vad är Magic Sauce 3.0?", a: "Magic Sauce 3.0 är en semisyntetisk cannabinoidblend framtagen av Magic Farmers. Den här produkten är en färdigfylld 2 ml-vape i serien, med olika doftprofiler att välja mellan." },
      how: { q: "Hur fungerar Magic Sauce-vapen, och kan den laddas?", a: "Magic Sauce 2 ml är en färdigfylld engångsvape med inbyggt batteri. Den behöver inte fyllas på och laddas via USB-C när batteriet behöver laddas. Engångsvape betyder alltså att behållaren inte fylls på – inte att batteriet saknar laddningsmöjlighet." },
      /* Ägarens exempel (2026-12-11) -- bara på 2 ml, där strainsen finns. */
      strains: { q: "Vad skiljer de olika Magic Sauce-strainsen åt?", a: function (ss) {
        var a = "Framför allt varierar doftprofilen och karaktären mellan strainsen.";
        var hp = has(ss, "High Pepito"), bb = has(ss, "Bruce Banner OG") || has(ss, "Bruce Banner");
        if (hp && bb) a += " High Pepito har en profil av kanelbulledeg, medan Bruce Banner har kiwi gelato som doftprofil.";
        else if (hp) a += " High Pepito har till exempel en profil av kanelbulledeg.";
        else if (bb) a += " Bruce Banner har till exempel kiwi gelato som doftprofil.";
        return a;
      } },
      store: st(STORE.msVape, "Hur ska Magic Sauce-vapen förvaras?") },
    { key: "d10-vape-2ml", fmt: "vape", maker: "magic-farmers", label: "D10 – 2 ml", ids: [254, 243, 245],
      /* Kommersiell beskrivning (ägargodkänd). Molekylidentiteten är en
         separat, obesvarad fråga -- inget påstående om delta-10-THC. */
      what: { q: "Vad är D10?", a: "D10 är Magic Farmers namn på en egenutvecklad cannabinoidformula. Här finns den som en färdigfylld 2 ml-vape i olika doftvarianter. Det är en egen serie, skild från Magic Sauce." },
      how: { q: "Hur fungerar D10?", a: "D10-vapen har en färdigfylld 2 ml-behållare och ett inbyggt batteri. Den behöver inget separat cartbatteri och behållaren fylls inte på." },
      strains: ANY_STRAINS, store: st(STORE.upright) },
    { key: "faraoh-thcba-2ml", fmt: "vape", maker: "faraoh", label: "THCbA 47 % – Faraoh – 2 ml", ids: [236, 140, 142, 143],
      what: { q: "Vad är Faraoh THCbA 2 ml?", a: "Faraoh THCbA 2 ml är en färdigfylld vape som enligt produktinformationen innehåller 47 % THCbA tillsammans med Faraoh Signature Live Resin Blend. THCbA och THCaB är olika benämningar och ska inte blandas ihop." },
      how: { q: "Hur fungerar Faraoh THCbA 2 ml?", a: "Den här modellen har en färdigfylld 2 ml-behållare och en laddningsbar CCELL-enhet. Behållaren fylls inte på. Batteriet kan laddas när det behöver laddas." },
      strains: { q: "Vad skiljer de olika doftvarianterna åt?", a: function (ss) {
        var a = "Doftprofil och karaktär varierar mellan strainsen.";
        var sl = has(ss, "Super Lemon Haze"), cf = has(ss, "Cranberry Frost Cream");
        if (sl && cf) a += " Super Lemon Haze beskrivs med en syrlig citronprofil, medan Cranberry Frost Cream har en syrlig tranbärston med en sval, gräddig karaktär.";
        else if (sl) a += " Super Lemon Haze beskrivs till exempel med en syrlig citronprofil.";
        else if (cf) a += " Cranberry Frost Cream har till exempel en syrlig tranbärston med en sval, gräddig karaktär.";
        return a;
      } },
      /* Kylförvaring under 5 °C godkänd av ägaren 2026-12-11. */
      store: st(STORE.thcba) },
    { key: "hero-core-2ml", fmt: "vape", maker: "hero", label: "Hero’s Core – 2 ml", ids: [255, 159, 162, 164],
      what: { q: "Vad är Hero’s Core 2 ml?", a: "Hero’s Core är en produktmodell från Hero. Vapen innehåller 2 ml och ingår i det sortiment som vi samlar under THCX. Core och THCX används här som produkt- och kollektionsnamn; de är inte i sig en fullständig innehållsdeklaration." },
      how: { q: "Hur fungerar Hero’s Core 2 ml?", a: "Hero’s Core är en komplett vape med färdigfylld behållare, inbyggt batteri och CCELL-teknik. Du behöver inte köpa ett separat cartbatteri. Behållaren fylls inte på." },
      strains: ANY_STRAINS, store: st(STORE.upright),
      lab: function (lab) { return lab && lab.kind !== "none" ? { q: "Vilket analysunderlag finns?", a: "Produktinformationen länkar till analysdokument. Kontakta " + MAIL + " om du behöver veta vilket underlag som gäller just den variant du tittar på." } : null; } },
    { key: "mf-cbd-cbn-2ml", fmt: "vape", maker: "magic-farmers", label: "CBD 25 % + CBN 35 % – 2 ml", ids: [259],
      what: { q: "Vad är Magic Farmers CBD + CBN 2 ml?", a: "CBD står för cannabidiol och CBN för cannabinol. De är två olika cannabinoider. I den här produkten kombineras de i samma innehåll. Magic Farmers-vapen innehåller enligt produktinformationen 25 % CBD och 35 % CBN i en färdigfylld 2 ml-enhet." },
      how: { q: "Hur fungerar Magic Farmers CBD + CBN 2 ml?", a: "Modellen har en färdigfylld 2 ml-behållare och ett inbyggt laddningsbart batteri. Behållaren fylls inte på och du behöver inget separat cartbatteri." },
      strains: ANY_STRAINS, store: st(STORE.upright) },
    { key: "cbdgroup-h4cbd-2ml", fmt: "vape", maker: "cbd-group", label: "H4CBD 97 % – 2 ml", ids: [182],
      what: { q: "Vad är CBD Groups H4CBD-vape?", a: H4CBD + " Den här modellen är en färdigfylld 2 ml-vape från CBD Group, märkt 97 % H4CBD och 3 % terpener." },
      how: { q: "Hur fungerar CBD Groups H4CBD-vape?", a: "Det är en komplett vape med färdigfylld behållare och inbyggt batteri. Inget separat cartbatteri behövs och behållaren fylls inte på." },
      strains: ANY_STRAINS, store: st(STORE.upright) },
    { key: "cbdgroup-thcv-2ml", fmt: "vape", maker: "cbd-group", label: "THCV 20 % – CBD Group – 2 ml", ids: [220],
      what: { q: "Vad är CBD Groups THCV-vape?", a: THCV + " Den här färdigfyllda 2 ml-vapen från CBD Group är enligt produktinformationen märkt 20 % THCV." },
      how: { q: "Hur fungerar CBD Groups THCV-vape?", a: "Modellen är enligt produktinformationen byggd i en CCELL Ridge-enhet med inbyggt batteri och färdigfylld 2 ml-behållare. Behållaren fylls inte på och inget separat cartbatteri behövs." },
      strains: { q: "Vad skiljer de olika doftvarianterna åt?", a: function (ss) {
        return has(ss, "Golden Pineapple") && has(ss, "Sockervadd") ? "Skillnaden ligger främst i doftprofilen: Golden Pineapple är produktens terpenvariant och Sockervadd är dess godisinspirerade doftvariant." : ANY_STRAINS.a;
      } },
      store: st(STORE.upright) },
    { key: "euphoria-thcv-2ml", fmt: "vape", maker: "euphoria", label: "THCV – Euphoria – 2 ml", ids: [233],
      what: { q: "Vad är Euphorias THCV-vape?", a: THCV + " Här finns en färdigfylld 2 ml-vape från Euphoria." },
      how: { q: "Hur fungerar Euphorias THCV-vape?", a: "Den här 2 ml-modellen är enligt produktinformationen inte laddningsbar. Behållaren är färdigfylld och fylls inte på. Du behöver inte köpa ett separat batteri." },
      strains: ANY_STRAINS, store: st(STORE.upright) },
    { key: "cookies-dual", fmt: "vape", maker: "cookies", label: "Cookies Dual Chamber", ids: [141, 144, 215],
      what: { q: "Vad är Cookies Dual Chamber?", a: "CBD står för cannabidiol och CBN för cannabinol. De är två olika cannabinoider. I den här produkten kombineras de i samma innehåll. Cookies Dual Chamber har två separata kammare om 1 ml vardera, totalt 2 ml, med en doftvariant i varje kammare." },
      how: { q: "Hur fungerar Cookies Dual Chamber?", a: "Enheten har inbyggt batteri och laddas via USB-C. De två färdigfyllda kamrarna har varsin förångardel, och displayen visar aktiv kammare, inställning och batterinivå. Behållarna fylls inte på." },
      chambers: { q: "Vad betyder 1+1 ml?", a: "Det betyder två separata kammare med 1 ml i varje, alltså totalt 2 ml. Det är två doftprofiler i samma enhet, inte två lösa cartridges." },
      /* Produkten har ingen strainväljare: frågan gäller paret i namnet. */
      pair: { q: "Vad skiljer de olika doftvarianterna åt?", a: "De två kamrarna innehåller olika namngivna doftprofiler. De hålls åtskilda i enheten, så att det framgår vilken variant som är aktiv. Produktnamnet visar vilket par som ingår." },
      store: st(STORE.upright) },

    /* -- Vapes utanför de 30 sidorna (kandidaten d5bfac3, rättad) -- */
    { key: "ms-vape-5ml", fmt: "vape", maker: "magic-farmers", label: "Magic Sauce 3.0 – 5 ml", ids: [260, 166, 169],
      what: { q: "Vad är Magic Sauce 3.0?", a: "Magic Sauce 3.0 är en semisyntetisk cannabinoidblend framtagen av Magic Farmers. Den här produkten är en färdigfylld 5 ml-vape i serien, med olika doftprofiler att välja mellan." },
      how: { q: "Hur fungerar Magic Sauce 5 ml?", a: "Magic Sauce 5 ml är en färdigfylld engångsvape. Den levereras klar att använda och behållaren fylls inte på." },
      strains: ANY_STRAINS, store: st(STORE.msVape, "Hur ska Magic Sauce-vapen förvaras?") },
    { key: "faraoh-thcb-1ml", fmt: "vape", maker: "faraoh", label: "THCB-vapen från Faraoh", ids: [251],
      what: { q: "Vad är Faraohs THCB-vape?", a: "Det är en färdigfylld 1 ml-engångsvape från Faraoh. Enligt produktinformationen innehåller den 35 % THC-B, 25 % THCH-O, 35 % CBG och 5 % terpener." },
      how: { q: "Hur fungerar vapen?", a: "Vapen är en färdigfylld engångsvape i en CCELL Vulkano-enhet. Den levereras klar att använda och behållaren fylls inte på." },
      strains: ANY_STRAINS, store: st(STORE.vapeCool) },
    { key: "canapuff-h4cbd-1ml", fmt: "vape", maker: "canapuff", label: "H4CBD-vapen från Canapuff", ids: [189],
      what: { q: "Vad är Canapuffs H4CBD-vape?", a: H4CBD + " Den här produkten är en färdigfylld 1 ml-engångsvape från Canapuff, märkt 96 % H4CBD och 4 % terpener." },
      strains: ANY_STRAINS, store: st(STORE.h4cbd) },
    { key: "canapuff-cbn-1ml", fmt: "vape", maker: "canapuff", label: "CBN-vapen från Canapuff", ids: [195],
      what: { q: "Vad är Canapuffs CBN-vape?", a: "CBN står för cannabinol. Den här produkten är en färdigfylld 1 ml-engångsvape från Canapuff, enligt produktinformationen märkt 89 % CBN." },
      strains: ANY_STRAINS, store: st(STORE.vapeCool) },
    { key: "canapuff-thcv-1ml", fmt: "vape", maker: "canapuff", label: "THCV-vapen från Canapuff", ids: [199],
      what: { q: "Vad är Canapuffs THCV-vape?", a: THCV + " Den här produkten är en färdigfylld 1 ml-engångsvape från Canapuff, enligt produktinformationen märkt 79 % THCV." },
      strains: ANY_STRAINS, store: st(STORE.vapeCool) },
    { key: "canntropy-thcv-1ml", fmt: "vape", maker: "canntropy", label: "THCV-vapen från Canntropy", ids: [202],
      what: { q: "Vad är Canntropys THCV-vape?", a: THCV + " Den här produkten är en färdigfylld 1 ml-engångsvape från Canntropy, enligt produktinformationen märkt 20 % THCV, 60 % CBG och 20 % CBN." },
      strains: ANY_STRAINS, store: st(STORE.dryCool) },
    { key: "canntropy-h4cbd-1ml", fmt: "vape", maker: "canntropy", label: "H4CBD-vapen från Canntropy", ids: [207],
      what: { q: "Vad är Canntropys H4CBD-vape?", a: H4CBD + " Den här produkten innehåller 1 ml, enligt produktinformationen märkt 95 % H4CBD och 5 % terpener." },
      strains: ANY_STRAINS, store: st(STORE.h4cbd) },
    { key: "hazey-cbd-1ml", fmt: "vape", maker: "hazey", label: "CBD-vapen från Hazey", ids: [225],
      what: { q: "Vad är CBD?", a: "CBD står för cannabidiol, en av de vanligaste cannabinoiderna i hampa. Den här produkten är en färdigfylld 1 ml-engångsvape, enligt produktinformationen märkt 46 % CBD, 49 % cannabinoider och 5 % terpener." },
      how: { q: "Hur fungerar vapen?", a: "Vapen är en färdigfylld engångsvape i en CCELL Flex-enhet. Den levereras klar att använda och behållaren fylls inte på." },
      strains: ANY_STRAINS, store: st(STORE.vapeCool) },

    /* -- Carts 1 ml -- */
    { key: "ms-cart-1ml", fmt: "cart", maker: "magic-farmers", label: "Magic Sauce 3.0 – 1 ml", ids: [262, 151, 153, 156],
      what: { q: "Vad är Magic Sauce 3.0 1 ml?", a: "Magic Sauce 3.0-carten är en färdigfylld 1 ml-patron från Magic Farmers med 510-gänga. Den är en del av Magic Sauce-serien och ansluts till ett separat batteri." },
      store: st(STORE.upright, "Hur ska carten förvaras?") },
    { key: "cookies-cart", fmt: "cart", maker: "cookies", label: "Cookies CBD-cart – 1 ml", ids: [253],
      /* Godkänd kort förklaring utan innehållsraden (60 + 38 + 5 % > 100 %). */
      what: { q: "Vad är Cookies CBD 1 ml?", a: "Cookies CBD-carten är en färdigfylld 1 ml-patron med 510-gänga. Den innehåller CBD och finns i olika doftvarianter. CBD står för cannabidiol." },
      strains: { q: "Vad skiljer Cookies doftvarianter åt?", a: function (ss) {
        if (has(ss, "Triple Scoop") && has(ss, "Tequila Sunrise")) return "Triple Scoop beskrivs med vanilj, jordgubb och bubblegum, medan Tequila Sunrise har en citruspräglad profil med apelsin, agave och citron.";
        return ANY_STRAINS.a;
      } },
      store: st(STORE.upright, "Hur ska carten förvaras?") },

    /* -- Batterier: egen modellfakta, inga cannabinoid- eller labbfrågor -- */
    { key: "bat-m4", fmt: "battery", label: "CCELL M4", ids: [171],
      bat: battery("CCELL M4", "CCELL M4 laddas via USB-C.", "Carten skruvas direkt i batteriets 510-gänga. M4 aktiveras via inandning och har ingen separat startknapp.", "M4 har fast utspänning och saknar valbara värmelägen.") },
    { key: "bat-m3-plus", fmt: "battery", label: "CCELL M3 Plus", ids: [178],
      bat: battery("CCELL M3 Plus", "CCELL M3 Plus laddas via USB-C.", "Carten skruvas direkt i 510-gängan. Batteriet aktiveras via inandning.", "M3 Plus har två lägen, 2,8 V och 3,3 V, som väljs med ett skjutreglage.") },
    { key: "bat-palm-pro", fmt: "battery", label: "CCELL Palm Pro", ids: [212],
      bat: battery("CCELL Palm Pro", "CCELL Palm Pro laddas via USB-C.", "En magnetadapter skruvas på cartens 510-gänga. Carten placeras sedan i batteriets magnetfäste. Batteriet aktiveras via inandning.", "Palm Pro har tre spänningslägen och justerbart luftflöde.") },
    /* M3b Pro: egen modell, inte M3 Plus (ägaren 2026-12-11). Modellfakta ur
       sortimentsunderlagets M3b Pro-källa -- se LUCKOR.md om källkontrollen. */
    { key: "bat-m3b-pro", fmt: "battery", label: "CCELL M3b Pro", ids: [237],
      bat: battery("CCELL M3b Pro", "CCELL M3b Pro laddas via en 510-gängad USB-laddadapter. Ta bort carten innan laddadaptern skruvas på batteriets 510-gänga.", "Carten skruvas direkt i 510-gängan. M3b Pro har inandningsaktivering och ett på-/av-lås.", "M3b Pro har tre spänningslägen: 2,8 V, 3,2 V och 3,6 V.") },
    { key: "bat-fino", fmt: "battery", label: "CCELL Fino", ids: [244],
      bat: battery("CCELL Fino", "CCELL Fino laddas via USB-C via Power Dock.", "En magnetadapter ansluter carten till det lilla batteriet. Minibatteriet kan användas både i och utanför Power Dock.", "Fino har åtta spänningslägen. Justeringen görs när minibatteriet är anslutet till dockan.") },
    { key: "bat-sandwave", fmt: "battery", label: "CCELL Sandwave", ids: [247],
      bat: battery("CCELL Sandwave", "CCELL Sandwave laddas via USB-C.", "En magnetadapter skruvas på carten, som sedan placeras i batteriet. Sandwave aktiveras via inandning.", "Sandwave har tre spänningslägen, 2,8 V, 3,2 V och 3,6 V, som väljs med ett skjutreglage.") },
    { key: "bat-stylo", fmt: "battery", label: "CCELL Stylo", ids: [250],
      bat: battery("CCELL Stylo", "CCELL Stylo laddas via USB-C.", "Carten ansluts via 510-fästet i enheten. Stylo aktiveras via inandning och har en digital display.", "Stylo har tre spänningslägen: 2,4 V, 2,8 V och 3,2 V. Inställningen väljs med reglaget på undersidan och visas på displayen.") },

    /* -- Startpaket: batteri ingår, så inget "batteri ingår inte"-svar.
       Startpaketet med THCA-B (246) är borttaget och har ingen familj. -- */
    { key: "kit-ms-m3b", fmt: "kit", maker: "magic-farmers", label: "Startpaket – M3b Pro + Magic Sauce 3.0", ids: [205],
      included: { q: "Vad ingår i startpaketet?", a: "Paketet innehåller ett CCELL M3b Pro-batteri och två Magic Sauce 3.0-carts om 1 ml vardera. Du väljer batterifärg och doftvariant för båda carts på produktsidan." },
      compat: { q: "Passar batteriet även våra andra carts?", a: "Ja, alla våra 1 ml-carts passar batteriet i startpaketet. Kombinationerna i vårt sortiment är praktiskt testade." },
      charging: { q: "Hur laddas batteriet?", a: "M3b Pro laddas med en 510-gängad USB-laddadapter. Carten tas bort innan laddadaptern ansluts." } },

    /* -- 5 g: buds, hasch och kombinerade sidor -- */
    { key: "ms-5g", fmt: "mix", maker: "magic-farmers", label: "Magic Sauce 50 % – 5 g", ids: [278, 167, 170, 173],
      what: { q: "Vad är Magic Sauce 50 %?", a: "Magic Sauce 50 % är Magic Farmers serie av infuserade hampabuds och hasch i 5 g-påsar. Buds består av blomknoppar med tillsatt Magic Sauce-formula; hasch är ett hartsbaserat format i samma serie." },
      /* Tillverkarens doftord för buds i just detta format (magic-farmers.com). */
      strains: { q: "Vad skiljer de olika sorterna åt?", a: function (ss) {
        var b = [];
        if (has(ss, "Grape Gasoline")) b.push("Grape Gasoline har toner av druva och bränsle");
        if (has(ss, "John Lemon")) b.push("John Lemon har en citronpräglad doftprofil");
        return SORTS_5G + (b.length ? " Bland budsen beskriver Magic Farmers till exempel att " + b.join(", medan ") + "." : "");
      } },
      store: st(STORE.sealed) },
    { key: "d10-5g", fmt: "mix", maker: "magic-farmers", label: "D10 – 5 g", ids: [284],
      what: { q: "Vad är D10 5 g?", a: "D10 är Magic Farmers namn på sin cannabinoidformula. I 5 g-serien finns infuserade hampabuds märkta 50 % D10 och hasch märkt 60 % D10. D10 är en egen serie och inte bara ett annat namn på Magic Sauce." },
      strains: { q: "Vad skiljer de olika sorterna åt?", a: SORTS_5G }, store: st(STORE.sealed) },
    { key: "nano11-5g", fmt: "mix", maker: "tatra-hemp", label: "7 % Nano11 – 5 g", ids: [281, 179, 181, 184],
      /* Tatra Hemps egen förklaring (tatrahemp.sk); underlagets "tillsatt
         Nano-formula" är inte belagd för haschet. */
      what: { q: "Vad är Nano-11?", a: "Nano 11 är Tatra Hemps beteckning på hur deras blommor och hasch bearbetas. Här finns serien som buds och hasch i påsar om 5 gram, märkta 7 % Nano11." },
      strains: { q: "Vad skiljer de olika sorterna åt?", a: function (ss) {
        var ex = [];
        if (has(ss, "Critical Berries")) ex.push("Critical Berries har söta bärtoner med jordiga, kryddiga och lätt skogiga inslag");
        if (has(ss, "Zkittlez Mousse")) ex.push("haschet Zkittlez Mousse doftar söt godis, tropisk frukt och citrusskal mot en lätt örtig bakgrund");
        return SORTS_5G + (ex.length ? " Tatra Hemp beskriver till exempel att " + ex.join(", medan ") + "." : "");
      } },
      store: st(STORE.nano) },
    /* High Life beskrivs bara som hasch (ägaren 2026-12-11), även om basen i
       katalogen fortfarande har buds-varianter -- se LUCKOR.md. */
    { key: "high-life-5g", fmt: "hasch", maker: "hero", label: "High Life – 5 g", ids: [287, 174, 176],
      what: { q: "Vad är High Life?", a: "High Life är en cannabinoidblend från Hero. Det aktuella erbjudandet är hasch i 5 g-påsar. High Life och El Gringo är skilda blends och ska inte beskrivas som samma innehåll." },
      strains: { q: "Vad skiljer de olika sorterna åt?", a: SORTS_5G }, store: st(STORE.sealed),
      lab: function (lab) { return lab && lab.kind !== "none" ? { q: "Finns det labbrapporter?", a: "På produktsidan finns analysdokument för vissa varianter. Mejla " + MAIL + " om du behöver veta vilket underlag som gäller just den produkt du tittar på." } : null; } },
    { key: "el-gringo", fmt: "hasch", maker: "hero", label: "EL Gringo – Strawberry Shortcake – 5 g", ids: [148],
      what: { q: "Vad är El Gringo Strawberry Shortcake?", a: "El Gringo Strawberry Shortcake är ett haschformat i 5 g från Hero, infuserat med El Gringo-blenden. Det är en annan blend än High Life." },
      store: st(STORE.sealed) },
    { key: "mf-buds", fmt: "buds", maker: "magic-farmers", label: "", ids: [124, 129, 229, 249],
      what: { qf: function (p) { return MF_ONE[p.id] && MF_ONE[p.id].q; }, a: function (p) { return MF_ONE[p.id] && MF_ONE[p.id].a; } },
      store: st(STORE.sealed) },
    { key: "mf-hash", fmt: "hasch", maker: "magic-farmers", label: "", ids: [125, 158],
      what: { qf: function (p) { return MF_ONE[p.id] && MF_ONE[p.id].q; }, a: function (p) { return MF_ONE[p.id] && MF_ONE[p.id].a; } },
      store: st(STORE.sealed) },
    { key: "cookies-buds", fmt: "buds", maker: "cookies", label: "", ids: [128, 130, 133, 136, 138, 161, 230, 232],
      what: { q: "Vad är Cookies CBD-buds?", a: "Det är inomhusodlade hampablomknoppar från Cookies, 3,5 gram i en hermetiskt försluten förpackning. Enligt produktinformationen är de märkta 30 % CBD och under 0,2 % THC." },
      store: st(STORE.cookiesBuds, "Hur ska budsen förvaras?") },
    { key: "hazey-roulette", fmt: "buds", maker: "hazey", label: "Russian Roulette", ids: [127],
      what: { q: "Vad är Russian Roulette?", a: "Russian Roulette är inte en enskild strain utan en mix av små CBD-blommor från olika sorter, 10 gram per förpackning. Varje förpackning kan därför innehålla buds med olika färg, struktur och doft. Enligt produktinformationen är de märkta cirka 15 % CBD och under 0,2 % THC." } },
    { key: "cookies-hash", fmt: "hasch", maker: "cookies", label: "London Pound Cake CBD-hasch", ids: [227],
      what: { q: "Vad är London Pound Cake CBD-hasch?", a: "Det är CBD-hasch från Cookies, framställt av industrihampa och märkt 75 % CBD, 100 gram per förpackning. Strukturen är mjuk och följsam men tät, och doften är dessertinspirerad med vanilj och blåbär." },
      store: st(STORE.cookiesHash, "Hur ska haschet förvaras?") }
  ];
  /* Enskilda Magic Farmers-buds och -hasch. 124/125/129/158 ur
     sortimentsunderlaget; 229/249 ur produkttexten. */
  var MF_ONE = {
    124: { q: "Vad är H4CBD Kusher Kush?", a: "Kusher Kush från Magic Farmers är infuserade hampablomknoppar i en 5 g-påse, enligt produktinformationen märkta 30 % H4CBD. " + H4CBD },
    129: { q: "Vad är CBN+ Malibu Skittelz?", a: "Malibu Skittelz CBN+ från Magic Farmers är infuserade hampablomknoppar i 5 g-påse, enligt produktinformationen märkta 30 % CBN. CBN står för cannabinol." },
    229: { q: "Vad är Great White Shark?", a: "Great White Shark är hampablomknoppar från Magic Farmers som har infuserats med CBN. Enligt produktinformationen är de märkta 10 % CBN, 12 % CBD och under 0,2 % THC, och strainen har en örtig doft." },
    249: { q: "Vad är Snow Ice?", a: "Snow Ice är hampablomknoppar från Magic Farmers som har infuserats med CBG9. Enligt produktinformationen är de märkta 60 % CBG9 och 6,5 % CBD, och doften är frisk och subtil." },
    125: { q: "Vad är H-Bomb?", a: "H-Bomb från Magic Farmers är ett infuserat hartsbaserat format i 5 g. Produktinformationen anger en blandning av H4CBD, CBN, CBG och CBD." },
    158: { q: "Vad är CBN+ Yellowstone?", a: "Yellowstone CBN+ är ett haschformat från Magic Farmers i 5 g-påse, enligt produktinformationen märkt 40 % CBN. CBN står för cannabinol." }
  };

  /* Laglighet per familj: tom tills kontrollen är gjord (se LUCKOR.md).
     Batterier och startpaket får aldrig frågan. */
  var LEGAL_OK = {};
  var LEGAL_Q = "Är produkten laglig att köpa i Sverige?";
  var CANNABINOID = { vape: 1, cart: 1, buds: 1, hasch: 1, mix: 1 };

  var byId = {};
  F.forEach(function (f) { f.ids.forEach(function (id) { byId[id] = f; }); });
  function val(x, arg) { return typeof x === "function" ? x(arg) : x; }

  HZ8.pdpFaq = {
    family: function (id) { return byId[+id] || null; },
    common: [DEFECT, LOST],
    /* p = { id, name, strains: [namn], lab: {...} } -> { h, family, fmt, items: [{ key, q, a }] } */
    build: function (p) {
      var f = byId[+p.id]; if (!f) return null;
      var ss = (p.strains || []).filter(Boolean), out = [], multi = ss.length > 1;
      function add(key, it, arg) {
        if (!it) return;
        var a = val(it.a, arg), q = it.qf ? it.qf(arg) : it.q;
        if (a && q) out.push({ key: key, q: q, a: a });
      }
      if (f.fmt === "battery") {
        ["compat", "charging", "connection", "settings", "included"].forEach(function (k) { add(k, f.bat[k]); });
      } else if (f.fmt === "kit") {
        add("included", f.included); add("maker", MAKER[f.maker]); add("compat", f.compat); add("charging", f.charging);
      } else if (f.fmt === "cart") {
        add("what", f.what, p); add("compat", CART.compat);
        if (multi) add("strains", f.strains, ss);
        add("charging", CART.charging); add("included", CART.included);
        add("maker", MAKER[f.maker]); add("store", f.store);
      } else {
        add("what", f.what, p); add("how", f.how, p); add("chambers", f.chambers);
        add("strains", f.pair);
        if (multi) add("strains", f.strains, ss);
        add("maker", MAKER[f.maker]); add("store", f.store);
      }
      if (CANNABINOID[f.fmt]) {
        if (LEGAL_OK[f.key]) add("legal", { q: LEGAL_Q, a: LEGAL_OK[f.key] });
        add("lab", f.fmt === "cart" ? CART.lab : (f.lab && f.lab(p.lab)) || labItem(p.lab));
      }
      add("defect", DEFECT);
      add("lost", LOST);
      return { h: "Vanliga frågor om " + (f.label || p.name || "produkten"), family: f.key, fmt: f.fmt, items: out };
    },
    /* Granskning och den samlade listan (FAQ-SLUTLIG): alla familjer. */
    families: function () { return F.map(function (f) { return { key: f.key, fmt: f.fmt, maker: f.maker || "", label: f.label, ids: f.ids.slice() }; }); }
  };
})();
