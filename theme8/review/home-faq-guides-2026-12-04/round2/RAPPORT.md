# Startsidan runda 2: FAQ → Guider → nyhetsbrev → footer (2026-12-04)

Allt är gjort i den lokala arbetskopian, bas `a6abc6e` plus runda 1. Ingen commit, push, temaaktivering eller adminändring.
- Backup av runda 1: `before/` (bygge, loader och källfiler).
- Diff mot runda 1: `round2.diff`.

## Bilder (`compare/`)
- `compare-393.png`, `compare-1440.png`, `compare-1920.png`: referens → före → efter, från vykortet till footerns första rad.
- `compare-320-430.png`: mobilens ytterlägen.
- `edge-newsletter-footer.png`: närutsnitt av nyhetsbrevets kant mot footern.

## Ändrat
- **FAQ, mobil**
  - Rubriken "Vanliga frågor" är 26 px. Kicker och hjälptext är dolda.
  - Raderna är 46 px höga med 3 px mellanrum, radie 7 och ingen skugga. Plustecknet står på samma x på alla rader.
  - Efter listan kommer två länkar på 44 px: "Alla vanliga frågor" och "Kontakta oss".
  - Från rubrik till sista länk: **355 px** vid 393, 344 vid 430 och 374 vid 320 (två frågor bryts där).
- **FAQ, desktop**
  - Linjerad lista med lägre rader: 54 px (60 px vid 1920).
  - Luften före guiderna är 46 → 18 px.
  - Rubriken "Har du frågor?" och kickern är kvar.
- **Guider**
  - Två redaktionella kort med bilden överst (2:1 på desktop, 16:9 på mobil), papper och varm, lätt skugga. Hela kortet är klickbart. Varje kort har ett fokusstopp.
  - **Artikelkort:** riktig titel, ingress, datum och länk, hämtade från artikelns egen sida. Bilden är Nano 11-seriens befintliga hero (`series-nano11-hero-2026-10`, används på seriehubben). Den ersätter den kvadratiska produktminiatyren. Om bildraden saknas används artikelns egen og:image.
  - **Kunskapsbankskort:** märkt "Samlingssida · Kunskapsbanken", rubrik "Guider & fördjupning" (sidans egen rubrik), länk till `/sv/posts`, olivknappen "Till kunskapsbanken". Bilden är kustljuset från kunskapshubben (`knowledge-hub`).
  - Inget antal artiklar och ingen påhittad artikel.
  - Den gamla olivknappen i rubrikspalten är borttagen, eftersom den dubblerade kortet.
- **Guider, mobil**
  - Svepbar rad där nästa kort syns 60 px. Raden snäpper till nästa kort. Ingen prickrad.
  - När tangentbordsfokus når ett kort rullar raden fram det. En liten `focusin`-hanterare behövdes, eftersom Chrome annars lämnade länken utanför skärmen.
  - Rubriken är 26 px utan kicker, samma form som FAQ:n.
- **Toningen är borta, i grunden**
  - Borttaget: olivtoningen i botten av `.hz8-faq::before` (95-cohesion), mobilens `.hz8-gd::before` och `.hz8-nl::before`. Kustbildsplattan bakom nyhetsbrevet och dess `is-lit`-observer är också borttagna.
  - Inga nya override-lager.
  - Mätt vid alla fem bredder: sanden `#efe2cd` ligger kvar till pixeln ovanför footern, sedan börjar oliv `#323d25`. Ingen mellanton.
- **Nyhetsbrev**
  - Desktop: en låg rad i ett papperskort, 118 px hög vid 1440. Stämpeln "10 %" är 66×49 px i 21 px, mot rubrikens 26 px. Knappen är fortfarande orange.
  - Mobil: samma inline-formulär (`formHtml` + `wireForm`) ligger i flödet direkt före footern. Under 380 px staplas fält och knapp.
  - Sticky-etiketten monteras inte längre. Den fanns bara på startsidan. Funktionen `mountSticky` finns kvar men anropas inte.
  - Samtycke, erbjudande, mottagare och NEWSLETTER-konfigurationen är oförändrade.

## Kontroller (`verify2.json`)
- **Bredd och fel:** ingen sidledsscroll vid 320, 393, 430, 1440 eller 1920. 0 konsol- och sidfel.
- **FAQ:** öppnas och stängs med klick, Enter och Space.
- **Tangentbord:**
  - Ordning: frågor → Alla vanliga frågor → Kontakta oss → artikeln → kunskapsbanken → e-postfält → knapp → integritetspolicy → footer.
  - Varje stopp har synlig fokusring och ligger i vyn.
- **Länkar:** `/sv/page/faq`, `/sv/page/kontakt`, `/sv/post/ar-nano-11-lagligt`, `/sv/posts` och `/sv/page/integritetspolicy` svarar 200. Klick på kortbilden går till kortets länk.
- **Svep:** testat med en riktig touchgest (CDP). Raden snäpper till kort 2.
- **Nyhetsbrev:**
  - Tomt fält eller ogiltig adress ger felmeddelande, `aria-invalid` och fokus i fältet.
  - Felet försvinner när adressen blir giltig.
  - En giltig adress ger info-läget "Nyhetsbrevet och rabattkoden kopplas innan publicering. Din e-postadress har inte skickats." Ingen nätverksförfrågan innehöll adressen.
  - **Tack-läget kan inte testas:** endpoint saknas (`NEWSLETTER.endpoint = null`).
- **Reduced motion:** övergångarna är avstängda och FAQ:n fungerar.
- **Kontrast:** all ny text har minst 5,5:1.
  - Undantag: den vita texten på den orange knappen har 3,6:1. Det är den befintliga CTA-färgen, som är oförändrad och används i hela temat.
- **Oförändrat:**
  - Ovanför FAQ: pixeldiff 0 vid 1440. Vid 393 är diffen 30 px i heron, och bästsäljarnas `is-decor`-klass sätts vid olika tid (dynamiskt).
  - Footerns HTML är identisk före och efter.

## Kvar mot referensen
- Referensen har två artikelkort. Vi har en artikel plus samlingssidan, eftersom bara en artikel är granskad.
- Artikelkortets bild är seriens miljöbild med förpackningarna, inte ett eget redaktionellt foto.
- Referensens "(75)" saknas. Antalet räknas inte.
- På desktop har FAQ:ns rubrikspalt fortfarande luft under rubriken.
- Rubriken i guidernas spalt är centrerad mot korten, inte toppjusterad.
- Referensen har ett kuvertikon där vi har stämpeln "10 %". Referensens knapptext är "Prenumerera" på mobil; vi behåller "Ge mig 10 %".
- Referensens mobilfooter är kompakt i tre spalter. Vår footer är oförändrad (dragspel), enligt instruktionen.
