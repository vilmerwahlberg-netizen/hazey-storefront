# Installation 2026-12-11: produkt-FAQ till dev och den aktiva Theme 8-butiken

Godkänt av Vilmer i chatten 2026-12-11 ("integrera … pusha till dev och verifiera … på den aktiva Theme 8-butiken"). Ingen adminändring, ingen order, ingen betalning. Katalog, lager, priser, domän, redirects och temaaktivering är orörda. WooCommerce (hazey.se) är orört.

## Git

- `origin/dev` stod på `b58fd3c`, samma bas som kandidaten. Inga andra commits hade tillkommit, så integrationen blev en ren fast-forward utan konflikter.
- Andra sessioner: en peer-session vilande. Huvudutcheckningen (`hazey-storefront`, lokal `dev` 114 commits efter och med ocommittade filer) är orörd.
- Pushad, utan force: `b58fd3c..ba5b843 dev`
  - `d5bfac3` Theme 8: produkt-FAQ ur tre mallar (vape, buds, hasch) per familj
  - `ba5b843` Theme 8: produkt-FAQ omgång 2 – carts, batterier, startpaket och ägarbeslut
- Kontroll före push: `npm run build:all` (samma som workflow:en) gick igenom. Hembundlen innehåller inte 85f (`HOME_SKIP`).

## Leverans

- Flöde: push till `dev` → GitHub Actions `pages-dev.yml` → `npm run build:all` → GitHub Pages `…/hazey-storefront/theme8/hazey-theme8.min.js` och `.css`. Den aktiva butiken laddar `hazey-theme8.min.js?v=72c`.
- Levererad 2026-12-11 18:08:37 GMT. Pages-filen är byte-identisk med den lokala builden (SHA-1 `603088e731b4d8ef63913ff23fea1505a5d53102`), med build-id `72c3ca6690b8` (`dist/theme8/build.json`).
- Ingen manuell adminändring krävdes. Cache: `max-age=600`, så en besökare kan se den äldre filen i upp till 10 minuter.

## Extern verifiering (ingen lokal kod injicerad, `BUILD=external`)

Alla sidor hämtade `https://vilmerwahlberg-netizen.github.io/hazey-storefront/theme8/hazey-theme8.min.js?v=72c` och hade `HZ8.pdpFaq` med batterifamiljerna.

| Kontroll | Omfattning | Resultat |
|---|---|---|
| Rätt familj, exakt ett FAQ-block, korrekt text | 42 sidor vid 1440 px, 15 representativa sidor (alla format) vid 393/768/1440/1920 px | Godkänt (CBD Group THCV undantag, se nedan) |
| Enter öppnar/stänger, synligt fokus på fråga och länkar | Samma | Godkänt |
| Sidledsscroll | Alla fyra bredderna | 0 px |
| Interna noteringar, platshållare, effekt- och 14-dagarstext, gamla allmänna svar | Samma | Inga träffar |
| Batterier utan cannabinoid-, analys- och laglighetsfrågor | Alla 7 CCELL | Godkänt (7 frågor var) |
| Startpaketet anger att batteriet ingår | Startpaket M3b Pro + Magic Sauce | Godkänt |
| Doftexempel bara på rätt format | MS 2 ml har High Pepito och Bruce Banner; MS 5 g och Nano 11 har dem inte | Godkänt |
| Strainbyte behåller FAQ och köpknapp | 13 sidor med flera köpbara varianter | Godkänt |
| Bakåt/framåt MS 2 ml ⇄ M3b Pro | 393 och 1440 | Rätt FAQ i varje steg (8/7/8/7 frågor) |
| 1 st / 3-pack / 5-pack: pris, platser, köpknapp, val behålls | MS 2 ml, Hero's Core, MS 5 g, Nano 11, High Life vid 393 och 1440 | Godkänt, samma priser som lokalt (t.ex. MS 2 ml 575 / 1 599 / 2 530 kr). THCbA är slutsåld, så paketvalet är dolt (rätt beteende) |

Varukorgsanrop med andra metoder än GET blockerades i pakettestet. Inget lades i varukorgen.

Resultat: `run/probe-extern*.json`, `run/packs-extern-*.json`. Bilder: `bilder/*-extern-{393,768,1440,1920}.webp`.

## Undantag

- **CBD Group THCV** (`/sv/products/thcv-vape-cbd-group-2ml`): läst igen 2026-12-11 och fungerar fortfarande inte. Bundlen laddas, men Theme 8:s produktsida byggs aldrig: varumärke saknas i Nyehandel och alla varianter är slutsålda. Ingen FAQ visas. Katalogen är inte ändrad (se `LUCKOR.md` 4.1).
- Laglighetsfrågan är avstängd för alla familjer (`LEGAL_OK` tom). Övriga luckor: `LUCKOR.md`.

## Återställa bara FAQ-ändringen

FAQ-ändringen består av två commits. Den rör `theme8/js/85f-pdp-faq.js` (ny), `85d-pdp-chapters.js` (FAQ-delen), `85-pdp-pilot.js` (`syncTplFaq` och anropen), `85c-pdp-content.js` (borttagna `faq:`-block) och `build-theme8.js` (`HOME_SKIP`).

```
git revert --no-edit ba5b843 d5bfac3   # nyast först; skapar nya commits, skriver inte om historiken
npm run build:all                        # kontrollera
git push origin HEAD:dev                 # Pages levererar inom någon minut
```

Senare commits bevaras. Revert tar bara bort just dessa rader. Om senare ändringar rör samma rader i 85-pdp-pilot.js, 85c eller 85d, lös konflikten genom att behålla den senare koden och bara ta bort FAQ-anropen.

Snabbare, utan revert: `HZ8.pdpFaq` styr bara de produkter som har en familj. Att tömma familjelistan `F` i `85f-pdp-faq.js` (`var F = [];`) återgår till det gamla urvalet ur `/sv/page/faq` på alla produktsidor. 85d visar då ingen FAQ för produkter vars `faq:`-block togs bort i 85c.
