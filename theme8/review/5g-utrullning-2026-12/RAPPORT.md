# 5 g-utrullning, pillerraden på Alla produkter, serie × format-mallen (2026-12-09)

Gren `feat/theme8-ms5g-pdp-pilot`, worktree `/Users/wahlberg/.codex/worktrees/hazey-ms5g-pdp`.
Ingen admin, inget lager, ingen kassa, ingen WooCommerce och ingen domän är ändrad. Theme 8 är inte aktiverat eller publicerat. Ingen order eller betalning är gjord, och alla testkorgar är tömda.

Status per steg står längst ned under "Lokalt / pushat / externt".

## 1. Täckningslista: aktuella 5 g-produkter

| Id | Namn | URL | Serie / tillverkare | Format | Mallstatus |
|---|---|---|---|---|---|
| 278 | Magic Sauce 50 % – 5g | /sv/products/magic-sauce-50-5g | Magic Sauce / Magic Farmers | Buds 13 + hasch 4 | Pilot (godkänd), oförändrad layout; labbtext och rekommendationsfilter justerade |
| 281 | 7 % Nano11 – 5g | /sv/products/nano11-5g | Nano-11 / Tatra Hemp | Buds 15 + hasch 1 | Ny innehållspost |
| 284 | D10 – 5g | /sv/products/d10-5g | D10 / Magic Farmers | Buds 4 + hasch 4 | Ny innehållspost |
| 287 | High Life – 5g | /sv/products/high-life-5g | Core (High Life) / Hero | Hasch 2 + buds 2 | Ny innehållspost |
| 148 | EL Gringo – Strawberry Shortcake – 5g | /sv/products/el-gringo-hash-strawberry-shortcake-5g | Core (El Gringo) / Hero | Hasch, en variant | Ny innehållspost, utan formatväljare och strainsektion |

**Undantag:**

| Id / slug | Skäl |
|---|---|
| 124 `h4cbd-buds-30-kusher-kush-magic-farmers-5-gram` | Äldre fristående produkt utan variantstruktur, slutsåld |
| 125 `hash-h4cbd-20-cbn-20-h-bomb-5-gram` | Samma skäl |
| 129 `cbn-buds-malibu-skittelz` | Samma skäl |
| 158 `hash-cbn-yellowstone-5-gram` | Samma skäl |
| 279/280, 282/283, 285/286, 288/289 | Blandbara paketartiklar. Köps via basens paketval och har ingen egen PDP |
| `ms50-5g-*-pack`, `nano11-buds-*-pack`, `high-life-5g-3/5-pack` (167, 170, 173, 174, 176, 179, 181, 184) | Gamla, icke blandbara paketartiklar |
| 229, 249 | Inte 5 g (1, 7 och 20 g) |
| Pre-rolls, vapes, THCaB | Utanför uppdraget. THCaB är inte återaktiverat |

**Per produkt:**
- Buds/Hasch-väljaren visas bara på 278, 281, 284 och 287, där båda formaten finns.
- Valfria sektioner utelämnas helt när underlag saknas:
  - ingen tillverkarsektion utanför MS;
  - ingen strainsektion på El Gringo;
  - inga tomma rubriker.
- Ingen Magic Farmers- eller Magic Sauce-text är kopierad till andra produkter.
- Full produktinformation innehåller basens egen text oförändrad.

## 2. Labbrapporter: lästa, inte bara länkade

| Produkt | Rapporter som används | Avläst |
|---|---|---|
| MS 278 | 7: Gorilla Cookies, Yoda Ice Cream, Tinky Winky, Samurai Jack ("Samourai Jack"), Khalifa Kush, Donny Burger, Crazy Dog | Provnamnet matchar strainen. Hemp flowers, Cannabis Analysis. 5 av 7 anger inget MS-värde |
| D10 284 | 8: Cosmic Trip, Porn Star OG, Skywalker OG, White Widow, Blue Diamond, Purple Storm, Rosinella, Silk Road | Alla matchar. Buds = Hemp Flowers ca 50 % D10, hasch = Hemp Extract ca 60 % D10 |
| High Life 287 | 2: Malaga Magic, Northern Lights | PharmaHemp, utan batchnummer. High Life nämns inte. Redovisar naturliga cannabinoider. Sidan säger exakt detta |
| Nano11 281 | 0 | Den gemensamma PDF:en (A14589, "DEST1") är ett namnlöst destillattest och används inte. Sidan säger att ingen rapport finns och hänvisar till kundservice vid frågor; den lovar inte att skicka rapporter |
| El Gringo 148 | 0 | Ingen rapport hittad |

**PDF:er som ligger på WordPress (hazey.se) och måste säkras före migreringen** (17 st, inga filer ändrade):

```
/wp-content/uploads/2025/06/COA_Gorilla-Cookies-50-MS_1160_F6D1R5Y1.pdf
/wp-content/uploads/2025/06/COA_Yoda-Ice-Cream-50-MS_1160_A7W3N6C4.pdf
/wp-content/uploads/2025/07/COA_Tinky-Winky-50-MS_1160_N2I7S7A1.pdf
/wp-content/uploads/2025/08/COA_Samourai-Jack-50-MS_1160_U8F7J3X6.pdf
/wp-content/uploads/2025/10/COA_Khalifa-Kush-50-MS_1160_I8Z6M0V2.pdf
/wp-content/uploads/2025/12/COA_Donny-Burger-50-MS_1160_R7S1Y8D4.pdf
/wp-content/uploads/2026/02/COA_Crazy-Dog-50-MS_1160_U1A3S8G7.pdf
/wp-content/uploads/2026/07/Malaga-Magic-Hash-CoA.pdf
/wp-content/uploads/2026/07/Northern-Lights-CoA.pdf
/wp-content/uploads/2026/08/COA_Cosmic-Trip-50-D10_1190_R8A0Z6V9.pdf
/wp-content/uploads/2026/08/COA_Porn-Star-OG-50-D10_1190_D7X9L1S8.pdf
/wp-content/uploads/2026/08/COA_Rosinella-60-D10_1190_M7L5P0D2.pdf
/wp-content/uploads/2026/08/COA_Silk-Road-60-D10_1194_U3S8V1L4.pdf
/wp-content/uploads/2026/08/COA_Skywalker-OG-50-D10_1190_U2M4T5N3.pdf
/wp-content/uploads/2026/09/COA_Blue-Diamond-60-D10_1194_T8Y0M7A3.pdf
/wp-content/uploads/2026/09/COA_Purple-Storm-60-D10_1194_D5M4I1N6.pdf
/wp-content/uploads/2026/09/COA_White-Widow-50-D10_1190_I3W6L1C2.pdf
```

## 3. Rekommendationer ("Upptäck fler …")

- Rubriken följer urvalet:
  - "Upptäck fler buds och hasch" på produkter med båda formaten;
  - "Upptäck mer hasch och buds" på El Gringo, med hasch först.
- Ett nytt opt-in-filter, `more.formats`, använder katalogens befintliga formatklassning (`HZ8.cardTypeOf`). Pre-rolls och isolat följer därför inte med under "buds och hasch".

## 4. Pillerraden på Alla produkter (mobil)

- Den extra vita snabbvalsraden är dold, bara på `/sv/categories/alla-produkter` (klassen `hz8-cat-portal`).
- Formatnavigeringen och "Filter & sortera" ligger kvar.
- Andra sidors snabbval och desktoplayouten är orörda (regeln gäller bara `.is-hidden-desktop`).
- Bilder: `bilder/alla-pillerrad-393-fore.webp` och `-efter.webp` (samt 768).

**Filtren i panelen:**
- Panelen innehåller Produkttyp (inklusive Refillvätska = "Alla Liquids"), Cannabinoid/serie (Magic Sauce, THCbA, Core, D10, Nano-11, THCV), Tillgänglighet och Sortera.
- Inte flyttade, med skäl:
  - "Bundles" är interna paketartiklar.
  - "THCX" och "THCbA" täcks redan av panelens Cannabinoid/serie.
  - "CBD" (en cannabinoid) och "Cookies" (ett varumärke) saknar en motsvarande dimension i panelen. Det kräver ett beslut om ett eget filter (se luckor).

**Räknaren, "167 produkter" mot "Sök bland 61 produkter":**
- Gridet och rubriken räknar ett kort per variant, utan paketartiklar: 167.
- Sökfältet räknade basprodukter: 61. Nyehandels egen räknare säger 63, inklusive paketartiklar.
- Sökfältet använder nu samma definition som gridet (`HZ8.variantCards.weight`, paket undantagna) och visar "Sök bland 167 produkter". Inget är hårdkodat.
- Tills variantexpansionen är klar står det "Sök bland produkterna".

## 5. Serie × format-mallen (tillägget)

| Fynd | Åtgärd |
|---|---|
| Carts: "Fler sätt att utforska Magic Sauce" ovanför korten och tomrum på desktop | Lågantalspanelen är borttagen. Samma produktlayout gäller oavsett antal. Tomt läge ("Inga produkter matchar") och slutsålda kort är oförändrade |
| Filtrera satt 4 px högre än I lager och sortering | Nyehandels `<li>` runt filterknappen hade 8 px bottenmarginal. Den är nollställd och listan centrerad. Alla tre har nu mittlinje 342 px och höjd 40 px vid 1440. Mobilens panel har enhetliga rader på 44 px |
| "Fortsätt i serien" upprepade formatnavigeringen som vita piller | Diskreta textlänkar med punktavskiljare, 44 px träffyta och synlig fokusring. Samma `<a href>`, alltså crawlbara |
| "Andra serier i Buds" saknade CBD och räknade basprodukter | Rubriken är "Utforska fler buds" ("Utforska mer hasch" osv.). Serierna kommer ur `HZ8.catalog`, cannabinoiddestinationerna (CBD Buds = `cbd-buds-1`, H4CBD Hasch = `h4cbd-hasch`) ur headerns befintliga CANNABINOIDER × FORMAT-data, med destinationens egen H1 som namn. Serie och cannabinoid är skilda källor. **Antal visas inte**: Nyehandels räknare är basprodukter, medan destinationssidan visar ett kort per variant. Destinationer med 0 produkter döljs som förut |
| Go Fast (Hash) under Buds, buds-pre-rolls under Hasch | Pre-roll-varianter med formatsuffix ("Go Fast (Hash)", "Crazy Dog (Buds)") får en sekundär `kind`. Den används bara när en buds- eller haschsida väljer varianter. Namnet och pre-roll-placeringen är oförändrade. Cachenyckeln är höjd (`state9:`), så att gamla sessionsdata inte ger läckan igen |

Herodesignen, produktkorten, katalogadmin, lager och kassa är inte ändrade.

Bilder: `bilder/sf-*-fore.webp` och `-efter.webp` (MS Buds, Carts och Hasch vid 393 och 1440, MS Buds även vid 768 och 1920), D10 Buds och Core Hasch, samt den mobila panelen.

## 6. Verifiering

Skript i den här mappen och i `../ms5g-pdp-pilot-2026-12/`. Loggar i `logs/`, rådata i `run/`.

**Lokal build injicerad i den riktiga previewn:**

| Test | 393 | 768 | 1440 | 1920 |
|---|---|---|---|---|
| PDP ×5 + 2 ml (`pdp.mjs`): 0 konsolfel, 0 sidledsscroll, inga tomma block | ✓ | ✓ | ✓ | ✓ |
| MS-kapiteltest (`kap.mjs`, 17 kontroller: flikar, tangentbord, fokus, contain-bilder, docs) | PASS | PASS | PASS | PASS |
| Köpdel (`ui-klart.mjs`), MS, Nano11, D10 och HL × kort / 1 st / blandat 3 / upprepat 5 / lagerspärr / flera paket | 24/24* | – | 24/24* | – |
| 2 ml oförändrad (pixeldiff, helsida) | 0 px | 951 px** | 0 px | 0 px |
| Serie × format (`sfnav.mjs`, MS Buds): direktladdning, 6 formatbyten, bakåt/framåt, I lager, sortering, ingen formatläcka, ingen lågpanel | PASS*** | PASS | PASS | PASS |
| Serie × format, andra serier (D10 Buds, Core Hasch, Nano-11 Buds) | – | – | PASS | – |
| Serie × format (`sf.mjs`): 5 rutter, 0 fel, 0 sidledsscroll | ✓ | ✓ | ✓ | ✓ |
| Alla produkter: pillerraden dold, räknarna 167/167 | ✓ | ✓ | desktop orörd | – |

\* Lagerspärren kunde bara testas på MS (Khalifa Kush, lager 2): ingen POST, tom korg, "bara 2 kvar i lager". Nano11, D10 och HL har just nu ingen strain med lager 1–4 (N/A, inte fel).

\** Swish-loggan i sidfoten laddas sent. Det är dynamiskt innehåll, inte en ändring.

\*** På mobil ligger I lager i panelen och testades inte i det här skriptet; sorteringen testades via panelen. I lager-filtret är verifierat vid 768–1920.

## 7. Innehållsluckor och tveksamma uppgifter

1. **D10:s produkttext** säger "Priset skiljer sig mellan strains", men alla strains kostar 595 kr. Texten står kvar under Full produktinformation och används inte i ny copy.
2. **El Gringos produkttext** har en rubrik med "semisyntetisk" (befintlig text). Begreppet är inte beslutat och används inte i ny copy.
3. **Nano11:** alla variantkort visar samma Tatra Hemp-bild (katalogdata).
4. **Labbrapporter saknas** för:
   - MS: 10 av 17 strains;
   - Nano11: alla;
   - High Life: buds;
   - El Gringo.
   
   High Life-rapporterna nämner inte High Life och saknar batchnummer. På Cannabis Analysis-rapporterna (MS, D10) är labbets adress i Ostrava densamma som beställarens adress. Det bör stämmas av med leverantören.
5. **Rekommendationskorten** bär ingen lagerinformation, så slutsålda produkter kan visas där.
6. **CBD och Cookies** saknar filterdimension i panelen på Alla produkter. Det kräver ett beslut om ett eget filter för cannabinoid eller varumärke.
7. **Serie × format på mobil:** panelen har I lager och Sortera, men inte Nyehandels egna filter (Filtrera). Det var likadant före ändringen, så det är ingen regression. Säg till om filtren ska in i panelen.
8. **M.S Vapes** (`m-s-vapes`) är en äldre, tom kategori, tom även i previewn före ändringen.

## Lokalt / pushat / externt

| Steg | Status |
|---|---|
| Lokalt testat (lokal build injicerad i previewn) | Allt i avsnitt 6 |
| Pushat | `dev` 30426d1 → **42f7a22** (fast-forward via 9d69bf7, ingen force). Avstämt med kassasessionen, som har bekräftat att kassans CSS från 42f7a22 är byte för byte identisk med den i admin |
| Publicerat | GitHub Pages `theme8/hazey-theme8.min.js` och `.css` innehåller 42f7a22 |
| **Verifierat i den externa previewn utan override** | Serie × format-navigering MS Buds vid 393/768/1440/1920 samt D10 Buds och Core Hasch vid 1440: PASS. Verktygsraden, mittlinje 342/342/342: ✓. PDP ×5 + 2 ml vid 4 bredder: 0 fel, 0 sidledsscroll, rätt flikar, docs och FAQ. Kapiteltestet vid 4 bredder: PASS. Köpdelen MS/Nano11/D10/HL vid 1440 och 393: alla PASS (lagerspärren N/A för Nano11/D10/HL, som ovan), 48/48 korgar tömda. Alla produkter: pillerraden dold, "Sök bland 167 produkter" |

Previewlänkar (inaktiva Theme 8):
- https://hazeyse.nyehandel.se/sv/products/magic-sauce-50-5g?preview=v9kzdmqz4w60l5n
- https://hazeyse.nyehandel.se/sv/products/nano11-5g?preview=v9kzdmqz4w60l5n
- https://hazeyse.nyehandel.se/sv/products/d10-5g?preview=v9kzdmqz4w60l5n
- https://hazeyse.nyehandel.se/sv/products/high-life-5g?preview=v9kzdmqz4w60l5n
- https://hazeyse.nyehandel.se/sv/products/el-gringo-hash-strawberry-shortcake-5g?preview=v9kzdmqz4w60l5n
- https://hazeyse.nyehandel.se/sv/categories/alla-produkter?preview=v9kzdmqz4w60l5n
- https://hazeyse.nyehandel.se/sv/categories/ms-buds?preview=v9kzdmqz4w60l5n (och ms-carts, ms-hash, d10-buds, high-life-hash)
