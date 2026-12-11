# Startsideshero desktop: slutkandidat med högupplösta bilder (2026-12-11)

Lokal kandidat på `feat/theme8-home-hero-20261211`, ovanpå 3322197. Den är inte pushad eller publicerad. Admin är orörd.

Följande är oförändrat:
- Mobilheron (< 768 px).
- Höjdmodellen: heron är 72 % av fönsterhöjden, 580–900 px, och inte fullskärm.
- Linjeringen med Bästsäljare, H1-storlek, padding, CTA-mått och vertikal luft.
- Växtskuggor, övriga startsidessektioner, produktkort, navigation, FAQ och texter.

## Bilder och val

Bilderna kommer från `hogupplost/leverans/` och har kontrollerats mot MANIFEST.json med sha256. De är kopierade utan omkodning till `theme8/assets/hero-2026-12-*.webp`. De lågupplösta kandidatfilerna från 3322197 är borttagna. Q88-filen används inte.

Bilden väljs efter herons renderade yta och skärmens pixeltäthet med `@container` och `@media (resolution)`. Valet sker i ett och samma lager, så bara en fil hämtas. Den minsta källa väljs som räcker för renderad bredd × dppx, med högst cirka 10 % uppskalning:

| Hero (proportion) | 1x | ~1,5x | 2x |
|---|---|---|---|
| < 1,45:1 (stående platta) | 4x3-1440 | 4x3-2880 | 4x3-2880 |
| 1,45–2,7:1 | 1920; 2880 över 2112 px | 1920 / 2880 / 3840 efter bredd | 1920 t.o.m. 1056 px, 2880 t.o.m. 1584 px, sedan 3840 |
| ≥ 2,7:1 | ultrawide-3840 | ultrawide-3840 | ultrawide-3840 |

Beskärningen är omkontrollerad visuellt på de nya bilderna. Tidigare koordinater är inte återanvända.

| Bild | Läge | Kontroll |
|---|---|---|
| 16:9 | 78 % 75 % | Vid 1920 ligger brädans topp under headern och brädans fot cirka 65 px ovanför herons nederkant. |
| 4:3 | 100 % 84 % | – |
| Ultrawide | 80 % 70 % | Bussen ligger till höger enligt ägarbeslutet. Vid 3440 syns brädan från 114 till 804 px av 900. |

Allt är `cover`, så inget förvrängs. Bussen krockar inte med texten vid någon testad bredd. Vid 1024 slutar textkolumnen före backspegeln.

## Uppmätt

Mätt med `hero.mjs`, med Theme 8-filer från den lokala builden. Förladdningsraderna simulerades i webbläsaren enligt `theme8/blocks/loader-theme8-dev.html`.

| Fönster | Vald fil | Hämtade herobilder | Vänsterlinje = H2 = kort | Ingress / H1-kontrast* |
|---|---|---|---|---|
| 1440×1080 | desktop-1920 | 1 | 64 | 7,3 / 5,8 |
| 1920×1080 | desktop-1920 | 1 | 264 | 5,5 / 5,7 |
| 2560×1080 | ultrawide-3840 | 1 | 584 | 6,5 / 6,0 |
| 3440×1440 | ultrawide-3840 | 1 | 1024 | 6,3 / 5,5 |
| 1024×768 | desktop-1920 | 1 | 24 | **5,9** / 5,6 (var 4,1) |
| 393×852 (2x) | mobil, oförändrad | 1 | – | 6,9 / 9,0 |
| 1440×900 @2x | desktop-2880 | 1 | | 6,5 / 5,4 |
| 1920×1080 @2x | desktop-3840 | 1 | | 5,5 / 5,6 |
| 1024×768 @2x | desktop-1920 | 1 | | 5,9 / 5,6 |
| 768×1024 @2x | 4x3-2880 | 1 | | 7,5 / 8,1 |
| 2560×1440 @1,5x | ultrawide-3840 | 1 | | 6,4 / 6,1 |

\* `#fff8ee` mot den ljusaste 5 %-nivån av bakgrunden under textradernas faktiska rutor, med texten dold. Textskuggan är inte inräknad.

- **Kontrasträttelse vid 1024×768:** på 768–1279 px har kvällstonens centrum flyttats in under textkolumnen, med samma styrka och utan toning över bilden, och ingressen har fått full textfärg.
- **På alla storlekar:**
  - ingen sidledsscroll och en enda H1
  - Tab når båda CTA:erna med synligt fokus (befintlig global fokusring)
  - CTA-länkarna är oförändrade: `/sv/categories/magic-sauce` och `/sv/categories/nano-11`
- **Skärpa:** `bilder/narbild-*` visar brädan vid 3440 och bussens bakdel vid 1920, för live, kandidat 1 och slutkandidaten. Kandidat 1 förstorades 1,15× vid 1920 och 1,58× vid 3440. Nu ritas 1x-skärmar med källor som skalas ned (0,9–1,0×) och 2x-skärmar med 2880 eller 3840.

Bilder i `bilder/`, alla tagna i samma fönstermått:

| Fil | Innehåll |
|---|---|
| `fore-*` | Live före |
| `kandidat1-*` | 3322197 |
| `efter-*` | Slutkandidaten |
| `dpr-*` | Retinafall |
| `utan-admin-*` | Ny CSS med adminens gamla förladdning |

## Adminändring som behövs vid publicering (inte gjord)

Utan ändringen förladdar adminens gamla rader `hero-desktop-a-*.webp`. Det ger två herobilder i stället för en (`utan-admin`, 1920×1080: `hero-desktop-a-1920x1080-v1.webp` + `hero-2026-12-desktop-1920.webp`).

Ändringen gäller bara Theme 8 → JavaScript-fältet, i loaderns förladdningsblock. Raderna från `var hero = mq("(max-width: 767px)") ? …` till och med `: mq("(min-aspect-ratio: 3/2)") ? "hero-desktop-a-1440x900-v1" : "hero-desktop-a-1440x1080-v1";` ska ersättas med blocket från `/* Desktop: samma val …` till och med `: (hW >= 2113 ? 2880 : 1920));` i `theme8/blocks/loader-theme8-dev.html`. Raden `heroUrl = BASE + "assets/" + hero + ".webp";` är oförändrad. Inget annat i fältet ska ändras.

Ordningen ska vara push först och sedan adminändringen. Annars förladdas filer som Pages ännu inte har. De gamla bildfilerna ligger kvar i repot tills dess.

## Kvarstående brister

- **Ultrawide** har en enda källa, 3840×1280 och 576 kB. Den hämtas även vid 2560×1080 1x, där en cirka 2600 px bred variant hade räckt. Vid 3440 2x skalas den upp cirka 1,8×, så full 2x-retina lovas inte. Mindre varianter skulle kräva nya leveransfiler. Jag har inte skalat om källorna själv.
- **Stående surfplatta 768×1024 @2x:** trustraden (13,5 px) mäter 3,9:1 mot vägbanan. Storleken ingick inte i verifieringslistan. Jag lät den vara för att inte vidga omfånget.
- **Filvikt:** desktopbesökare med 1x får 312 kB (tidigare 183–250 kB). Med 2x blir det 496–768 kB. Det är en LCP-kostnad att väga mot skärpan.
- **Förhandsvisningen** kan inte verifieras externt förrän efter push och adminändring.
