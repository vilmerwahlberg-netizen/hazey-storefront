# Magic Sauce 5 g: PDP-pilot med 2 ml-mallen (2026-12-09)

Gren `feat/theme8-ms5g-pdp-pilot` i `/Users/wahlberg/.codex/worktrees/hazey-ms5g-pdp`, från `origin/dev`.
- **Inte pushat.** Ingen admin, inget lager, ingen kassa och inget tema är ändrat. Theme 8 är fortfarande inaktivt och WooCommerce är orört.
- Ingen order eller betalning är gjord, och alla testkorgar är tömda.
- **Piloten väntar på visuellt godkännande** innan push och innan Nano-11, D10 eller High Life får samma behandling.

## Vad som är gjort

En innehållspost för produkt 278 i `85c-pdp-content.js` slår på samma kapitelmall som Magic Sauce 2 ml (`85d-pdp-chapters.js` med stilarna 85c/85e/85f/85g/85h). Ingen parallell PDP är byggd.

Mallen fick några tillägg. Alla är opt-in per innehållspost och påverkar inga befintliga sidor:

| Tillägg | Var | Används av |
|---|---|---|
| `strains.formats`: flikarna Alla / Buds / Hasch med antal, formatetikett på varje kort, och buds före hasch i "Alla" | 85d + nya `85i-pdp-formats.css` | 278 |
| `analysis.docs`: en egen lista med labbrapporter. Används bara när produkttexten saknar rapporter, och bara för strains som finns bland varianterna | 85d | 278 |
| `chapter.blocks`: författade stycken med live-data (strains, format, pris, paket) | 85d | 278 |
| `chapter.specsCol`, `specsLive`: specifikationsrader ur live-data när produkttexten inte har några | 85d | 278 |
| Nya fält: `{formatcount}`, `{allbyformat}`, `{unitline}`, `{packprices}`, `{packlist}`. Med `{?fält}` är ett fält frivilligt | 85d | 278 |
| Ikonerna `bud` och `scale`. Viktikonen används automatiskt för gram, i stället för vapens droppe | 85d | 278 |
| Mobilens fasta köprad: bara strainnamnet ("Yoda Ice Cream" i stället för "Buds – Yoda Ice Cream"), och knappen på en rad | 85-pdp-pilot.js (bara författade sidor med formatprefix) + 85i (bara sidor med formatväljare) | 278 |

Sidan har nu följande delar:
- **Pappersintro:** "Vad är Magic Sauce 50 %?". Ett kort svar med live-fakta (Magic Farmers, 17 strains, 13 buds och 4 hasch, tre exempel), och fyra faktaikoner: Buds och hasch · 5 g · Magic Farmers · 17 strains.
- **Strains och analys:**
  - Alla 17 varianter med egen påsbild, formatetikett (BUDS i oliv, HASCH i terrakotta) och lagerstatus.
  - Formatflikarna Alla 17 · Buds 13 · Hasch 4.
  - Ett klick väljer strainen i köpdelen. Slutsålda strains går inte att välja.
  - Bredvid finns ytan med labbrapporter. Den förklarar uttryckligen vilka strains som saknar egen rapport.
- **Om Magic Sauce 50 % – 5 g:**
  - "Buds och hasch i samma serie", "Så fungerar blandpaketen" och "Om Magic Farmers".
  - Samma stämningsbild som 2 ml (känt ursprung, ingen produkt i bild).
  - Specifikationer: Format, Tillverkare, Vikt, Paket och Strains.
  - Full produktinformation innehåller basens egen text oförändrad.
- **Vanliga frågor (7):**
  - vilka strains;
  - buds jämfört med hasch;
  - blanda i paket;
  - samma strain flera gånger;
  - vilket paket;
  - labbrapporter;
  - leverans och retur.
  
  Alla svar har stöd i live-data eller i verifierad köplogik. Vapefrågorna är borttagna.
- **Upptäck fler buds och hasch:** produktkort ur Alla buds och Allt hasch, Magic Farmers först. Paketartiklar och den egna produkten är bortfiltrerade.
- **Relaterade kategorier och kundservice:** samma noder som på 2 ml.
- **Köpdelens trygghetsrad:** "Leverans och villkor" i stället för fraktgränsen, som på alla författade PDP:er.

Köpdelen är inte ändrad, utom köpradens text på mobil. Variantlänkar, verkligt lager, priser, 1 st / 3-pack / 5-pack, blandning av buds och hasch inom serien och lagerspärren fungerar som förut.

## Verifiering (lokal build mot riktiga Theme 8-previewn, utan push)

Skript finns i den här mappen, loggar i `logs/`, rådata i `run/` och jämförelseblad i `compare/`.

| Test | 393 | 768 | 1440 | 1920 |
|---|---|---|---|---|
| Kapiteltest (`kap.mjs`, 17 kontroller) | PASS | PASS | PASS | PASS |
| Köpdel (`ui-klart.mjs`, 6 scenarier) | 6/6 | 6/6 | 6/6 | 6/6 |
| Sidledsscroll (5 g och 2 ml) | 0 | 0 | 0 | 0 |
| 2 ml oförändrad (pixeldiff, helsida, preview mot lokal) | 0 px | 0 px | 0 px | 985 px (0,01 %)* |

\* Avvikelsen ligger i första skärmen och kommer och går mellan körningar (0 px i en tidigare körning). Det är dynamiskt innehåll vid sidladdning, inte en ändring i 2 ml.

**Kapiteltestet kontrollerar:**
- Flikarna stämmer mot de riktiga varianterna.
- Alla 17 varianter visas med rätt format och lager, och inga strains från andra serier finns med.
- Hasch-fliken visar bara de 4 haschvarianterna.
- Ett klick på KitKat ger variant-URL `/492`, och köpdelen visar "KitKat · Hasch · I lager".
- En slutsåld hasch (Charas) går inte att välja.
- Tangentbord: Enter på Buds-fliken fungerar, och pil höger byter grupp (4–6) med fokus på rätt kort.
- Påsbilderna visas med `object-fit: contain`, utan beskärning eller förvrängning.
- Alla 7 labbrapporter pekar på hazey.se-PDF:er och öppnas i ny flik.
- 7 FAQ-svar och 3 block är fyllda.
- Inga vapeord (engångsvape, ml, puffs) förekommer.
- Sidan har en H1 och inga konsolfel.

**Köptesterna kontrollerar:**
- **Kort:** pris, "Spara" och lagerspärr per paket. Valen innehåller bara strains från den egna serien.
- **1 st:** basvarianten läggs i korgen.
- **Blandat 3-pack:** Yoda (buds), KitKat (hasch) och John Lemon (buds) ger 1 380 kr, en korgrad och rätt strains i minikorgen.
- **Upprepat 5-pack:** Yoda × 2 inom lagret ger 2 200 kr.
- **Lagerspärr:** Khalifa Kush × 3 när lagret är 2 skickar ingen POST, korgen är tom och sidan visar "bara 2 kvar i lager".
- **Flera paket:** 3-pack + 5-pack ger 3 580 kr i korg, minikorg och kassa.

Ingen order lades och alla korgar är tömda.

## Innehållsluckor (kräver underlag eller beslut)

1. **Labbrapporter för 10 av 17 strains saknas:** London Lobster, Grape Gasoline, John Lemon, La Chupacabra, Dubai Chocolate, KitKat, Kowa Bunga, Titty Sprinkles, Charas och Marrakesh Dream. Ingen haschstrain har en egen rapport.
   - De gamla Woo-texterna länkade till **fel strains rapport** för flera av dem. Exempel: La Chupacabra och Titty Sprinkles pekade på Samurai Jacks rapport, och Grape Gasoline, Kowa Bunga, London Lobster och John Lemon på Tinky Winkys. Den kopplingen är **inte** återanvänd.
2. **De 7 rapporterna:** deras innehåll (datum, batch, buds/hasch, värden) är inte granskat. Urvalet bygger på filnamn och HTTP 200.
   - Filerna ligger på hazey.se (WordPress). Om Woo-sajten stängs försvinner länkarna, så de bör flyttas till Nyehandel eller en egen lagringsplats.
3. **Basens produkttext i Nyehandel är två meningar.**
   - Den saknar specifikationsrader, förvaringsråd och tillverkartext.
   - De gamla texterna har förvaringsråd ("mörkt, rumstemperatur, försluten förpackning") och sammansättningsuppgifter som "50 % MS | 10,1 % CBD | 0,18 % THC". De är inte använda: förvaring är ogranskad, och sammansättning, laglighet, testning och ursprung är flaggade på 2 ml (faktagranskning).
4. **Kundomdömen:** basen har inga. Omdömena ligger kvar på de gamla, inaktiva produkterna (Woo: Yoda 7, Gorilla 8, Samurai 9 med flera). Modulen syns inte förrän riktiga omdömen finns på 278.
5. **Upptäck fler:** karusellen visar riktiga katalogkort. Några produktbilder har hazey.se-vattenstämpel och kategorier med blandade namn ("Blommor – CBN 10 % – …"). Det är katalogdata, inte mallen.
6. **Tillverkartexten** är medvetet kort ("kommer från Magic Farmers" + länk). Den behöver godkänd copy om den ska bli längre.
7. **Stämningsbilden** är samma kustbild som på 2 ml. Någon 5 g-specifik bild finns inte, och ingen ny rasterbild är skapad.

## Kvar före push och utrullning

- Visuellt godkännande av den här piloten.
- Grenen är rebaserad på `origin/dev` 8085f92. Därefter: push, väntan på Pages och kontroll i den externa previewn utan lokal override.
- Nano-11, D10 och High Life får varsin egen innehållspost i ett senare steg. Mallens tillägg är generiska, men copy, labbrapporter och luckor måste göras per serie.
