# Startsidan runda 3: kompositionskorrigering av FAQ → Guider → nyhetsbrev (2026-12-04)

Allt är gjort i den lokala arbetskopian. Ingen commit, push, temaaktivering eller adminändring.
- Backup av runda 2: `before/` (bygge, loader och källfiler) plus `before/round2-vs-HEAD.diff`.
- Diff mot runda 2: `round3.diff`.

## Bilder (`compare/`)
- `compare-393.png`, `compare-1440.png`, `compare-1920.png`: referens → runda 2 → runda 3, i samma skala.
- `compare-320-430.png`: mobilens ytterlägen.
- `closeup-guide-cards.png`, `closeup-newsletter.png`: närbilder.
- `image-candidates.png`: bildkandidaterna (referens, runda 2, runda 3) i kortens utsnitt.
- Kontaktark över alla granskade bilder: `cand/all-candidates.png`.

## Mätning (`measure-before.json` = runda 2, `measure-after.json` = runda 3)
Referensen är mätt i facit. Desktopfacit är 724 px brett och omräknat ×1,99 till 1440.

| Mobil 393 | Referens | Runda 2 | Runda 3 |
|---|---|---|---|
| FAQ, rubrik → sista länk/rad | ~155 (4 rader à 28 px) | 355 | 345 (5 rader à 44 px + länkrad) |
| FAQ → guiderubrik | ~20 | 36 | 30 |
| Guidekort b × h | 294 × 120 | 307 × 346 | **314 × 172** |
| Bild i kortet / andel | högra ~55 %, tonad | 305 × 171 överst / 0,49 | 125 × 170 till höger, tonad / 0,39 |
| Nyhetsbrev | ~80 | 197 | **148** |
| Kapitel (FAQ-rubrik → footer) | ~476 | 1103 | **817** |

| Desktop 1440 | Referens | Runda 2 | Runda 3 |
|---|---|---|---|
| FAQ-höjd | ~183 (4 rader) | 334 | 246 (5 rader à 48 px) |
| FAQ → guider | ~47 | 152 | **52** |
| Guidekort b × h | 440 × 325 | 431 × 397 | **427 × 343** |
| Bildhöjd / andel | 163 / ~0,50 | 214 / 0,54 | 160 / 0,44 |
| Mellanrum kort / kort → nyhetsbrev | 32 / 38 | 24 / 44 | 32 / 38 |
| Nyhetsbrev / → footer | ~92 / 30 | 118 / 48 | **95 / 32** |
| Kapitel | ~734 | 992 | **802** |

Vid 1920 är kapitlet 1082 → 862 och nyhetsbrevet 129 → 95. Vid 430 är nyhetsbrevet 133 och kortet 346 × 172. Vid 320 är nyhetsbrevet 214, med fält och knapp staplade, och kortet 251 × 172.

**Färg- och ljuspunkter vid 1440, referens → runda 2 → runda 3:**
- FAQ-bakgrund: #fde5cb / #f9dcbe → #efe2cc → #f2d8ba
- Ljusfläck mellan FAQ och kort: #f3d3b0 → #efe2cd → #f5d9b9
- Guidebakgrund mot kanten: #f8dbbc → #efe2cd → #eecfab
- Kortyta: #ebcca4 (tonad) → #fbf6ec (vit) → #fcecd7
- Nyhetsbrevsyta: #eccba1 → #f9f3e6 → #fae9d2
- Ovanför footern: #f0ceab → #efe2cd → #f5d9b9

Mobil 393: FAQ #f0e2ce → #f5dabb, kort #fbf6ec → #fcf0dd, nyhetsbrev #f9f3e6 → #fae9d2.

## Ändrat
- **Kapitlets ljus** (62-guides-newsletter.css, bara kapitlets lokala tokens)
  - Basen är varm persika/honung, #f5d9b9, samplad ur facit, i stället för den grå sanden #efe2cd.
  - Ett riktat solljus faller över FAQ:s rubrikspalt och mitt över korten. En svag varm skugga ligger mot ytterkanterna.
  - Bladskuggor (befintlig `leaf-shadow-1600`) i vänster rubrikspalt och i högerkanten löper över skarvarna.
  - Varje ljusellips slutar inom sin sektion, så det blir inga synliga skarvar mellan FAQ, guider och nyhetsbrev.
  - Inga mörka överlägg på text: all text har minst 5,8:1 mot uppmätt yta.
  - Globala tokens är orörda.
- **FAQ, desktop:**
  - "Alla vanliga frågor" och kundtjänstraden ligger i vänsterspalten under rubriken, så tomrummet där är fyllt.
  - Listan står ensam till höger, med rader på 48 px.
  - Mobilraderna är 44 px.
- **Guider, desktop:**
  - Rubrikspalten är toppjusterad mot korten.
  - Korten är ljusa och glasartade, med tunn ljus kant, mjuk kontaktskugga och infälld bild på 160 px.
  - Texten är begränsad till två rader.
  - Gapet till FAQ är 152 → 52 px.
- **Guider, mobil:**
  - Låga liggande kort på 172 px: text och CTA till vänster, bilden till höger, mjukt tonad in i kortytan.
  - Svepbara; nästa kort syns 55 px. Ingen prickrad.
  - Rubrik, ingress och kort ligger tätare.
- **Bilder** (nya utsnitt i `theme8/assets/home-guides-2026-12/`, med README):
  - `guide-botanical-860.webp`, ur `knowledge-thcb/umbel-coast-1774.webp`: torkad flockblomma i gyllene kvällsljus. Används på artikelkortet.
  - `guide-coast-860.webp`, ur `category-vapes-sunset-v4-1920.webp`: varm kust i solnedgång. Används på kunskapsbankens kort.
  - Båda är produktfria, med medelluminans 170/167 och liknande färgtemperatur.
  - De är illustrativa stämningsbilder, inte artikelns omslag.
- **Nyhetsbrev:**
  - En låg, lysande remsa: halvgenomskinlig varm yta, tunn ljus kant och diskret skugga.
  - Stämpeln "10 %" är ersatt av en kuvertikon. Erbjudandet står i rubriken och på knappen.
  - Knappen är koppar #b8571a: vit text 4,76:1 (före 3,63:1).
  - På mobil göms "– utan onödigt brus" i ingressen, så att förklaringen ryms på en rad.
- **Oförändrat:**
  - Fem riktiga frågor och svar, samma länkar.
  - Ett verifierat artikelkort och samlingskortet, märkt "Samlingssida".
  - Ingen fade till footern.
  - Footerns HTML och sektionerna ovanför.

## Kontroller (`verify3.json` och separata kontroller)
- **Bredd och fel:** ingen sidledsscroll vid 320, 393, 430, 1440 eller 1920. 0 konsol- och sidfel. Ingen sticky-etikett.
- **FAQ:** öppnas och stängs med klick, Enter och Space.
- **Tangentbord:** ordningen är frågor → länkar → artikel → kunskapsbank → fält → knapp → integritetspolicy → footer, med fokusring på varje stopp.
  - Vid 393 rapporterade verify att korten var "utanför vyn". Det mättes 140 ms efter Tab, medan sidan fortfarande rullade.
  - Kontrollerat separat efter 400 ms: båda korten är helt i vyn med synlig ring (`shots/focus3-*.png`).
- **Länkar och klick:**
  - Alla länkar svarar 200, och Hej@hazey.se är en mailto.
  - Ett klick på bilden går till kortets länk.
- **Svep:** testat med en riktig touchgest. Raden snäpper till kort 2.
- **Kant mot footern:** basfärgen ligger kvar till sista pixeln; oliv #323d25 börjar direkt, vid alla fem bredder.
- **Nyhetsbrev (UI-tillstånd):**
  - Tomt fält och ogiltig adress ger fel med `aria-invalid` och fokus i fältet. Felet försvinner när adressen blir giltig.
  - En giltig adress ger info-läget. Ingen förfrågan skickade adressen.
  - Anmälan är **inte** ansluten (se `NYHETSBREV-KRAV.md`).
- **Reduced motion:** övergångarna är avstängda och FAQ:n fungerar.
- **Oförändrat ovanför FAQ:**
  - Footerns HTML är identisk.
  - I verify-körningen fanns en pixeldiff i Trustpilot-glaskortet vid 1440 (dynamiskt). När widgeten har laddats är diffen 0 px, både före mot efter och före mot före.
  - Vid 393 är diffen 128 px i hero och bästsäljare, också dynamiskt.

## Kvarvarande skillnader mot facit
- **Mobilens FAQ** är 345 mot ~155 px. Facit har fyra rader på 28 px; vi har fem riktiga frågor med 44 px tryckyta, och längsta frågan bryts i två rader.
- **Mobilens nyhetsbrev** är 148 mot målet 115–145. Orsaken är samtyckesraden på 11,5 px, som behöver två rader vid 393. Förkortas inte, eftersom det är samtyckestext.
- **Mobilkorten** är 172 mot 120 px, inom målet 160–190 med läsbar text.
- **Bildsnitt:** facits kortbilder visar cannabisblomma och palmer. Våra är en flockblomma och en kust. Inga produkter och inget påstående om att bilden är artikelns omslag.
- **Innehåll:**
  - Två artiklar i facit; vi har en artikel plus samlingssidan.
  - Ingen etikettbricka på bilden, inget "(75)" och ingen olivknapp i rubrikspalten. Samlingskortet bär olivknappen.
- **Färg:** desktop är fortfarande något ljusare och mindre mättat än facit. Facits skuggor går ned till #eac39e; vi stannar vid ungefär #eecfab för att hålla texten läsbar.
- **Övergången omdömen → FAQ** har kvar en ljusare zon på ungefär 30 px. Det är sidans gemensamma bakgrund (#eee0cc) som syns under omdömenas egen nedre toning. Den ligger utanför kapitlet och är inte ändrad.
- **Mobilens footer** är oförändrad (dragspel). Facit har tre spalter.
