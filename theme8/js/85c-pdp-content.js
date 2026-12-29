/* Författat produktinnehåll per produkt-id (MS 2 ml-piloten, 2026-11-16).
   Alla produktsidor använder kapitlen i 85d-pdp-chapters.js. Produkter som
   står här får egen text; övriga får en post som räknas fram ur
   produktdatan (defaultRecord i 85-pdp-pilot.js). Ingen text här kopieras
   mellan produkter -- en ny produkt får en egen post med egen, granskad
   copy. Siffror, strains, lager, priser och omdömen skrivs ALDRIG här: de
   läses live (token i {klamrar} fylls av 85d ur Nyehandels data).

   Källa och granskningsunderlag:
   HZY/design/top30-paritet-2026-11-16/nasta-batch/MS-2ML-SEO-FIRST-DESIGN.md
   och theme8/review/ms2ml-pdp-pilot-2026-11/TEXT-DIFF.md (radvis före/efter).

   Tokens: {name} produktnamn (H1), {brand} varumärke, {size} volym ur
   namnet, {type} produkttyp, {count} antal strains, {some} tre strains,
   {all} alla strains, {instock} strains i lager, {unit} styckpris,
   {packs} paketraderna, {compare} länk till jämförd produkt,
   {analysis} analysläget (dokumentlänk eller "på begäran").

   Fält:
   - trust: "terms" = köpytans fraktgräns ersätts med länk till villkoren.
   - specs: whitelista över produkttextens egna specifikationsrader som
     lyfts till Specifikationer (övriga rader står kvar i produkttexten).
   - analysis: ytan listar produkttextens egna PDF-länkar (läses live).
     Ett gemensamt intyg läggs in först när det är identifierat.
   - chapter.sections: vilka delar av produkttexten som visas öppet
     (matchas mot textens egna rubriker); resten ligger i Full
     produktinformation, i originalordning.
   - factcheck: befintliga formuleringar som markeras i granskningsläget.
   - FAQ: frågorna och svaren kommer ur mallarna i 85f-pdp-faq.js
     (per familj, 2026-12-11) -- inte härifrån.
   - more.sources: vapekategorier i prioritetsordning för karusellen;
     preferBrand = samma tillverkare först inom varje källa. */
(function () {
  "use strict";
  var HZ8 = window.HZ8;
  HZ8.pdpContent = {
    261: {
      trust: "terms",
      summary: {
        h: "Vad är Magic Sauce 3.0?",
        text: "Magic Sauce 3.0 – 2 ml är en {type} från {brand}. Den finns i {count} strains, bland annat {some}. Du väljer strain och paket i köpdelen ovan."
      },
      cues: ["type", "size", "brand", "strains"],
      strains: {
        h: "Strains och analys",
        lead: "Alla strains i Magic Sauce 3.0 – 2 ml. Välj en för att gå till köpdelen."
      },
      /* Inget gemensamt intyg är identifierat (2026-11-16). Ytan listar
         exakt de PDF:er som står i produktbeskrivningen, med sina egna
         länktexter. Endast en match i det granskade filregistret ger
         en direktlänk vid en enskild variant. */
      analysis: {
        h: "Labbrapporter",
        text: "Det här är de {docs} PDF-dokument som finns i produktbeskrivningen i dag. De är namngivna efter strain."
      },
      chapter: {
        h: "Om Magic Sauce 3.0 och Magic Farmers",
        specsH: "Specifikationer",
        fullH: "Full produktinformation",
        fullNote: "Produktinformation, labbrapporter, laglighet och ansvar, källa",
        /* Illustrativ stämningsbild (Vilmer 2026-11-16), ursprung och
           bearbetning: assets/knowledge-hub/README.md. Visar ingen produkt. */
        image: { desktop: "knowledge-hub/kustljus-1100.webp", mobile: "knowledge-hub/kustljus-band-932.webp", w: 1100, h: 619 },
        /* Grupper ur produkttexten (matchas mot deras EGNA rubriker). */
        sections: [
          { col: "a", match: [/vape från magic farmers/i, /^vad är magic sauce/i] },
          { col: "b", match: [/^om magic farmers/i] }
        ]
      },
      /* Befintliga formuleringar som ska faktagranskas (markeras bara i
         granskningsläget ?hz8-factcheck=1). */
      factcheck: [
        { re: /semisyntetisk[a]? cannabinoidblend/i, why: "sammansättning/terminologi ej beslutad" },
        { re: /Baserad på EU-certifierad industrihampa/i, why: "ursprung" },
        { re: /EU-certifierad industrihampa/i, why: "ursprung" },
        { re: /utvecklad genom avancerade laboratorieprocesser/i, why: "process" },
        { re: /noggrant utvalda naturliga och syntetiska cannabinoider/i, why: "sammansättning" },
        { re: /naturliga och syntetiska cannabinoider/i, why: "sammansättning" },
        { re: /Varje sats testas i oberoende laboratorier för renhet, kvalitet och spårbarhet\./i, why: "testning per sats" },
        { re: /utan behov av påfyllning eller uppladdning/i, why: "laddning ej bekräftad" },
        { re: /noggrant kontrollerad för konsekvent kvalitet i varje sats/i, why: "testning per sats" },
        { re: /uppdaterad formula och förbättrad stabilitet/i, why: "jämförande påstående" },
        { re: /europeiskt varumärke specialiserat på högkvalitativa cannabinoidprodukter inom lagliga ramar/i, why: "ursprung/laglighet" },
        { re: /forskning, laboratorietestning och produktutveckling/i, why: "forskning/testning" },
        { re: /i framkant av den europeiska legala cannabinoidmarknaden/i, why: "laglighet/jämförande" },
        { re: /Avsedd för industriella, tekniska samt prydnads- och samlarändamål\. Ej för konsumtion\./i, why: "juridisk formulering" },
        { re: /följer gällande svensk lag vid försäljningstillfället/i, why: "laglighet" },
        { re: /innehåller mindre än 0,3\s?% THC/i, why: "THC-halt" },
        { re: /efterlever noggrant svenska lagar för att erbjuda en laglig och ansvarsfull cannabinoidupplevelse/i, why: "laglighet" },
        { re: /99% Magic Sauce 3\.0/i, why: "99 %" },
        { re: /Semisyntetisk cannabinoidblend/i, why: "sammansättning" },
        { re: /Svalt, mörkt och helst stående/i, why: "förvaring" },
        { re: /Tillverkad av industrihampa enligt EU-regelverk \(<0,3 % THC\)\./i, why: "THC-halt/ursprung" },
        { re: /Uppfyller gällande svensk lag vid försäljningstillfället\./i, why: "laglighet" }
      ],
      specs: ["Produkttyp", "Innehållsmängd"],
      compare: { href: "/sv/products/magic-sauce-vape-5ml", label: "Magic Sauce 3.0 – 5 ml" },
      more: {
        h: "Upptäck fler vapes",
        sources: ["/sv/categories/ms-vapes", "/sv/categories/alla-vapes"],
        preferBrand: true,
        /* THCaB/THCA-B marknadsförs inte just nu (TASK 23b) -- visas inte i
           just den här karusellen. Katalogen ändras inte. */
        exclude: /\bTHCA-?B\b|\bTHCaB\b/i,
        all: { href: "/sv/categories/alla-vapes", label: "Alla vapes" },
        limit: 10
      },
      reviews: { h: "Kundomdömen" }
    },

    /* Hero's Core 2 ml (2026-11-17). Egen copy; inget från MS-posten.
       Underlag: theme8/review/herocore-pdp-2026-11/KARTLAGGNING.md.
       Ny copy säger bara det som går att läsa ur Nyehandels data
       (namn, varumärke, typ, volym, strains, lager, paket). Inga halter,
       ingen cannabinoidterminologi ("Core"/"THCX" ej beslutat), inga
       laglighets- eller testpåståenden. */
    255: {
      trust: "terms",
      summary: {
        h: "Vad är Hero's Core?",
        text: "Hero's Core är en {type} på {size} från {brand}. Du kan välja mellan {count} strains, till exempel {some}. Strain och antal väljer du i köpdelen ovan."
      },
      cues: ["type", "size", "brand", "strains"],
      strains: {
        h: "Strains och labbrapport",
        lead: "Hero's Core – 2 ml i alla strains. Tryck på en strain så väljs den i köpdelen."
      },
      /* Ett dokument i produktbeskrivningen ("LABBTEST" -> CoA-THCX.pdf).
         Intyget anger "VAPE DISTILLATE", en batch och inget produkt- eller
         strainnamn (läst 2026-11-17) -- därför inget påstående om att det
         gäller just den här produkten eller alla strains. */
      analysis: {
        h: "Labbrapport",
        text: "Produktbeskrivningen länkar i dag till {docs} analysdokument (PDF). Det är inte namngivet efter någon strain."
      },
      chapter: {
        h: "Om Hero's Core och Hero",
        specsH: "Specifikationer",
        fullH: "Full produktinformation",
        fullNote: "Produktinformation, labbtest, laglighet och ansvar",
        /* Samma illustrativa stämningsbild som MS-piloten (ingen produkt,
           känt ursprung: assets/knowledge-hub/README.md). Egen bild för
           Hero är en öppen fråga i KARTLAGGNING.md. */
        image: { desktop: "knowledge-hub/kustljus-1100.webp", mobile: "knowledge-hub/kustljus-band-932.webp", w: 1100, h: 619 },
        sections: [
          { col: "a", match: [/^hero core vape/i] },
          { col: "b", match: [/^vad är core/i] }
        ]
      },
      factcheck: [
        { re: /nästa generation i HERO:s serie av tekniskt avancerade samlarvapes/i, why: "jämförande påstående" },
        { re: /19,34\s?% Core tillsammans/i, why: "terminologi: intyget säger THCX" },
        { re: /balanserad cannabinoidkomposition av CBD, CBN, CBG och CBC/i, why: "sammansättning" },
        { re: /totalt 95\s?% aktiva cannabinoider/i, why: "halt (en batch i intyget)" },
        { re: /CCELL® keramisk teknologi som säkerställer jämn uppvärmning och stabil funktion/i, why: "hårdvara/varumärke" },
        { re: /Varje batch analyseras av oberoende laboratorium/i, why: "testning per batch (ett intyg)" },
        { re: /avancerad cannabinoidstruktur utvecklad genom moderna laboratorieprocesser/i, why: "process" },
        { re: /noggrant kontrollerade kemiska modifieringar av ämnen från industrihampa/i, why: "process/ursprung, terminologi" },
        { re: /En laglig cannabis/i, why: "laglighet + ordet cannabis" },
        { re: /Denna produkt är laglig i Sverige vid försäljningstillfället/i, why: "laglighet" },
        { re: /baseras på industrihampa enligt EU-regelverk/i, why: "ursprung" },
        { re: /mindre än 0,2\s?% Δ9-THC/i, why: "THC-halt" },
        { re: /Hazey bevakar och efterlever noggrant svensk lagstiftning/i, why: "laglighet" },
        { re: /19,34% Core \| 30 % CBD \| 16% CBG \| 13,6% CBN \| 9,3% CBC/i, why: "halter (en batch), terminologi" },
        { re: /återvinn alltid produkten bland kompost och förpackning i plastförpackningar/i, why: "återvinningsråd" },
        { re: /inte avsedd för direkt konsumtion eller rökning/i, why: "juridisk formulering" },
        { re: /Vår produkt följer lag nr 167\/1998 §5/i, why: "lagreferens" }
      ],
      specs: ["Produkttyp", "Innehållsmängd"],
      more: {
        h: "Fler vapes att upptäcka",
        /* Bara Alla vapes: kategorin Hero Vapes innehåller i dag även buds och
           hasch (5 g), Core Vapes bara den här produkten (2026-11-17). */
        sources: ["/sv/categories/alla-vapes"],
        preferBrand: true,
        /* Samma marknadsföringsregel som i MS-posten (TASK 23b). */
        exclude: /\bTHCA-?B\b|\bTHCaB\b/i,
        all: { href: "/sv/categories/alla-vapes", label: "Alla vapes" },
        limit: 10
      },
      reviews: { h: "Kundomdömen" }
    },

    /* D10 2 ml (2026-11-17). Egen copy; inget från MS- eller Hero-posten.
       Underlag: theme8/review/d10-pdp-2026-11/KARTLAGGNING.md. Ny copy
       säger inget om vad D10 är (textens "inte delta-10-THC" mot
       förpackningens "99% DELTA10" är en öppen fråga), inga halter, inga
       laglighets-, test- eller jämförelsepåståenden. Lager läses live --
       hela produkten var slutsåld 2026-11-17. */
    254: {
      trust: "terms",
      summary: {
        h: "Vad är D10 – 2 ml?",
        text: "D10 – 2 ml är en {type} från {brand} i {count} strains, bland dem {some}. {instock}"
      },
      cues: ["type", "size", "brand", "strains"],
      strains: {
        h: "Strains och labbrapporter",
        lead: "Varje strain i D10 – 2 ml med sitt lagerläge. En strain i lager väljs i köpdelen när du trycker på den."
      },
      /* Fem PDF:er i produkttexten, en per strain ("LABBTEST <strain>").
         Läst 2026-11-17: Cherry Sour och Kiwi Sorbet är rapporter för
         "Disposable Vape-pen – <strain> – 99% D10", var sin batch. */
      analysis: {
        h: "Labbrapporter",
        text: "Produkttexten länkar till {docs} rapporter i PDF-format. Varje rapport bär namnet på en strain."
      },
      chapter: {
        h: "Om D10 och Magic Farmers",
        specsH: "Specifikationer",
        fullH: "Full produktinformation",
        fullNote: "D10 eller Magic Sauce, laglighet, produktinformation, labbtest och ansvar",
        image: { desktop: "knowledge-hub/kustljus-1100.webp", mobile: "knowledge-hub/kustljus-band-932.webp", w: 1100, h: 619 },
        sections: [
          /* Egna sektioner: "Vad är D10?" behåller sin rubrik (sammanslagna
             grupper döljer följande rubriker). */
          { col: "a", match: [/^d10 – 2ml vape från/i] },
          { col: "a", match: [/^vad är d10/i] },
          { col: "b", match: [/^om magic farmers/i] }
        ]
      },
      factcheck: [
        { re: /mest genomarbetade cannabinoidformula/i, why: "jämförande påstående" },
        { re: /Inte en uppdatering av Magic Sauce, ett eget kapitel/i, why: "jämförande påstående" },
        { re: /komposition av semisyntetiska och syntetiska cannabinoider/i, why: "sammansättning/terminologi" },
        { re: /Samma specifikation i varje sats, testad i oberoende laboratorier och spårbar från produktion till leverans/i, why: "testning per sats, oberoende, spårbarhet" },
        { re: /99% D10 i en 2ml engångsvape/i, why: "halt" },
        { re: /ska inte förväxlas med cannabinoiden delta-10-THC/i, why: "förpackningen säger 99% DELTA10" },
        { re: /varje sats produceras identiskt, verifieras i oberoende laboratorier/i, why: "testning per sats, oberoende" },
        { re: /baseras på cannabinoider från EU-certifierad industrihampa/i, why: "ursprung" },
        { re: /striktare kvalitetskontroll i varje led/i, why: "jämförande påstående" },
        { re: /etablerat europeiskt varumärke specialiserat på avancerade cannabinoidprodukter inom lagliga ramar/i, why: "ursprung/laglighet" },
        { re: /fullständig spårbarhet, batchkontroll/i, why: "spårbarhet" },
        { re: /En laglig cannabis/i, why: "laglighet + ordet cannabis" },
        { re: /Denna produkt är laglig i Sverige vid försäljningstillfället/i, why: "laglighet" },
        { re: /efterlever noggrant svensk lagstiftning/i, why: "laglighet" },
        { re: /innehåller mindre än 0,3\s?% THC/i, why: "THC-halt" },
        { re: /Tillverkad av industrihampa enligt EU-regelverk \(<0,3 % THC\)\./i, why: "THC-halt/ursprung" },
        { re: /Uppfyller gällande svensk lag vid försäljningstillfället\./i, why: "laglighet" },
        { re: /Ej för konsumtion\./i, why: "juridisk formulering" }
      ],
      specs: ["Produkttyp", "Innehåll"],
      more: {
        h: "Andra vapes i sortimentet",
        /* D10 Vapes innehåller bara den här produkten (2026-11-17). */
        sources: ["/sv/categories/alla-vapes"],
        preferBrand: true,
        exclude: /\bTHCA-?B\b|\bTHCaB\b/i,
        all: { href: "/sv/categories/alla-vapes", label: "Alla vapes" },
        limit: 10
      },
      reviews: { h: "Kundomdömen" }
    },

    /* THCbA 47 % – Faraoh – 2 ml (2026-11-17). Egen copy; inget från MS-,
       Hero- eller D10-posten. Underlag: theme8/review/thcba-pdp-2026-11/
       KARTLAGGNING.md. Ny copy säger inget om THCbA, halter, rättsläge
       eller THCA; produkttyp och förvaring läses ordagrant ur
       produktinformationen ({typelabel}, {storage}). Ingen labbrapport
       finns i produkttexten (den skickas på begäran). Hela produkten var
       slutsåld 2026-11-17. */
    236: {
      trust: "terms",
      summary: {
        h: "Kort om Faraohs THCbA-vape",
        text: "En vape från {brand} med {size} innehåll, i {count} strains – bland andra {some}. {instock}"
      },
      cues: ["type", "size", "brand", "strains"],
      strains: {
        h: "Strains och lagerläge",
        lead: "Alla strains i THCbA-vapen från Faraoh. Finns en strain i lager väljer du den här, så följer valet med till köpdelen."
      },
      analysis: { h: "Labbrapport", text: "" },
      chapter: {
        h: "Om THCbA-vapen från Faraoh",
        specsH: "Specifikationer",
        fullH: "Full produktinformation",
        fullNote: "Formula, CCELL-enhet, laglighet, produktinformation och ansvar",
        image: { desktop: "knowledge-hub/kustljus-1100.webp", mobile: "knowledge-hub/kustljus-band-932.webp", w: 1100, h: 619 },
        sections: [
          { col: "a", match: [/^faraoh thcba vape 2ml/i] },
          { col: "a", match: [/^vad är thcba/i] },
          { col: "b", match: [/^vad är full spectrum live resin/i] },
          { col: "b", match: [/^viktig förvaringsinformation/i] }
        ]
      },
      factcheck: [
        { re: /THCA klassades som narkotika i Sverige den 14 juli 2026/i, why: "rättsläge" },
        { re: /helt ny generation naturliga cannabinoidvapes/i, why: "naturlig/jämförande" },
        { re: /47% THCbA är grunden i formulan/i, why: "halt (ingen labbrapport i texten)" },
        { re: /resterande 53%, som utgör Faraoh Signature Live Resin Blend™/i, why: "sammansättning" },
        { re: /med inspiration från cannabisplantans naturliga cannabinoidprofil/i, why: "ordet cannabis" },
        { re: /naturligt förekommande cannabinoid i Cannabis sativa/i, why: "ursprung/ordet cannabis" },
        { re: /ett eget rättsläge/i, why: "rättsläge" },
        { re: /vid försäljningstillfället laglig i Sverige/i, why: "laglighet" },
        { re: /skiljer Faraoh från traditionella vapes/i, why: "jämförande påstående" },
        { re: /Live Resin framställs av färskt eller fryst växtmaterial/i, why: "process" },
        { re: /känd för jämn uppvärmning, hög tillförlitlighet och premiumkänsla/i, why: "hårdvara" },
        { re: /THCbA är känsligt för värme/i, why: "stabilitet" },
        { re: /En laglig cannabis/i, why: "laglighet + ordet cannabis" },
        { re: /THCbA är lagligt i Sverige vid försäljningstillfället/i, why: "laglighet" },
        { re: /efterlever kontinuerligt svensk lagstiftning/i, why: "laglighet" },
        { re: /framställd av EU-certifierad industrihampa/i, why: "ursprung" },
        { re: /Tillverkad av industrihampa enligt EU-regelverk \(<0,3 % THC\)\./i, why: "THC-halt/ursprung" },
        { re: /Uppfyller gällande svensk lag vid försäljningstillfället\./i, why: "laglighet" },
        { re: /Ej för konsumtion\./i, why: "juridisk formulering" }
      ],
      specs: ["Produkttyp", "Innehåll", "Förvaring"],
      more: {
        h: "Fler vapes",
        /* THCbA Vapes innehåller bara den här produkten (2026-11-17). */
        sources: ["/sv/categories/alla-vapes"],
        preferBrand: true,
        exclude: /\bTHCA-?B\b|\bTHCaB\b/i,
        all: { href: "/sv/categories/alla-vapes", label: "Alla vapes" },
        limit: 10
      },
      reviews: { h: "Kundomdömen" }
    },

    /* Magic Sauce 50 % – 5 g (pilot 2026-12-09). Familjebas: strains som
       varianter med formatet först ("Buds – Yoda Ice Cream", "Hasch –
       KitKat"), blandbara 3- och 5-pack (03c-package-table.js). Egen copy;
       inget från vape-posterna. Basens produkttext i Nyehandel är två
       meningar och saknar specifikationsrader, tillverkartext och PDF:er --
       därför bygger kapitlet på live-data (strains, format, lager, priser,
       paket) och korta författade block utan påståenden om sammansättning,
       laglighet, testning eller effekt. Underlag och luckor:
       theme8/review/ms5g-pdp-pilot-2026-12/RAPPORT.md. */
    278: {
      budPairing: true,
      trust: "terms",
      summary: {
        h: "Vad är Magic Sauce 50\u00a0%?",
        text: "Magic Sauce 50\u00a0% – 5\u00a0g är en serie från {brand} i påsar om 5\u00a0g. Den finns i {count} strains – {formatcount} – bland annat {some}. Välj en strain eller blanda fritt i ett paket i köpdelen ovan."
      },
      cues: ["formats", "size", "brand", "strains"],
      strains: {
        h: "Strains och analys",
        lead: "Alla strains i Magic Sauce 50\u00a0% – 5\u00a0g. Välj en för att gå till köpdelen.",
        /* Formatväljare (Alla / Buds / Hasch) och formatetikett på korten,
           ur variantnamnens prefix. */
        formats: true
      },
      /* Labbrapporter: basens produkttext har inga. De gamla fristående
         5\u00a0g-produkterna (inaktiva sedan 2026-12-09) länkade COA-filer på
         hazey.se, men de flesta pekade på FEL strain (t.ex. La Chupacabra
         -> Samurai Jacks rapport). Här står bara de sju filer vars filnamn
         är strainens eget, kontrollerade 2026-12-09 (HTTP 200,
         application/pdf). Innehållet lästes 2026-12-09
         (5g-utrullning-2026-12/RAPPORT.md): provnamnet är strainens
         ("Samourai Jack" i rapporten), provtyp blomma, Cannabis Analysis,
         ett batchnummer per rapport. Fem av sju anger inget MS-värde. Ytan visar bara dokument vars strain
         finns bland basens varianter. */
      analysis: {
        h: "Labbrapporter",
        text: "Det här är de {docs} labbrapporter (PDF) som finns för Magic Sauce 50\u00a0% – 5\u00a0g. Varje rapport är märkt med strainens namn och ett batchnummer och gäller den batch som analyserades.",
        docs: [
          { format: "Buds", strain: "Yoda Ice Cream", href: "https://www.hazey.se/wp-content/uploads/2025/06/COA_Yoda-Ice-Cream-50-MS_1160_A7W3N6C4.pdf" },
          { format: "Buds", strain: "Gorilla Cookies", href: "https://www.hazey.se/wp-content/uploads/2025/06/COA_Gorilla-Cookies-50-MS_1160_F6D1R5Y1.pdf" },
          { format: "Buds", strain: "Tinky Winky", href: "https://www.hazey.se/wp-content/uploads/2025/07/COA_Tinky-Winky-50-MS_1160_N2I7S7A1.pdf" },
          { format: "Buds", strain: "Samurai Jack", href: "https://www.hazey.se/wp-content/uploads/2025/08/COA_Samourai-Jack-50-MS_1160_U8F7J3X6.pdf" },
          { format: "Buds", strain: "Khalifa Kush", href: "https://www.hazey.se/wp-content/uploads/2025/10/COA_Khalifa-Kush-50-MS_1160_I8Z6M0V2.pdf" },
          { format: "Buds", strain: "Donny Burger", href: "https://www.hazey.se/wp-content/uploads/2025/12/COA_Donny-Burger-50-MS_1160_R7S1Y8D4.pdf" },
          { format: "Buds", strain: "Crazy Dog", href: "https://www.hazey.se/wp-content/uploads/2026/02/COA_Crazy-Dog-50-MS_1160_U1A3S8G7.pdf" }
        ]
      },
      chapter: {
        h: "Om Magic Sauce 50\u00a0% – 5\u00a0g",
        specsH: "Specifikationer",
        fullH: "Full produktinformation",
        fullNote: "Produkttexten i butiken",
        image: { desktop: "knowledge-hub/kustljus-1100.webp", mobile: "knowledge-hub/kustljus-band-932.webp", w: 1100, h: 619 },
        /* Författade block (fylls med live-data). Basens egen text ligger
           kvar oförändrad i Full produktinformation. */
        blocks: [
          { col: "a", h: "Buds och hasch i samma serie", text: "Magic Sauce 50\u00a0% – 5\u00a0g finns som buds och hasch: {formatcount}. Formatet står vid varje strain, både här och i köpdelen. {?unitline}" },
          { col: "a", h: "Så fungerar blandpaketen", text: "Välj 3-pack eller 5-pack och sedan en strain för varje plats. Du kan blanda buds och hasch och välja samma strain flera gånger så länge lagret räcker. Strains från andra serier ingår inte. Paketet hamnar som en rad i varukorgen med dina val. {?packprices}" },
          { col: "b", h: "Om Magic Farmers", text: "Magic Sauce 50\u00a0% – 5\u00a0g kommer från {brand}. Fler produkter från samma tillverkare finns bland {brandlink}." }
        ],
        sections: [],
        /* Specifikationerna under de författade blocken (vänster), så att
           uppslaget blir balanserat när produkttexten är kort. */
        specsCol: "a"
      },
      specs: [],
      /* Specifikationsrader ur live-data (basens text har inga). */
      specsLive: [["Format", "{formatcount}"], ["Vikt", "{size} per påse"], ["Paket", "{packlist}"]],
      more: {
        h: "Upptäck fler buds och hasch",
        sources: ["/sv/categories/blommor-buds", "/sv/categories/hasch"],
        preferBrand: true,
        exclude: /\bTHCA-?B\b|\bTHCaB\b/i,
        /* Pre-rolls och isolat ligger också i buds-kategorin men hör inte
           till rubriken: bara kort med formatet buds eller hasch. */
        formats: ["buds", "hasch"],
        all: { href: "/sv/categories/blommor-buds", label: "Alla buds" },
        limit: 10
      },
      reviews: { h: "Kundomdömen" }
    },
    /* 7 % Nano11 – 5 g (Tatra Hemp). Basens text: två meningar. Labbrapport:
       ingen. De gamla Woo-texterna länkade samma PDF (A14589, DEST1) från
       alla strains; den är ett namnlöst destillattest (SFP, 2025-10) utan
       strain och används inte här. */
    281: {
      budPairing: true,
      trust: "terms",
      summary: {
        h: "Vad är 7\u00a0% Nano11?",
        text: "7\u00a0% Nano11 – 5\u00a0g är en serie från {brand} i påsar om 5\u00a0g, i {count} strains: {formatcount}. Välj en strain eller blanda fritt i ett paket i köpdelen ovan."
      },
      cues: ["formats", "size", "brand", "strains"],
      strains: {
        h: "Strains och analys",
        lead: "Alla strains i 7\u00a0% Nano11 – 5\u00a0g. Välj en för att gå till köpdelen.",
        formats: true
      },
      analysis: {
        h: "Labbrapporter",
        none: "Det finns ingen labbrapport för 7\u00a0% Nano11 – 5\u00a0g på sidan just nu.",
        docs: []
      },
      chapter: {
        h: "Om 7\u00a0% Nano11 – 5\u00a0g",
        specsH: "Specifikationer",
        fullH: "Full produktinformation",
        fullNote: "Produkttexten i butiken",
        image: { desktop: "knowledge-hub/kustljus-1100.webp", mobile: "knowledge-hub/kustljus-band-932.webp", w: 1100, h: 619 },
        blocks: [
          { col: "a", h: "Buds och hasch i samma serie", text: "7\u00a0% Nano11 – 5\u00a0g finns som buds och hasch: {formatcount}. Formatet står vid varje strain, både här och i köpdelen. {?unitline}{?fmtprices}" },
          { col: "a", h: "Så fungerar blandpaketen", text: "Välj 3-pack eller 5-pack och sedan en strain för varje plats. Du kan blanda buds och hasch och välja samma strain flera gånger så länge lagret räcker. Strains från andra serier ingår inte. Paketet hamnar som en rad i varukorgen med dina val. {?packprices}" }
        ],
        sections: []
      },
      specs: [],
      specsLive: [["Format", "{formatcount}"], ["Vikt", "{size} per påse"], ["Paket", "{packlist}"]],
      more: {
        h: "Upptäck fler buds och hasch",
        sources: ["/sv/categories/blommor-buds", "/sv/categories/hasch"],
        preferBrand: true,
        exclude: /\bTHCA-?B\b|\bTHCaB\b/i,
        formats: ["buds", "hasch"],
        all: { href: "/sv/categories/blommor-buds", label: "Alla buds" },
        limit: 10
      },
      reviews: { h: "Kundomdömen" }
    },
    /* D10 – 5 g (Magic Farmers). Labbrapporter: de åtta COA-filer som de
       gamla Woo-produkterna länkade, en per strain. Lästa 2026-12-09:
       provnamn = strain, buds "Hemp Flowers" ~50 % D10, hasch "Hemp
       Extract" ~60 % D10 (Cannabis Analysis). 50/60 % står också i basens
       produkttext. Ingen Magic Farmers-copy här (bara {brand}). */
    284: {
      trust: "terms",
      summary: {
        h: "Vad är D10 – 5\u00a0g?",
        text: "D10 – 5\u00a0g är en serie från {brand} i påsar om 5\u00a0g, i {count} strains: {formatcount}. Välj en strain eller blanda fritt i ett paket i köpdelen ovan."
      },
      cues: ["formats", "size", "brand", "strains"],
      strains: {
        h: "Strains och analys",
        lead: "Alla strains i D10 – 5\u00a0g. Välj en för att gå till köpdelen.",
        formats: true
      },
      analysis: {
        h: "Labbrapporter",
        text: "Det här är de {docs} labbrapporter (PDF) som finns för D10 – 5\u00a0g. Varje rapport är märkt med strainens namn och ett batchnummer och gäller den batch som analyserades.",
        docs: [
          { format: "Buds", strain: "Cosmic Trip", href: "https://www.hazey.se/wp-content/uploads/2026/08/COA_Cosmic-Trip-50-D10_1190_R8A0Z6V9.pdf" },
          { format: "Buds", strain: "Porn Star OG", href: "https://www.hazey.se/wp-content/uploads/2026/08/COA_Porn-Star-OG-50-D10_1190_D7X9L1S8.pdf" },
          { format: "Buds", strain: "Skywalker OG", href: "https://www.hazey.se/wp-content/uploads/2026/08/COA_Skywalker-OG-50-D10_1190_U2M4T5N3.pdf" },
          { format: "Buds", strain: "White Widow", href: "https://www.hazey.se/wp-content/uploads/2026/09/COA_White-Widow-50-D10_1190_I3W6L1C2.pdf" },
          { format: "Hasch", strain: "Blue Diamond", href: "https://www.hazey.se/wp-content/uploads/2026/09/COA_Blue-Diamond-60-D10_1194_T8Y0M7A3.pdf" },
          { format: "Hasch", strain: "Purple Storm", href: "https://www.hazey.se/wp-content/uploads/2026/09/COA_Purple-Storm-60-D10_1194_D5M4I1N6.pdf" },
          { format: "Hasch", strain: "Rosinella", href: "https://www.hazey.se/wp-content/uploads/2026/08/COA_Rosinella-60-D10_1190_M7L5P0D2.pdf" },
          { format: "Hasch", strain: "Silk Road", href: "https://www.hazey.se/wp-content/uploads/2026/08/COA_Silk-Road-60-D10_1194_U3S8V1L4.pdf" }
        ]
      },
      chapter: {
        h: "Om D10 – 5\u00a0g",
        specsH: "Specifikationer",
        fullH: "Full produktinformation",
        fullNote: "Produkttexten i butiken",
        image: { desktop: "knowledge-hub/kustljus-1100.webp", mobile: "knowledge-hub/kustljus-band-932.webp", w: 1100, h: 619 },
        blocks: [
          { col: "a", h: "Buds och hasch i samma serie", text: "D10 – 5\u00a0g finns som buds och hasch: {formatcount}. Enligt produktbeskrivningen har buds 50\u00a0% D10 och hasch 60\u00a0% D10. Formatet står vid varje strain, både här och i köpdelen. {?unitline}{?fmtprices}" },
          { col: "a", h: "Så fungerar blandpaketen", text: "Välj 3-pack eller 5-pack och sedan en strain för varje plats. Du kan blanda buds och hasch och välja samma strain flera gånger så länge lagret räcker. Strains från andra serier ingår inte. Paketet hamnar som en rad i varukorgen med dina val. {?packprices}" }
        ],
        sections: []
      },
      specs: [],
      specsLive: [["Format", "{formatcount}"], ["Vikt", "{size} per påse"], ["Paket", "{packlist}"]],
      more: {
        h: "Upptäck fler buds och hasch",
        sources: ["/sv/categories/blommor-buds", "/sv/categories/hasch"],
        preferBrand: true,
        exclude: /\bTHCA-?B\b|\bTHCaB\b/i,
        formats: ["buds", "hasch"],
        all: { href: "/sv/categories/blommor-buds", label: "Alla buds" },
        limit: 10
      },
      reviews: { h: "Kundomdömen" }
    },
    /* High Life – 5 g (Hero). Hasch och buds har olika styckpris
       ({fmtprices}). Labbrapporter: Malaga Magic och Northern Lights
       (PharmaHemp, 2025-12 resp. 2026-07, inget batchnummer). Rapporterna
       nämner inte High Life-blenden -- texten säger det rakt ut. */
    287: {
      trust: "terms",
      summary: {
        h: "Vad är High Life – 5\u00a0g?",
        text: "High Life – 5\u00a0g är en serie från {brand} i påsar om 5\u00a0g, i {count} strains: {formatcount}. Välj en strain eller blanda fritt i ett paket i köpdelen ovan."
      },
      cues: ["formats", "size", "brand", "strains"],
      strains: {
        h: "Strains och analys",
        lead: "Alla strains i High Life – 5\u00a0g. Välj en för att gå till köpdelen.",
        formats: true
      },
      analysis: {
        h: "Labbrapporter",
        text: "Det här är de {docs} labbrapporter (PDF) som finns för High Life – 5\u00a0g. De är märkta med strainens namn men nämner inte High Life, och redovisar naturliga cannabinoider som CBD.",
        docs: [
          { strain: "Malaga Magic", href: "https://www.hazey.se/wp-content/uploads/2026/07/Malaga-Magic-Hash-CoA.pdf" },
          { strain: "Northern Lights", href: "https://www.hazey.se/wp-content/uploads/2026/07/Northern-Lights-CoA.pdf" }
        ]
      },
      chapter: {
        h: "Om High Life – 5\u00a0g",
        specsH: "Specifikationer",
        fullH: "Full produktinformation",
        fullNote: "Produkttexten i butiken",
        image: { desktop: "knowledge-hub/kustljus-1100.webp", mobile: "knowledge-hub/kustljus-band-932.webp", w: 1100, h: 619 },
        blocks: [
          { col: "a", h: "Buds och hasch i samma serie", text: "High Life – 5\u00a0g finns som buds och hasch: {formatcount}. Formatet står vid varje strain, både här och i köpdelen. {?unitline}{?fmtprices}" },
          { col: "a", h: "Så fungerar blandpaketen", text: "Välj 3-pack eller 5-pack och sedan en strain för varje plats. Du kan blanda buds och hasch och välja samma strain flera gånger så länge lagret räcker. Strains från andra serier ingår inte. Paketet hamnar som en rad i varukorgen med dina val. {?packprices}" }
        ],
        sections: []
      },
      specs: [],
      specsLive: [["Format", "{formatcount}"], ["Vikt", "{size} per påse"], ["Paket", "{packlist}"]],
      more: {
        h: "Upptäck fler buds och hasch",
        sources: ["/sv/categories/blommor-buds", "/sv/categories/hasch"],
        preferBrand: true,
        exclude: /\bTHCA-?B\b|\bTHCaB\b/i,
        formats: ["buds", "hasch"],
        all: { href: "/sv/categories/blommor-buds", label: "Alla buds" },
        limit: 10
      },
      reviews: { h: "Kundomdömen" }
    },
    /* EL Gringo – Strawberry Shortcake – 5 g (Hero): fristående produkt
       med en variant -- ingen strainrad, inga paket. Produkttexten står
       kvar; bara beskrivningsstycket visas öppet, påståenden om laglighet,
       ursprung och blend ligger kvar i Full produktinformation och lyfts
       inte till fakta eller FAQ. Ingen labbrapport finns. */
    148: {
      trust: "terms",
      summary: {
        h: "Vad är Strawberry Shortcake?",
        text: "EL Gringo – Strawberry Shortcake är hasch från {brand}, 5\u00a0g per förpackning. Hela produkttexten finns längre ned under Full produktinformation."
      },
      cues: ["type", "size", "brand"],
      analysis: {
        h: "Labbrapporter",
        none: "Det finns ingen labbrapport för EL Gringo – Strawberry Shortcake på sidan just nu.",
        docs: []
      },
      chapter: {
        h: "Om EL Gringo – Strawberry Shortcake",
        specsH: "Specifikationer",
        fullH: "Full produktinformation",
        fullNote: "Hela produkttexten i butiken",
        image: { desktop: "knowledge-hub/kustljus-1100.webp", mobile: "knowledge-hub/kustljus-band-932.webp", w: 1100, h: 619 },
        sections: [{ match: [/^Strawberry Shortcake Hash/i], col: "a" }],
        specsCol: "a"
      },
      specs: ["Produkttyp", "Strain", "Innehåll"],
      more: {
        h: "Upptäck mer hasch och buds",
        sources: ["/sv/categories/hasch", "/sv/categories/blommor-buds"],
        preferBrand: true,
        exclude: /\bTHCA-?B\b|\bTHCaB\b/i,
        formats: ["buds", "hasch"],
        all: { href: "/sv/categories/hasch", label: "Allt hasch" },
        limit: 10
      },
      reviews: { h: "Kundomdömen" }
    }
  };

  /* Befintliga introduktioner för två produktfamiljer (FAQ-familjens
     nyckel). Övriga familjer använder produktens egen korttext. */
  HZ8.pdpContent.families = {
    "cookies-buds": {
      h: "Vad är Cookies CBD-buds?",
      text: function (name) {
        return (name.split(/\s+[-–]\s+/)[1] || "Den här sorten") + " ingår i Cookies serie med CBD-buds. Varje förpackning innehåller 3,5 g blomknoppar.";
      },
      /* Importen på Cereal Milk har fel korttext. Använd produktens egen
         långa text endast medan just den felskrivningen finns kvar. */
      repair: function (name, lead, article, firstP) {
        if (!/Cereal Milk/i.test(name)) return lead;
        if (lead && /Triple Scoop/i.test(lead.textContent)) lead = firstP(article);
        // Ta endast bort den importerade meningen om en annan produkt.
        // Flytta aldrig över dess påståenden till Cereal Milk.
        if (article) article.querySelectorAll("p").forEach(function (p) {
          Array.prototype.forEach.call(p.childNodes, function (n) {
            if (n.nodeType === 3 && n.data.indexOf("Triple Scoop innehåller") !== -1) {
              n.data = n.data.replace(/ *Triple Scoop innehåller endast lagliga cannabinoider och är THC-fri, vilket gör den till ett tryggt och modernt val\./, "");
            }
          });
        });
        return lead;
      }
    },
    "cookies-cart": {
      h: "Vad är Cookies CBD-cart?",
      text: "En förfylld patron från Cookies med 510-gänga och 1 ml innehåll. Batteriet säljs separat."
    }
  };
})();
