# Överlämning: Theme 8 aktivt på Nyehandel, 2026-12-09

Skriven 2026-12-09 efter aktiveringen. Gäller den tillfälliga butiksadressen
https://hazeyse.nyehandel.se. hazey.se kör fortfarande WooCommerce och har
inte rörts.

Märkning i hela dokumentet:
- **[VERIFIERAT 2026-12-09]**: kontrollerat i dag, efter aktiveringen och utan `?preview=`.
- **[ÄLDRE – kontrollera]**: uppgift ur äldre dokument som inte har kontrollerats i dag.

## 1. Läget i korthet

| | |
|---|---|
| Aktivt tema | **Theme 8**, Nyehandels mall 8 ("Foundation theme 3.8.2"), publicerad 2026-12-09 19:10 (POST `client-api/templates/8/publish` → 200). Admin säger "Du redigerar det aktiva temat". |
| Installerat bygge | `dev` **bb8ef9f**, GitHub Pages `build.json` v `2811118ea39f` (publicerat cirka 20:00). Loadern i Theme 8:s JS-fält hämtar `hazey-theme8.min.js` och CSS från Pages och laddar alltid senaste `dev`. |
| Kassans CSS | Theme 8:s CSS-fält = bygget **e9c8181**, kontrollerat av kassasessionen: 408/408 regler, bara blanktecken skiljer. |
| Indexering | Orörd. `<meta name="robots" content="noindex, nofollow">` finns kvar på alla kontrollerade sidor efter aktiveringen. |
| hazey.se | Orörd. Domänen är inte kopplad i Nyehandel (status "AKTIVERA"). hazey.se och www.hazey.se svarar med WooCommerce, kontrollerat före och efter aktiveringen. |
| Betalning | Orörd. Kustom står kvar i **Test Mode** ("Test Data" syns i kassan). Ingen order, ingen betalning. Swish är ett separat kommande arbete. |
| Woo | Orörd. |

### Relevanta commits (alla på `origin/dev`)
- 9d69bf7: Magic Sauce 5 g PDP-pilot på 2 ml-mallen.
- 42f7a22: 5 g-PDP-mallen utrullad, pillerraden på Alla produkter och mallen för serie × format.
- 2897215: dokumentation av extern previewverifiering av 5 g-utrullningen.
- e9c8181: kassans CSS (paketruta). Installerad i CSS-fältet, se `../checkout-repair-2026-12/INSTALLATION.md`.
- 01abc56: paketvalet 1/3/5 visas utan preview-parametern.
- **bb8ef9f**: Nyehandels designer-hjälpklasser återställs på aktivt tema (se 2b).
- Denna överlämning: commiten efter bb8ef9f.

## 2. Ändringar som aktiveringen krävde

**a) Loaderns kommentar syntes på varje sida.** Admin-editorn skrev om
HTML-kommentaren före `<script>` i JS-fältet till `< !-- … -- >`, som
visades som text längst ned på varje sida. Kommentaren ligger nu i
`<script>`, både i admin (mall 8, sparad före publiceringen) och i
`theme8/blocks/loader-theme8-dev.html`. Fältet före och efter ligger i
`backup/` (FNV-1a 2249526709 → 1653511486).

**b) Previewberoende i DOM:en (bb8ef9f).** Nyehandel skriver bara ut sina
designer-hjälpklasser när sidan visas i temadesignerns preview:
`designer-category`, `category-content`, `designer-breadcrumbs`,
`header-logo`, `account-basket`, `main-navbar`, `header-search` och
`designer-topbar`. Theme 8 använder flera av dem i cirka 90 regler och
anrop.
- Följden på det aktiva temat var att serie × format-sidorna (t.ex. `/sv/categories/ms-buds`) saknade produkter. Gridet byggdes men fästes aldrig.
- `theme8/js/00-bootstrap.js` sätter nu samma klasser på samma element före modulerna och efter varje omritning. I preview gör den ingenting.
- Regeln för `designer-category` mot `category-content` stämde på alla 51 kategorier.
- Jämförelsen preview mot aktivt tema med den nya builden gav samma resultat på 11 sidtyper i 393 och 1440 px. Enda skillnaden är det previewlåsta nyhetsbrevsformuläret.

**c) Paketvalet (01abc56).** Paketvalet 1/3/5 var tidigare låst till
preview. Det visas nu som standard, och `?hz8-pkg-pilot=0` stänger av det.

**Avsiktligt previewlåst, oförändrat:**
- Frakt- och bonusmål (`02a-commerce.js`, `backendVerified: false`). Kassan tar 49 kr, så löftet "fri frakt från 499" ska inte visas.
- Nyhetsbrevsformuläret på startsidan och i guiderna (`62-guides-newsletter.js`).
- `01-preview-links`, samt previewrättelserna i `05a-mobile-nav` och `84-cart`. Utan preview gör de ingenting.

## 3. Verifierat utan preview

Allt nedan kördes i nya webbläsarsessioner utan `?preview=`, mot det
publicerade bygget bb8ef9f (`HZ8_NOPREVIEW=1 WHICH=external`). Loggar ligger
i `logs/verifiering-bb8ef9f.log` och bilder i `bilder/` (urval; alla bilder lokalt i `shots/`). Ingen order lades,
och testkorgarna tömdes.

Totalt 67 godkända testpass och 0 underkända. Alla rader nedan är
[VERIFIERAT 2026-12-09].

| Område | Bredd (px) | Resultat |
|---|---|---|
| Startsida (`hem-kassa.mjs`) | 393/768/1440/1920 | Godkänt. Theme 8 bootar utan preview, den gamla v1.0.3-bundlen finns inte, ingen sidledsscroll, inga konsolfel. "Fri frakt från 499" visas inte (fraktlåset). Den synliga loaderkommentaren är borta. |
| Alla produkter (`filters-alla.mjs`, `cmp.mjs`) | 393/1440 | 167 produkter i räknare och sökfält, samma som i preview. Pillerraden och 48 kort per sida stämmer. |
| Serie × format (`sfnav.mjs`) | 393/768/1440/1920 (ms-buds), 1440 (d10-buds, high-life-hash, nano11-blommor) | Godkänt. Direktladdning med 17 kort på ms-buds, formatflikar, bakåt/framåt, I lager och sortering. Underkänt före bb8ef9f (inga kort). |
| Fem 5 g-PDP:er och MS 2 ml (`pdp.mjs`) | 393/768/1440/1920 | Ingen sidledsscroll och inga fel. Formatflikar: MS 17/13/4, D10 8/4/4, Nano11 16/15/1, High Life 4/2/2. Labbrapportlänkar: MS 7, D10 8, High Life 2, MS 2 ml 5, Nano11 och El Gringo 0. FAQ finns. |
| MS 5 g-kapitlen (`kap.mjs`) | 393/1440 | Godkänt. Flikar, strainklick → variant-URL, slutsåld går inte att välja, tangentbordet fungerar, 7 labbrapporter, en H1. |
| Paketvalet utan parametrar (`packs.mjs`) | 393/1440 | 1 st/3-pack/5-pack visas på MS, Nano11, D10, High Life och MS 2 ml. El Gringo har inga paket, vilket är rätt. |
| Köpflöden (`ui-klart.mjs`) | 393/1440 | 60/60 scenarier godkända: MS, Nano11, D10, High Life och MS 2 ml, med 1 st, blandade 3- och 5-pack, upprepning, spärr och flera rader. Korg och kassasumma stämmer. Alla korgar tömdes. |
| Minikorg → kassa (`hem-kassa.mjs`) | 393/768/1440/1920 | Godkänt. Lägg i korg → minikorg → "Till kassan" → `/sv/checkout` utan preview, med varan i ordersumman. Kassans egen CSS (`--co-sel-top`) gäller. Nyhetsbrevsrutan är obockad. Ingen sidledsscroll. Korgen tömdes. |
| Kassan | 1440 (bild `bilder/kassa-1440.webp`) | Kustom visar "Test Mode" och "Test Data". Frakten är 49 kr. Ingen order lades. |
| Preview mot aktivt tema (`cmp.mjs`) | 393/1440 | 11 sidtyper ger samma klasser, H1, kort, höjd och fel. Enda skillnaden är startsidans previewlåsta nyhetsbrevsformulär. |

**Inte verifierat:**
- "Betala köp", lagerdrag och orderflöde.
- Kustoms betalsätt i produktionsläge.
- Swish.
- Mobilmenyns djupare nivåer, kontosidor och bloggen, utöver jämförelsen preview mot aktivt tema i 2b.

**Observerat:** admins egen webbläsarsession har 3 varor i korgen. De
kommer inte från testerna och är orörda.

## 4. Kända fel och ofärdiga delar

Verifierat 2026-12-09:
1. Kustom står i Test Mode, och inget riktigt köp har gjorts någonsin. (Avsiktligt, se 6.)
2. Frakten är 49 kr på alla belopp. Fraktsättet heter "Fraktkostnad", och fri frakt är avstängd (`../../blocks/ADMIN-TODO.md` 1–3). Theme 8 visar därför inga fraktmål.
3. Labbunderlag saknas:
   - MS 5 g: 10 av 17 strains och ingen hasch;
   - Nano11: inget alls;
   - High Life: buds saknas;
   - El Gringo: inget alls.
   - High Life-rapporterna saknar batch och nämner inte produkten.
   - Källa: `../5g-utrullning-2026-12/RAPPORT.md` §2 och §7.4.
4. Produktbilder:
   - alla Nano11-varianter visar samma bild;
   - vattenstämplar på några bilder;
   - 5 g-paketen saknar bild i admin, så kassan visar en typografisk ruta;
   - stämningsbilden delas mellan 2 ml och 5 g.
5. Filterluckor:
   - CBD och Cookies saknar egen dimension;
   - mobilpanelen för serie × format saknar Nyehandels "Filtrera" (ingen regression);
   - rekommendationskort kan visa slutsålda produkter;
   - `m-s-vapes` är en tom kategori.
6. Butikens `<title>` är "Måbroberg AB (NDA)" på alla sidor.
7. Servern spärrar inte paket som tar fler enheter av en strain än lagret räcker till. Det gäller även aktiva vape-paket 266–273. Supportärendet är formulerat men inte skickat.
8. Startsidan saknar GTM och GA4. Bara Consent Mode-förberedelsen finns (`dataLayer`, `gtag('consent','default')`).

[ÄLDRE – kontrollera]:
- 13 produkter saknar bild, och 124 bilder är 768 px eller mindre (`../catalog-reconciliation-2026-11/PRODUCT-IMAGE-AUDIT.md`, 2026-11-03).
- Attributen Serie, Varumärke och Volym saknas i filterpanelen. 69 produkter har fel varumärke och 71 saknar varumärke (`../catalog-reconciliation-2026-11/ADMIN-CATEGORY-ACTIONS.md`).
- `/om-oss` och `/leverans-och-retur` ger 404, och `/kopvillkor` är tom. 404-mallen har titeln "Måbroberg". FAQ har 6 fel. Köpvillkor och integritetspolicy är från juni 2025 (`../../blocks/INFO-PAGES.md`, 2026-09-30).
- Texter från Woo-tiden: "Swish direkt i kassan" och "Bjorntech för SWISH" (`INFO-PAGES.md`).
- Kustoms betalsätt i produktionsläge är okända (`../../blocks/CHECKOUT.md`).
- Omdömesmatchningen 2026-11-12 gav 186 omdömen på 55 produkter. Migrationsrevisionen 2026-12-09 räknar 229 omdömen på 58 produkter. Matchningen behöver köras om.

## 5. Tidigare beslut med källor

| Beslut | Datum | Källa |
|---|---|---|
| Theme 8 aktiveras på Nyehandels tillfälliga adress. Woo, domän och indexering orörda. | 2026-12-09 | Vilmers uppdrag (denna överlämning) |
| Kassans nyhetsbrevsruta ska inte vara förbockad | 2026-12-09 | `../checkout-repair-2026-12/INSTALLATION.md` |
| 5 g-paketen live, 10 enheter fysisk reserv per variant | 2026-12-09 | `../5g-overgang-2026-12-09/RAPPORT.md` |
| `/thcx/` → `/sv/page/thcx` (enda godkända redirect) | 2026-11-13 | `BESLUT.md` D1 (gren `audit/woo-nyehandel-migration-2026-12`) |
| HHCPM, THCNM och 10-OH-THC pausas i navigationen | 2026-08-28 | samma, D2 |
| Redirects för pausat sortiment beslutas efter migreringen | 2026-10-27 | samma, D3 |
| Alla 75 artiklar importeras ordagrant | 2026-11-12 | samma, D4 |
| Inga redirects ändras utan målbeslut | 2026-11-16 | samma, D5 |
| Frakt- och bonusmål låsta tills kassan är verifierad | 2026-09-29 | `../../blocks/ADMIN-TODO.md` |
| SEO-paketet (Paket 1) får **inte** installeras genom detta uppdrag | 2026-12-09 | Vilmers uppdrag |

## 6. Kvarstående ägarbeslut (Vilmer)

1. **Betalning:** vilka betalsätt som ska gälla i produktion, och när Kustom går ur Test Mode. Swish/orderflöde är ett separat arbete.
2. **Frakt:**
   - bekräfta 79 kr / fri frakt från 499 kr, och om gränsen räknas före eller efter rabatt och moms;
   - bonusens mekanism eller att den stängs av;
   - en enda leveranstid;
   - fraktbolagets namn.
3. **SEO-paketet (Paket 1):** godkänn eller avslå. Det innehåller:
   - 154 st 301-regler;
   - 115 metadataändringar;
   - flytt av 62 WordPress-filer.
   - Källa: `PAKET-1/PAKET-1.md` på grenen `audit/woo-nyehandel-migration-2026-12`, commit 44b7716.
4. **URL-beslut:**
   - grupp A (472 rader, 227 regler);
   - F1 ämnesadresser → guider;
   - F2 THCA-adresser;
   - F3 THCaB som slutsåld serie;
   - F4 404 för pausat sortiment;
   - F5 utgångna produkter;
   - F6 `/butik/` och varumärkesadresser.
   - Källa: `BESLUT.md` på samma gren.
5. **Omdömen:**
   - importera eller avstå (F7, OWNER-DECISIONS #17);
   - om 5 g-omdömena flyttas till basprodukten.
6. **Nyhetsbrev:**
   - samtyckestexten;
   - köpvillkoren §7;
   - 10 %-erbjudandet.
7. **Labbunderlag:**
   - vilket intyg som gäller för hela produkten (MS 2 ml, Hero's Core);
   - om batchspecifika intyg begärs från leverantören;
   - var PDF:erna ska ligga efter domänbytet.
8. **Filter:** egen CBD- eller varumärkesdimension, och Filtrera i mobilpanelen.
9. **Juridik och varumärkesröst:**
   - "Sveriges #1" i startsidans H1;
   - "semisyntetisk/naturidentisk" (inte beslutat; El Gringo-texten använder "semisyntetisk");
   - THCA-datumet (11 eller 14 juli);
   - juridiska texter.
10. **Analys:** vilket GTM- eller GA4-konto, och om e-handelshändelser ska spåras.

## 7. Prioriterad arbetslista före lansering

Sammanslagen ur ADMIN-TODO, 5g-rapporterna, checkout-repair, migrationsrevisionen och info-sidorna. Varje punkt finns bara en gång.

**P0: före domänbytet**
1. Swish och orderflöde: Kustom i produktionsläge med valda betalsätt. Gör en riktig testorder med återbetalning, inklusive en paketorder som kontrollerar lagerdraget. (`ADMIN-TODO.md` 9c)
2. Paketlagret: skicka serverärendet till Nyehandel. Klargör lagersynken mot Woo, som fortfarande säljer samma lager. (`../5g-overgang-2026-12-09/RAPPORT.md`)
3. Fraktregler: ställ in fraktsättet (79 kr, fri över 499 kr, endast Sverige). Verifiera testkorgarna och sätt sedan `backendVerified: true`. (`ADMIN-TODO.md` 1–3)
4. URL-beslut och 301:or: beslut om Paket 1, grupp A och F1–F6. Installera först en testregel och kontrollera att den vinner, sedan resten. Kör `tools/verify-redirects.mjs`.
5. WordPress-filer: 30 unika PDF:er och 22 bilder flyttas från `hazey.se/wp-content`. Bland PDF:erna finns 17 labbrapporter som Theme 8:s 5 g-sidor länkar till från `85c-pdp-content.js`, så en kodändring behövs också. 25 döda `<img>` tas bort. Listan är räknad en gång, se 8 nedan.
6. Metadata: butikens titel "Måbroberg AB (NDA)" → Hazey. Rätta också `%%sep%%`-titlarna och de extra H1:orna. (Paket 1, `METADATA.csv`)
7. Informationssidor:
   - Om oss, Leverans och retur, köpvillkor och integritetspolicy (Kustom, leveranstid, samtycke);
   - ta bort Woo-tidens Swish- och Bjorntech-texter;
   - ta bort utvecklarkommentarer i sidkällan (8–10 sidor);
   - ta bort THCA-innehållet på kampanj- och bästsäljarsidorna.
8. GTM/GA4 och Search Console på plats och verifierade före domänbytet.
9. Slutkontroll inför domänbytet, allt samma dag (`MIG/CHECKLISTOR.md` B–C):
   1. www.hazey.se som primär domän, plus 301 från hazey.se och http.
   2. Godkända 301:or installerade.
   3. `noindex, nofollow` borttagen.
   4. Canonical, sitemap och robots på www.hazey.se.
   5. `verify-redirects.mjs` och stickprov.
   6. Sitemaps inskickade i Search Console, och 404-rapporten följd dagligen vecka 1.
   7. Använd inte adressändringsverktyget.
   8. Behåll WordPress-exporten i minst ett år.
   9. Kör om kontrollerna i avsnitt 3 på den nya domänen.

**P1**
10. Omdömen: beslut, ny matchning och en importväg som behåller datumen.
11. Nyhetsbrev: Vilmer gör en testanmälan och kontrollerar i admin och ActiveCampaign. Slå sedan på flaggorna i `62-guides-newsletter.js`. Be Nyehandel ändra kassans etikett.
12. Labbunderlag: fyll luckorna i avsnitt 4.3 och begär batchintyg.
13. Katalogdata: rätta Varumärke och återskapa attributen Serie och Volym. Avpublicera de 33 tomma kategorierna och dölj de 28 dolda paketen i sitemapen.
14. 404-sidan (titeln "Måbroberg") och kontaktformuläret testas.

**P2**
15. Produktbilder: 1 600 px-original, Nano11-bilder, paketbilder och bilder utan vattenstämpel.
16. Filter: CBD/Cookies-dimension och Filtrera i mobilpanelen.
17. Metabeskrivningar för cirka 145 sidor och FAQPage-schemat.
18. Terminologi och granskning av blogginläggen (51 BESLUT, 21 GRANSKA).

## 8. WordPress-filer (en gemensam räkning)

- **Paket 1:** 62 unika filer, 15 PDF:er och 47 bilder (`PAKET-1/WP-FILER.csv`).
  - 21 bilder svarar 200, 25 är redan 404 och 1 gav 429.
- **5 g-sidornas labbrapporter:** 17 PDF:er (`../5g-utrullning-2026-12/RAPPORT.md` §2).
  - 2 av dem finns redan i Paket 1 (Yoda-50-MS och Crazy-Dog-50-MS).
  - Nya: 15.
- **MS 2 ml:s fem PDF:er, CoA-THCX och Swish-loggan** ingår redan i Paket 1.
- **Summa: 30 unika PDF:er och 22 bilder att flytta** (21 + 1 att kontrollera igen), plus 25 döda `<img>`.
- Räknas inte: "105 PDF-länkar" (förekomster, 2026-11-03) och bloggens 51 bilder (flyttade till Nyehandels CDN 2026-11-12).

## 9. Återställning till Theme 3

Den gamla Theme 3-mallen (id 3) försvann när Theme 8 publicerades: `/admin/templates/3/designer` är tom.

**Före publiceringen** skapades därför **mall 9** via "Skapa ny version", som en kopia av Theme 3.
- Kontrollerat 2026-12-09 mot serverad HTML: samma CSS-länkar, samma inline-stil (265 292 tecken, FNV f092ac1f) och samma Hazey-skript. Enda skillnaden är `visitor_id`.
- Previewtoken: `e5nx8jq1rwmgy9p`.
- Theme 3:s serverade HTML från före bytet ligger i `fore/t3-*.html`.

**Återställ så här:**
1. Admin → Layout → Butikstema → versionen som öppnar `/admin/templates/9/designer`. Kontrollera att previewn visar det gamla Theme 3: ljus topbar, "Text nmr 2", THCA/BÄSTSÄLJARE.
2. Klicka **PUBLICERA** och sedan **JA** ("Detta kommer skriva över nuvarande tema och inställningar").
3. Verifiera utan preview:
   - `curl -s https://hazeyse.nyehandel.se/sv/categories/alla-produkter | grep -c "Theme 8 loader"` ska ge 0;
   - `hazey-storefront@v1.0.3` ska finnas;
   - robots ska fortfarande vara `noindex, nofollow`.
4. Theme 8 ligger kvar som egen version och kan publiceras igen. Om Theme 8:s fält själva behöver återställas:
   - JS-fältet: `backup/theme8-admin-js-after-2026-12-09.html`. Filen före kommentarrättelsen finns bredvid.
   - CSS-fältet: `../checkout-repair-2026-12/backup/theme8-admin-css-after-2026-12-09.css`. Versionen före kassans CSS finns bredvid.
5. Koden kan backas med `git revert bb8ef9f` (och 01abc56) på `dev`. Vänta tills Pages har publicerat innan du kontrollerar.

Versionslistan efter publiceringen visar tre versioner, alla senast uppdaterade 19:10: 3.8.2, 3.8.2 och 3.8.3.
- Mall 5, 6 och 9 öppnas i designern.
- Mall 6 är det äldre Theme 6.
- **Publicera inte mall 6 eller 5.**

## 10. Filer i den här mappen

- `backup/`: Theme 8:s JS-fält före och efter kommentarrättelsen.
- `fore/`: serverad HTML från Theme 3 och mall 9 före bytet.
- `efter/`: serverad HTML efter bytet.
- `hem-kassa.mjs`: startsida och vägen PDP → minikorg → kassa utan preview. Korgen töms efteråt.
- `cmp.mjs`: jämför preview mot aktivt tema med lokal build, per sidtyp.
- `allcats.mjs`: kontrollerar klassregeln mot alla kategorier.
- `sfprobe*.mjs`, `clsmap.mjs`, `clsdiff.mjs`, `ctx*.mjs`, `attrs.mjs`: felsökningen bakom bb8ef9f.
- `logs/` och `run/` (JSON): resultat.
  - `logs/verifiering-bb8ef9f.log` är slutkörningen.
  - `logs/verifiering.log` är den första körningen före bb8ef9f, där serie × format fastnade.
- `bilder/` (WebP): kassan, startsidan och ms-buds före och efter bb8ef9f.
- `shots/` och PNG-bilderna i `run/`: cirka 95 MB, bara lokalt (`.gitignore`). Kör om skripten för att få nya.
