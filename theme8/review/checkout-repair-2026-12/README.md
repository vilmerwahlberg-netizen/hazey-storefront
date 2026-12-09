# Kassareparation 2026-12-09: John Henric-riktningen, färdigställd

Branch `fix/theme8-checkout-repair-2026-12` (worktree
`/Users/wahlberg/.codex/worktrees/hazey-checkout-repair`), från `origin/dev` 2c0540e.
**Uppdatering 2026-12-09 eftermiddag: pushad till dev (8085f92), kassa-CSS:en
installerad i Theme 8:s CSS-fält (sparad, inte publicerad) och nyhetsbrevets förval
avstängt — se `INSTALLATION.md`.** Bilder märkta KANDIDAT är lokal CSS som
injicerats i webbläsaren; bilder `live-*` är den installerade previewn utan injektion.

Godkänd referens: `/Users/wahlberg/HZY/checkout-johnhenric-hazey-2026-11-12/`
(renderad lokalt vid samma bredder → `shots/ref-*`).

## 1. Orsaken till skillnaden mot användarens bilder

Reproducerat utan injektion (`route-diagnosis.mjs`, `runs/route-diagnosis-*.json`,
`compare/cause-393.png`, `compare/cause-1440.png`):

- Theme 8-PDP (`…?preview=v9kzdmqz4w60l5n`) → köpknapp → varukorgens
  **"Till Kassan"** → slutlig URL `https://hazeyse.nyehandel.se/sv/checkout`
  **utan** `?preview=`. Knappen är en Vue-`<button>` utan href, så Theme 8:s
  länkpropagering (`01-preview-links.js`) gäller inte för den.
- Kassan renderas då med det **publicerade temats** CSS-fält (265 KB,
  Roboto/Nunito, 20,8 px-rubriker, 16 px fraktetikett, stora fält). Det
  stämmer med användarens bilder.
- Direktlänken `…/sv/checkout?preview=…` i samma session ger Theme 8:s fält
  (74 KB) med John Henric-blocket. Preview sparas inte i sessionen: även
  `/sv/checkout` utan parameter efter ett direktbesök visar det publicerade temat.
- **Theme 8:s CSS-fält innehåller redan nuvarande kassastyling**: regel för
  regel lika med `dist/theme8/hazey-theme8-checkout.css` från `origin/dev`
  (whitespace normaliserat). Undantaget är 56 genererade paketregler för
  de nya 5g-blandpaketen, som tillkommit i paket-tabellen efter inklistringen
  (`field-capture.mjs`). README-uppgiften om att kassan "inte är inklistrad"
  är inaktuell.

**Åtgärd:** `theme8/js/84-cart.js`. I preview, och bara där, går "Till Kassan"
till `/<språk>/checkout?preview=<samma token>`. Spärren mot gammal summa
(`busy`) gäller som förut. Utan preview-token ändras ingenting. Verifierat
med lokal build på PDP:n (`route-fix.mjs`): 393 klick och 1440 Enter ger
`/sv/checkout?preview=v9kzdmqz4w60l5n` med John Henric-stylingen. Kräver
push till dev (Theme 8:s loader) för att gälla i den riktiga previewn.

## 2. Vad som korrigerats (`theme8/css/86-checkout.css`, ägande fil)

Uppmätt med computed styles före/efter (`runs/measure-before-cand-*.json`) och
mot referensen (`runs/reference.json`). Typsnitt, rubrikstorlekar och
huvudrytm låg redan på referensen och är oförändrade.

| | Före (installerat) | Kandidat |
|---|---|---|
| Land/kundtyp: etikett | 10,5 px, 7 px *till höger* om värdet (Bulmas `.placeholder`-padding) | 11 px, samma vänsterkant som värdet (13 px), ellips vid trång bredd |
| Land/kundtyp: värde | 13 px/600 | 14 px/600 desktop, **16 px på pekskärm** (ingen iOS-zoom vid fokus) |
| Flagga | i en 23 px hög radbox, inte på värdets rad | centrerad på värdets rad |
| Pil (kundtyp) | Bulmas chevron, 12 px med 3 px linje | 7 px, 1,5 px linje, centrerad på värdets rad |
| Fraktrad | radio 20 px (plattformsregel vann), titel 13,5/700, pris 13,5 | radio 18 px, titel 14/600, pris 14/700 centrerat; en enda ram, inga inre ramar |
| Varurad: radsumma | 6–8 px under antalsraden; på mobil hade pekskärmsregeln ingen verkan | på antalsradens mittlinje (0 px avvikelse, alla rader, alla bredder) |
| Totalbelopp | 400 | 500 (tydligast bland beloppen, som i referensen) |
| Rabattkod | platshållare indragen ca 9 px och för högt; fält 15 px | platshållare i fältets vänsterkant och höjd; 16 px på pekskärm |
| Betalning → Kustom | rubrik direkt följd av ramen | undertext i samma mönster som "Leverans": "Kontaktuppgifter, adress och betalsätt fyller du i nedan hos Kustom. Köpet slutförs när du trycker på Betala köp." (utanför h2, rubrikens namn är fortfarande "Betalning") |

Höjder och textstorlekar för fält och antalsrad styrs av variabler på `body`
(`--co-qty`, `--co-field-fs`, `--co-sel-top`, `--co-sel-lh`), som pekskärmsblocket
skriver över. Inga staplade överstyrningar och inga globala typografiregler.
`!important` används bara där en konkurrerande plattformsregel är uppmätt.

## 3. Kräver admin eller leverantör (inget är gjort)

1. **Klistra in ny kassa-CSS** i Theme 8:s CSS-fält (ersätt kassablocket,
   spara, publicera inte), efter granskning. Se `theme8/blocks/CHECKOUT.md`
   "Aktivera". Samordna med Claude 1, eftersom bygget också tar med 5g-paketens
   genererade rader ur paket-tabellen.
2. **Nyhetsbrevet** är förbockat → konkret instruktion: `NYHETSBREV-ADMIN.md`.
3. **Kustom Test Mode / "Test Shop"**: oförändrat och synligt. Produktionsnycklar,
   handlarnamn, villkorslänk och betalsätt sätts i Kustom/Nyehandel.
4. **Kustoms utseende inuti ramen**: kan inte styras med Theme 8-CSS
   (tredjepartsram). Kustom Checkout har enligt sin dokumentation fält som
   skickas med när ordern skapas (`options.color_button`, `color_button_text`,
   `color_checkbox`, `color_checkbox_checkmark`, `color_header`, `color_link`,
   `radius_border`; hex-färger). Fältnamnen kommer från sökträffar på
   docs.kustom.co. Sidan svarade 404 vid hämtning den 2026-12-09, så detta är
   **inte verifierat**. Ordern skapas av Nyehandels integration: fråga Nyehandel
   om butiken kan sätta dem. Förslag om det går: knapp `#323d25` (olive),
   text `#ffffff`, `radius_border` 0, rubriker `#23231d`.
5. **Fraktsättets namn/beskrivning**: admin har namnet "Fraktkostnad" och tom
   beskrivning. CSS visar då "Leverans inom Sverige", eftersom Sverige är enda
   leveranslandet. Bättre namn/beskrivning sätts i Kassan → Hantera fraktsätt,
   med bara verifierade villkor. Fri frakt-gränsen är fortfarande ett öppet beslut.
6. Paketbild för blandpaket (no-image → typografisk ruta) och kassans H1/region
   (Nyehandels DOM) som tidigare.

## 4. Testat

Riktig korg i Theme 8-previewn med riktiga priser: Magic Sauce 3.0 2 ml 3-pack
blandat (2 × Gorilla Cookies, 1 × Tinky Winky) 1 599 kr + Magic Sauce 3.0 2 ml
Gorilla Cookies 575 kr + "CBD 56% - Cereal Milk + London P.C. - 1+1ml" 495 kr
(längsta köpbara namnet), frakt 49 kr, total 2 718 kr. Ingen order, inget
"Betala köp", inget skrivet till Nyehandel, korgen tömd efter varje körning.

`functional.mjs` (kandidat, 393/768/1440/1920):

| | 393 | 768 | 1440 | 1920 |
|---|---|---|---|---|
| Start: radsummor = delsumma, delsumma + frakt = total, total = Kustoms Totalbelopp (2 718 kr) | ja | ja | ja | ja |
| Antal +1 på vanlig vara → 3 293 kr, även i Kustom | ja | ja | ja | ja |
| Antal −1 → tillbaka till 2 718 kr | ja | ja | ja | ja |
| Ta bort raden med långt namn → 2 223 kr, även i Kustom | ja | ja | ja | ja |
| Ogiltig rabattkod (tangentbord) → "Kod är ogiltigt.", total oförändrad | ja | ja | ja | ja |
| Tab från toppen: varje stopp utanför Kustom i vyn med 2 px fokusring | ja | ja | ja | ja |
| Stegknappar (tryckyta) | 40×40 | 30×30 | 30×30 | 30×30 |
| Sidledsscroll | 0 | 0 | 0 | 0 |
| Korgen tömd efteråt | ja | ja | ja | ja |

Tabbordning (alla bredder): Gå tillbaka → land → kundtyp → nyhetsbrev →
frakt → Kustoms ram → paketdelar → minska/öka/ta bort per rad → rabattkod.
Långt namn och blandpaketets två strainrader bryts utan kollision mot radsumma
eller antal vid alla bredder (`compare/compare-393-summary.png`).
Rådata: `runs/functional-393-768-1440-1920.json`.

Bilder (`compare/`): `compare-<bredd>-*.png` = FÖRE | LOKAL KANDIDAT | REFERENS
vid samma bredd och korg (referensen har sin egen tvåradiga korg);
`compare-393-purchase/summary`, `compare-1440-purchase` = detaljer;
`cause-*.png` = orsaken. Råbilder i `shots/`.

## 5. Återstår

- Visuell granskning av kandidaten → push till dev (även `84-cart.js`) och
  inklistring i Theme 8:s CSS-fält, samordnat med Claude 1.
- Efter inklistring: `MODES=before node measure.mjs` mot den riktiga previewn
  plus vägen via varukorgen (`route-diagnosis.mjs` ska då ge preview i URL:en
  först efter push).
- Inte testat: riktig iOS Safari (zoom-kontrollen är computed 16 px i en
  WebKit-UA i Chromium), skärmläsare utöver tillgängliga namn, och de nya
  5g-blandpaketen i korgen (de migreras fortfarande av Claude 1).
- Tangentbordsordningen på mobil följer Nyehandels DOM (leverans → Kustom →
  varor → rabattkod). Det kan bara Nyehandel ändra.

## Skript

`lib.mjs` (korg/kassa), `route-diagnosis.mjs`, `route-fix.mjs`, `field-capture.mjs`,
`find-long-names.mjs`, `probe-controls.mjs`, `probe-row.mjs`, `measure.mjs`,
`reference.mjs`, `functional.mjs`, `compare.mjs`. Kör från repots rot med `node`.
