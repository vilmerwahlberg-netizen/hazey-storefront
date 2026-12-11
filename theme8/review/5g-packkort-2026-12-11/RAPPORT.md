# 5 g-paketkort (1 st / 3-pack / 5-pack): nulägeskontroll 2026-12-11

Uppdrag: ägaren såg paketkorten bara på Magic Sauce 5 g och ville ha samma
kort på övriga 5 g-familjer, med befintlig kod och befintliga paket.

Allt nedan är kontrollerat på den **levererade** sajten
https://hazeyse.nyehandel.se, Theme 8 aktivt, **utan `?preview=`, utan
pilotparameter och utan lokalt injicerad kod**. Varje laddning hade en egen
webbläsarsession. Ingen order, ingen betalning. Alla testkorgar är tömda.
Katalogadmin, lager, priser, kassa och WooCommerce är inte ändrade.

## Slutsats

**Ingen 5 g-familj med paket saknar korten i dag.** Magic Sauce, Nano-11,
D10 och High Life visar alla 1 st / 3-pack / 5-pack, både på basen och på
varje strainlänk (`/<bas>/<variant-id>`). Felet gick inte att återskapa, så
ingen produktionskod är ändrad. Det fanns inget fel att rätta, och en
parallell paketlösning behövdes inte.

| Familj | Bas / paket | Styck | 3-pack | 5-pack | Kort | Spara |
|---|---|---|---|---|---|---|
| Magic Sauce 50 % | 278 / 279, 280 | 495 | 1 380 | 2 200 | Ja | 105 / 275 kr |
| Nano-11 7 % | 281 / 282, 283 | 595 | 1 680 | 2 700 | Ja | 105 / 275 kr |
| D10 | 284 / 285, 286 | 595 | 1 660 | 2 645 | Ja | 125 / 330 kr |
| High Life | 287 / 288, 289 | hasch 590, buds 675 | 1 657 | 2 673 | Ja | Visas inte (olika styckpris) |

Priserna är lästa live ur `product/state` och är oförändrade.

## Varför korten visas, och varför ägaren kan ha sett något annat

Korten styrs av en gemensam funktion: `85-pdp-pilot.js` (`loadPackages` →
`renderUpsells`) tillsammans med tabellen i `03c-package-table.js`. Tabellen
innehåller redan alla fyra baserna 278, 281, 284 och 287.

Ett kort visas när tre villkor är uppfyllda:
1. Paketartikeln är `is_package` med köpbar variant och pris.
2. Paketsidan serverrenderar exakt N olåsta rader av basprodukten.
3. Platserna kan fyllas ur verkligt lager.

Alla tre stämmer i dag för samtliga åtta paketartiklar 279–289. Pivotraderna
är 61–92: rätt bas, olåsta och antal 1.

Möjliga förklaringar till ägarens observation (ingen av dem är bevisad):
- **Sen inläsning:** korten byggs efter två extra förfrågningar per paket.
  De kommer 0,5–0,8 s efter köpdelen, cirka 3 s på strypt 4G. Köpdelen
  själv tog 4–37 s att visas i testerna, och det gäller sajten generellt,
  inte en viss familj.
- **Inget omförsök:** om någon av förfrågningarna (paketets `product/state`
  eller paketsidans HTML) misslyckas tillfälligt försvinner det paketet tyst
  tills sidan laddas om. Det inträffade inte i någon kontrollerad laddning:
  alla förfrågningar svarade 200 i 20 av 20 upprepade laddningar. Det är ändå
  den enda kodväg som kan ge "inga kort", och den drabbar alla familjer lika.
- **Fliklokal avstängning:** `?hz8-pkg-pilot=0` stänger av korten för fliken
  (sessionStorage), till exempel efter felsökning.
- **Två gamla Magic Sauce-länkar** i katalogen (`magic-sauce-buds-yoda-ice-cream-5-gram`,
  `magic-sauce-hash-kitkat-5g`) går via 301 till kategorisidor och visar
  därför inga kort. Det är omdirigeringsfrågan i `../5g-overgang-2026-12-09`.

## Inventering av övriga 5 g-produkter

| Produkt | Läge | Åtgärd |
|---|---|---|
| El Gringo 148 (egen blend, inte High Life) | Aktiv, 52 st, inga paketartiklar | Orörd. Ska inte blandas med High Life |
| Gamla fasta paket 167, 170, 173 (MS), 174, 176 (HL), 179, 181, 184 (Nano) | `is_package=false`, lager 0, ej köpbara, nås fortfarande via direktadress | Orörda (katalogadmin). Kan avpubliceras, se ADMIN-listan |
| H4CBD Kusher Kush 124, H4CBD+CBN H-Bomb 125, CBN+ Yellowstone 158 | Enstaka produkter, lager 0, inga paket | Orörda. Saknar paketprodukter |
| De 45 gamla fristående 5 g-produkterna | Inaktiva, 301 | Orörda |

## Testresultat (`ui-klart.mjs`, HZ8_NOPREVIEW=1)

Sex scenarier per familj: kort, 1 st, blandat 3-pack, upprepat 5-pack,
lagerspärr och flera paket. Scenariot "flera paket" kontrollerar också
summan i Nyehandels kassa.

| Familj | 393 | 768 | 1440 | 1920 |
|---|---|---|---|---|
| Magic Sauce 5 g | 5 P, 1 F* | 6 P | 6 P | 6 P |
| Nano-11 5 g | 5 P, 1 N/A | 5 P, 1 N/A | 5 P, 1 N/A | 5 P, 1 N/A |
| D10 5 g | 4 P, 1 F*, 1 N/A | 5 P, 1 N/A | 5 P, 1 N/A | 5 P, 1 N/A |
| High Life 5 g | 5 P, 1 N/A | 5 P, 1 N/A | 5 P, 1 N/A | 5 P, 1 N/A |
| MS 3.0 2 ml (regression) | 6 P | 6 P | 6 P | 6 P |

Totalt 111 godkända, 12 N/A och 2 underkända. Alla 120 testkorgar är tömda.

\* De två underkända vid 393 gick inte att återskapa:
- **ms-blandat3:** 3-packskortet kom inte inom 30 s när två testwebbläsare
  körde samtidigt.
- **d10-kort:** en tillfällig sidledsscroll.

Båda godkändes i två omkörningar var (`run-omtest/`). Vid ny mätning är
sidans bredd 393 px på alla fyra sidor i kortläge och med 3- och 5-pack
valt. Bildslidern är bredare men klipps i sin egen behållare, likadant på
alla familjer.

Detaljer:
- **Blandat buds och hasch** i samma paket är provat på MS (Yoda + KitKat +
  John Lemon), Nano-11 (Critical Berries + Zkittlez Mousse + Orange Zkittlez)
  och D10 (Porn Star OG + Purple Storm + Rosinella). Varukorg, minikorg och
  kassa visar rätt familj, strains, antal och pris.
- **High Life:** alla buds är slutsålda, så blandning av buds och hasch kunde
  inte provas. Det är **ej verifierat**. Bara hasch blandades: Northern Lights
  + Malaga Magic.
- **Samma strain flera gånger:** godkänt i alla familjer, till exempel
  Critical Berries × 2 och Porn Star OG × 3.
- **Slutsålda strains** syns spärrade och är aldrig förvalda. Kontrollerat i
  scenariot "kort" (`slut`).
- **Lagerspärren:** godkänd på MS (Khalifa Kush, lager 2) vid alla bredder:
  ingen POST och tom korg. För Nano-11, D10 och High Life finns ingen strain
  med lager 1–4, så spärren är **ej verifierad** där (N/A, inte fel).
- **Ingångar:** `entries.mjs` gick igenom startsidan, Alla produkter,
  Buds, Hasch, alla serie × format-sidor och sök. Alla 64 länkade baser och
  strainlänkar för de fyra familjerna visade tre kort.
- **Upprepade laddningar:** `repeat.mjs` gav 20 av 20 med tre kort, utan
  dubbla kort och utan sidledsscroll. Alla 140 förfrågningar till `product/state` och paketsidorna svarade 200.

## Öppna frågor

1. **[Löst 2026-12-11]** Ägaren beslutade 695 kr för all Hero 5 g; se `../hero-5g-pris-2026-12-11/RAPPORT.md`. Ursprunglig fråga: **High Life blandar styckpris** (hasch 590, buds 675) under ett fast
   paketpris. Paketen aktiverades vid övergången 2026-12-09 ("High Life
   skulle tas med"), men det finns inget dokumenterat godkännande av just
   blandade styckpris i ett fast pris.
   - Koden visar därför ingen "Spara".
   - I dag är buds slutsålda, så alla paket består i praktiken av hasch à 590.
   - **Beslut behövs** innan buds kommer tillbaka i lager: behåll, sätt samma
     styckpris eller spärra buds i paketet. Inget är ändrat.
2. **Inget omförsök vid tillfälligt fel** (se ovan). Om ägaren fortfarande
   ser saknade kort kan ett enda omförsök per paketförfrågan läggas i
   `loadPackages`. Det är en liten, gemensam ändring, men den har inte gjorts
   utan reproducerat fel.
3. Gamla fasta paket 167–184 och de två gamla MS-länkarna: avpublicering och
   301 är adminarbete, som tidigare listat.

## Filer

- `probe.mjs`, `entries.mjs`, `timing.mjs`, `repeat.mjs`, `overflow.mjs`:
  skrivskyddade kontroller. `run/*.json` innehåller rådata.
- `ui-klart.mjs`: kopia av `../5g-overgang-2026-12-09/ui-klart.mjs` mot
  harness med `HZ8_NOPREVIEW` och utan `?hz8-pkg-pilot=1`.
  - `logs/ui-*.log`, `run/runs/*.json` och `run-omtest/runs/*.json`
    innehåller resultaten.
  - Bilderna i `run/shots/` är WebP och committas inte.
- `bilder/*-nulage-{1st,3pack}-{393,1440}.webp`: köpdelen på MS, Nano-11,
  D10, High Life och MS 2 ml. Eftersom ingen kod ändrades finns ingen
  efter-bild; nulägesbilderna gäller både före och efter.
