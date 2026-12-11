# Installation 2026-12-11: startsidesheron till dev och Theme 8:s JS-fält

Godkänt av Vilmer i chatten 2026-12-11. Ingen order och ingen betalning gjordes. Växtskuggor A–C, övriga sektioner, produktkort, navigation, FAQ och texter är orörda. Katalogen och WooCommerce (hazey.se) är orörda.

## Trustpilot "bara Utmärkt"

Felet fanns bara i testbilderna, inte på sidan.
- **Orsak:** Playwrights emulerade `deviceScaleFactor: 2` halverar viewporten i iframes från andra domäner (site isolation). TrustBoxen såg 125×12 px i stället för 250×24, valde sin staplade layout och klipptes till "Utmärkt". Samma sak hände vid 1440 med 2x, så det handlade inte om bredden.
- **Bevis:**
  - med iframen i samma process och samma emulerade 2x ser widgeten 250×24 och visar hela betyget
  - på riktig 1x visar den alltid hela betyget
  - sidans DOM saknar `zoom` och `transform`
- **Åtgärd:** testskripten (`hero.mjs`, `tp.mjs`) körs nu utan site isolation. Sidans kod är oförändrad: den riktiga dynamiska TrustBoxen finns kvar och inget betyg är hårdkodat.
- **Verifierat externt** vid 393, 768, 1440 och 1920: iframen är 250×24 och visar "Utmärkt 4.5 av 5 ★ Trustpilot" (`bilder/trustpilot-*.webp`).

## Git

- `origin/dev` stod på e859c15. Den enda andra sessionen var vilande. Integrationen blev en fast-forward utan force-push.
- Pushad: `e859c15..90ff5f1 dev`
  - `3322197` heron linjerad med Bästsäljare
  - `6a12574` högupplösta bilder efter yta och pixeltäthet
  - `90ff5f1` testrättelse för Trustpilot-iframen vid emulerad DPR
- `npm run build:all` gick igenom.
- GitHub Pages levererade 21:56. `hazey-theme8-home.css`, `.min.js` och `build.json` är byte-identiska med den lokala builden. Alla sex nya bilder svarar 200.

## Theme 8:s JavaScript-fält (admin, aktivt tema)

Sökväg: `/admin/templates/8/designer` → `</>` Kodläge → Javascript (Monaco). Sparat med SPARA, kvitto "Uppdateringen lyckades!".

- **Före:** 5 575 byte, 116 rader, SHA-256 `4dd0cdeab14312a3…`. Fältet var byte-identiskt med `../aktivering-2026-12-09/backup/theme8-admin-js-after-2026-12-09.html`. Kopia: `backup/theme8-admin-js-before-hero-2026-12-11.html`.
- **Efter:** 6 143 byte, SHA-256 `8d971dd8962274b2…`. Det är identiskt med `backup/theme8-admin-js-after-hero-2026-12-11.html` och kontrollerades i editorn före sparning.
- **Ändring:** bara rad 31–34, alltså förladdningens `var hero = mq(…)` med de gamla `hero-desktop-a-*`. De ersattes med blocket ur `theme8/blocks/loader-theme8-dev.html`. Inget annat i fältet ändrades (`diff` före/efter).
- **Publik sida:** HTML:en serverar den nya förladdningen och innehåller inga `hero-desktop-a-` (kontrollerat med curl utan cache).

**Återställa:** klistra in `backup/theme8-admin-js-before-hero-2026-12-11.html` i samma fält och spara. Revertera sedan `6a12574` och `3322197` på dev om även heron ska tillbaka. Gör det i den ordningen, så att förladdningen inte pekar på bilder som saknas.

## Extern verifiering (aktiva sajten, inga lokalt ersatta filer)

Resultat i `run/extern*.json` och `run/tp-extern.txt`, bilder i `bilder/extern-*.webp`.

| Fönster | Förladdad = visad bild | Herobilder hämtade | Vänsterlinje = H2 = kort | Sidledsscroll | Ingress / H1-kontrast |
|---|---|---|---|---|---|
| 1440×1080 | desktop-1920 | 1 | 64 | 0 | 7,3 / 5,8 |
| 1920×1080 | desktop-1920 | 1 | 264 | 0 | 5,5 / 5,7 |
| 2560×1080 | ultrawide-3840 | 1 | 584 | 0 | 6,5 / 6,0 |
| 3440×1440 | ultrawide-3840 | 1 | 1024 | 0 | 6,3 / 5,5 |
| 1024×768 | desktop-1920 | 1 | 24 | 0 | 5,9 / 5,6 |
| 768×1024 | 4x3-1440 | 1 | 24 | 0 | 7,5 / 8,1 |
| 393×852 | mobil (oförändrad) | 1 | – | 0 | 6,9 / 9,0 |
| 1440×900 @2x | desktop-2880 | 1 | | | |
| 1920×1080 @2x | desktop-3840 | 1 | | | |
| 768×1024 @2x | 4x3-2880 | 1 | | | |

- Ingen gammal `hero-desktop-a-*` hämtades i något fall.
- Tab når båda CTA:erna med synligt fokus på alla bredder.
- **CTA-klick** (`cta.mjs`) vid 1440 och 393 gick igenom:
  - "Handla Magic Sauce" ger 200 på `/sv/categories/magic-sauce`
  - "Upptäck Nano-11" ger 200 på `/sv/categories/nano-11`
