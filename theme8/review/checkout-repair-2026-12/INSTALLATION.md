# Installation 2026-12-09: kassa-CSS i Theme 8 och nyhetsbrevets förval

Godkänt av Vilmer i chatten 2026-12-09. Gjort i Nyehandel-admin via Claude in Chrome.
Ingen order, ingen betalning. Theme 8 är inte publicerat eller aktiverat. Theme 3
(aktivt, "Publicerad: 2026-09-14 13:38") är orört. WooCommerce (hazey.se) är orört.
Kustom, betalningsläge, fraktpriser och lager är inte ändrade.

## Git

- Rebasad på `origin/dev` 235c6ba (Claude 1:s 5 g-övergång) utan konflikter.
- Pushad till `dev`: `235c6ba..8085f92`, sedan `8085f92..e9c8181`
  - `f488df6` fix(theme8): repair checkout details and keep preview from cart to checkout
  - `8085f92` test(theme8): check activated 5 g mixed packs in checkout
  - `e9c8181` fix(theme8): keep checkout package tile label clear of the count
    (live-testet vid 393 visade att "MAGIC SAUCE 50 % 5 G" gick på tre rader i
    62 px-rutan och krockade med "3×"; rättat i `86-checkout.css`, inte i generatorn)
- Claude 1:s ocommittade Magic Sauce 5 g-PDP (worktree `hazey-ms5g-pdp`: `build-theme8.js`,
  85c, 85d, 85i) rör inga kassafiler och är inte påverkad. Peer-sessionen fick besked
  om att rebasa på `origin/dev` före push.

## Theme 8 CSS-fält (admin → Layout → version "Foundation theme" uppdaterad
2026-12-04 → `/admin/templates/8/designer` → `</>` Kodläge → CSS)

- Previewn i editorn visar token `v9kzdmqz4w60l5n` och "Du redigerar ett inaktivt tema".
- **Säkerhetskopia före** (rå editortext, exakt, 73 071 tecken, 2 556 rader, FNV-1a
  1543068984 kontrollerad mot editorn): `backup/theme8-admin-css-before-2026-12-09.css`.
  Serverad (minifierad) version före: `backup/theme8-nyts-served-before-2026-12-09.css`.
- Fältets struktur före: rad 1–122 ett äldre `.hz-header`-block (inga kassaregler,
  bevarat oförändrat); rad 123–2556 ett tidigare inklistrat kassabygge
  (foundation + base + `86-checkout.css` + genererade paketregler).
- **Ersatt**: rad 123–slut mot `dist/theme8/hazey-theme8-checkout.css` byggd från
  8085f92. Ny text: `backup/theme8-admin-css-after-2026-12-09.css` (87 057 tecken,
  1 148 rader). Editorns autoindrag stängdes av innan inklistring så att texten blev
  exakt lika (kontrollsumma 1760403489 före sparning). Monaco varnar för
  `:has(> …)` — giltig CSS, fanns redan i det gamla fältet.
- Sparad med **Spara i Kodläge-panelen** (PATCH `client-api/templates/8/patch-html`
  → 200). Obs: verktygsfältets SPARA sparade inte kodändringen; panelen
  Temainställningar täckte Kodläge-knappen vid smalt fönster.
- Kontroll efter: `/sv/checkout?preview=…` serverar nya regler
  (`--co-sel-top`, Kustom-undertexten, D10 5 g-paketregler) och `.hz-header`-blocket;
  `/sv/checkout` utan preview serverar inga av dem.

- **Andra sparningen** (efter e9c8181): samma flöde, fältet ersatt med
  `backup/theme8-admin-css-after-2026-12-09.css` (87 849 tecken, 1 154 rader,
  kontrollsumma 1648698755 i editorn före sparning). Servern tar bort en avslutande
  radbrytning (87 056 i stället för 87 057 efter första sparningen) — ofarligt.

**Ångra**: Kodläge → CSS → ersätt allt med `backup/theme8-admin-css-before-2026-12-09.css`
(stäng av autoindrag först, se ovan) → Spara i panelen.

## Nyhetsbrev i kassan (admin → Kassan → Inställningar → "Nyhetsbrev i kassan")

- Före: "Samla in e-postadresser i kassan" = Ja, "Ikryssad som standard" = Ja.
- Efter: "Ikryssad som standard" = **Nej**, sparad (PUT `client-api/settings` → 200).
  "Samla in e-postadresser" lämnad på Ja. Inga andra samtyckesinställningar ändrade,
  ingen ny obligatorisk ruta.
- Inställningen gäller butiken (alla teman på hazeyse.nyehandel.se), inte WooCommerce.
- **Etiketten går inte att ändra i admin**: Kassans inställningar har bara
  växlarna, och Kontrollcentret har ingen översättnings-/textsida. Kunden ser fortfarande
  "Prenumerera på nyhetsbrev". Önskad text ("Ja tack! Mejla mig nyheter och
  erbjudanden från Hazey." / "Valfritt. Du kan avsluta när du vill.") kräver Nyehandel.

## Verifierat i den installerade previewn (ingen injicerad CSS, PDP kör publicerad dev-bundle)

- **Väg PDP → minikorg → Till Kassan** (`route-fix.mjs`, `WHICH=external`,
  `runs/route-fix-external.json`): 393 klick, 393 Enter, 768 klick, 1440 Enter,
  1440 klick, 1920 Enter — alla landar på `/sv/checkout?preview=v9kzdmqz4w60l5n`
  med Theme 8:s nya kassa-CSS, ingen injektion, nyhetsbrevsrutan obockad.
- **Funktion** (`functional.mjs`, `MODE=live`, `runs/functional-live-*.json`):
  393/768/1440/1920 — totaler = Delsumma + Frakt = Kustoms Totalbelopp
  (2 718 → 3 293 vid +1 → 2 718 vid −1 → 2 223 efter borttagning), ogiltig rabattkod
  ger "Kod är ogiltigt." utan ändrad total, fokusring på varje stopp, inget
  sidledsöverflöd, stegknappar 40×40 (touch) / 30×30 (desktop). Vid första 393-körningen
  lade testet 3-packet två gånger (testets fel, inte kassans); omkört med rätt korg
  (`functional-live-393.json`) — Kustoms ram laddade inte i den omkörningen
  ("Reload checkout"), så Kustom-jämförelsen vid 393 kommer från första körningen och 5 g-testet.
- **5 g-paket** (`packs-5g.mjs`, `MODE=live`): D10 5 g 5-pack (2 Porn Star OG buds,
  2 Purple Storm + 1 Rosinella hasch), Magic Sauce 50 % 5 g 3-pack (Gorilla Cookies buds,
  KitKat + Dubai Chocolate hasch), Nano11 7 % 5 g 3-pack (Bubba Kush + Royal OG buds,
  Zkittlez Mousse hasch), High Life 5 g 3-pack (bara hasch — High Lifes buds är slut).
  Kundnamn "D10 5 g · 5‑pack" osv., en rad per strain med antal, paketruta "5×/3×" +
  serienamn (paketen saknar egen bild i admin). 7 411 kr = Kustom; +1 10 056; −1 7 411;
  borttagning 5 754. Alla fyra bredder, korgen tömd efter varje.
- Ingen order, inget "Betala köp".
