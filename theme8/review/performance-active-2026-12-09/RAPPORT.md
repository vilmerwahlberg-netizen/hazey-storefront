# Theme 8: första prestandapaketet på aktivt tema

2026-12-09. Endast `hazeyse.nyehandel.se`, utan preview. WooCommerce, domän, katalog, lager, adminfält och betalningskoppling är orörda. Ingen order eller betalning.

## Resultat och status

Kodcommit **e551f1b**, pushad till dev. Publicerat bygg-ID **615578e68caa**. Den externa kontrollen läser detta ID i båda laddade temafilerna. CSS och kassans byggfil är byte-identiska med basen bb8ef9f (efterföljande c121537 är dokumentation).

- Säker Terser-komprimering och lokala variabelnamn aktiverade i befintligt byggverktyg. Inga nya beroenden, unsafe-transformer eller property-mangling.
- Sidans interna HTML-hämtning normaliserar absoluta/relativa adresser till samma URL. Två extraktorer kan nu dela samma anrop även om adresserna skrivs olika. Query och preview behålls. Köprioriteringen använder samma normalisering.
- Hela temat: 769 691 → 643 022 byte JS, gzip 211 612 → 180 860 (**−14,5 % gzip**).
- Startsida: 361 957 → 299 946 byte JS, gzip 103 167 → 87 375 (**−15,3 % gzip**).
- Detta är en verifierad minskning av JS-mängden, inte ett påstående om motsvarande procentuell förbättring av sidans laddningstid.

## Varför Lyfted fortfarande känns snabbare

Hazey bygger en reskin efter Nyehandels egen Foundation-app. Loadern börjar efter plattformens synkrona skript. Temat hämtar därefter CSS och sedan JS, innan rätt layout kan visas. Kategorier och hyllor läser dessutom fullständiga HTML-sidor och produkt-state för att skapa variantkort.

I baslinjens långsamma mobilprofil (150 ms RTT, 1,6 Mbit/s, CPU 4×) hämtades `foundation.js` på startsidan från cirka 0,58 till **9,27 s**. Temats CSS började först cirka **10,04 s** och JS cirka **11,25 s**. Rätt tema blev synligt efter **13,94 s**. På 5 g-PDP nådde DOMContentLoaded **17,30 s**, alltså innan temats optimering kan hjälpa till.

Lyfteds home/kategori/PDP hade LCP cirka **1,92 / 2,85 / 1,69 s** i samma strypta profil (en körning per sida, kall cache). De värdena är ingen garanti för normal användarupplevelse eller alla nät. Jämförelsen visar att skillnaden är större än bara temats filstorlek.

Alla produkter gjorde **84 fetch-anrop och 153 bildanrop** inom baslinjens observationsfönster på desktop. Produkt-state-anrop till samma endpoint har olika produkt-ID:n och räknas inte som dubbletter. Den normalisering som nu görs ersätter inte behovet av bättre kategoridata.

## Mätning efter publicering

Sekunder tills Theme 8 faktiskt visas, **inte** tills all bakgrundsdata är färdighämtad. Normalprofil: 20 ms extra RTT, 40 Mbit/s, CPU 1× desktop och 2× mobil. 1440×1000 respektive 393×852. En kall och en varm laddning per sida. Detta är labbmätningar, inga fältvärden.

| Sidtyp | Desktop kall | Desktop varm | Mobil kall | Mobil varm |
|---|---:|---:|---:|---:|
| Startsida | 1.73 | 0.52 | 1.56 | 0.71 |
| Alla produkter | 2.69 | 0.71 | 1.31 | 0.99 |
| Alla Vapes | 1.57 | 0.69 | 2.03 | 0.81 |
| Magic Sauce-hubb | 2.68 | 0.67 | 2.59 | 0.77 |
| Magic Sauce Carts | 1.35 | 0.61 | 1.62 | 0.57 |
| Magic Sauce 2 ml | 1.75 | 0.91 | 1.73 | 0.90 |
| Magic Sauce 5 g | 2.12 | 1.08 | 1.78 | 0.84 |
| Bloggarkiv | 1.74 | 0.60 | 1.72 | 0.52 |
| THCA-guide | 1.16 | 0.62 | 0.93 | 0.62 |
| Bloggartikel | 1.09 | 0.56 | 1.05 | 0.49 |
| FAQ | 0.98 | 0.40 | 0.94 | 0.49 |
| Sökresultat | 1.11 | 0.57 | 1.56 | 0.59 |

Baslinjen omfattar nio sidtyper × två profiler × kall/varm cache, plus fyra sidtyper i strypt profil och tre Lyfted-sidtyper i båda profilerna. Slutkontrollen utökar med artikel, FAQ och sökresultat. Baslinjens första browserprofil hade Chromium headless-UA; slutkontrollen använder vanlig Chrome-UA. Därför används inte en enkel före/efter-subtraktion som kausalt snabbhetsbevis.

LCP kan registrera plattformens målning innan bootmasken släpper. Dessa rader markeras med `lcp_before_reveal` i CSV och ska inte presenteras som tid till användbar Theme 8. `visible_ms` och diagnostikens readyReason redovisas separat. TBT från en kort labbkörning är inte INP.

## Funktion och visuellt skydd

- Käll-CSS, home-CSS och kassans separata CSS är byte-identiska före/efter.
- Lokala kontroller vid 393/1440: meny, mobil sök inklusive träffar, seriefilter, 1/3/5-val, hemsidans hyllor efter scroll, paket till korg och vidare till kassa. Inga sidfel. Eget MS 3-pack 1 380 kr. Korgarna tömdes och verifierades tomma.
- Nätverkskontroll: absolut/relativ URL delar ett anrop, olika query-parametrar förblir separata och ett misslyckat anrop kan försöka igen. Test i `tools/cache-test.cjs`.
- Extern funktionskontroll med publicerad kod vid 393 och 1440 px: startsidans hyllor, seriefilter, paketval, rätt 3-pack i korg och kassa gick igenom utan sidfel. Båda testkorgarna tömdes och verifierades tomma. Mobilmeny och sök testades också. Se `data/functions-external.json`.

| Klick till observerad respons | Mobil 393 px | Desktop 1440 px |
|---|---:|---:|
| Meny öppnas | 13 ms | – |
| Sök öppnas | 22 ms | – |
| Sökträffar visas | 797 ms | – |
| Seriefilter uppdateras | 81 ms | 81 ms |
| Paketval markeras | 13 ms | 24 ms |
| Paket till korg, återkoppling | 812 ms | 754 ms |

En observation per interaktion i normalprofilen. Söktiden inkluderar avsiktlig väntan innan sökning och serversvar; köpåterkopplingen inkluderar nätverksanrop. Dessa mått är inte INP.
- Första automatiseringsprofilen med default HeadlessChrome-UA fick nya tomma varukorgar vid omläsning, även med den oförändrade basversionen. Med vanlig Chrome-UA fungerar korg och checkout. Det är en testbegränsning, inte ett verifierat nytt kundfel. Ingen köpkod ändrades för att dölja det.

## Prövade och förkastade ändringar

Senare hämtning av startsidans hyllor provades med samma reserverade layout. Sektionerna ligger nära första vyn, och A/B-körningarna gav ingen konsekvent förbättring. Försöket är borttaget. CSS, innehåll, sektioner och bildkvalitet reduceras inte för mätvärdets skull.

## Nästa största steg

1. **Nyehandel:** reducera/blockera inte första rendering med hela Foundation-bundlen. Undersök koddelning, defer/ordning och möjlighet att börja hämta temaresurser tidigare utan dubbel boot eller native-flash. Se `NYEHANDEL-UNDERLAG.md`.
2. **Kategoridata:** ett effektivt publikt kategori-/variantunderlag som ersätter HTML + product/state per basprodukt, med verkligt pris, lager och paginering. Ingen statisk lagercache som källa för köp.
3. **Loader-kandidat:** jämför parallell hämtning av nödvändiga CSS/JS mot dagens sekvens i isolerad browser. Installera endast efter faktisk vinst och separat godkännande av exakt adminändring.
4. **Native bildhämtning:** gamla native-slideshowbilder hämtas trots att Theme 8 visar andra resurser. Utred mallinställning/server-rendering innan någon bild eller fallback tas bort.

Ingen ny loader eller admininstallation behövdes för detta paket. Inga resursfel har maskerats med kortare boot-timeout. Nästa större steg kräver antingen plattformsstöd eller en separat, verifierad ändring av temats inladdning.

## Reproducera

Från worktree-roten med installerade npm-beroenden:

```sh
node theme8/review/performance-active-2026-12-09/tools/cache-test.cjs
node theme8/review/performance-active-2026-12-09/tools/measure.cjs final
node theme8/review/performance-active-2026-12-09/tools/measure.cjs slow routes=home,all,buds
```

Mätverktyget gör enbart publika läsningar och använder isolerade sessionskontexter. `PERF_OUTPUT` kan ange annan utdatamapp. Fulla waterfalls ligger i `data/`; kassans belopp och interaktionskontroller i funktionsfilen. Tidiga experiment och ogiltiga testkörningar ingår inte som slutbevis.
