# Startsidan runda 1 – FAQ + Guider & aktuellt (2026-12-04)

Endast lokal arbetskopia (bas `a6abc6e`). Ingen commit, push eller adminändring. Före-bygget ligger i `before/`, diffen i `round1.diff`.

## Jämförelsebilder (`compare/`)
- `compare-393.png`: referens → före → efter, 1:1.
- `compare-1440.png`: referensen uppskalad ×1,99 → före → efter.
- `compare-1920.png`: halv skala.
- `compare-320-430.png`: mobilens ytterlägen.
- `views-393.png`: FAQ respektive Guider centrerade i vyn.

Varje bild är ett sammanhängande utsnitt från omdömen genom guider till nyhetsbrevets början. På mobil finns inget nyhetsbrev i flödet, så utsnittet går till footern.

## Ändrat
| Fil | Ändring |
|---|---|
| `theme8/js/60-social-footer.js` | Startsidans FAQ: rubrik → frågor → vägen vidare. "Alla vanliga frågor →" är huvudvägen. Kundtjänstraden innehåller länken "Kontakta oss". Frågor och svar är oförändrade. |
| `theme8/css/60-social-footer.css` | FAQ-grid: rubrikspalt till vänster, listan och vägen vidare till höger. Mobilen har en kolumn med frågorna direkt under rubriken. Fokusring och reduced motion är på plats. |
| `theme8/js/62-guides-newsletter.js` | Guider: de tre 404-korten och mobilrälsen är borttagna. Nytt innehåll: rubrikspalt, länken "Alla guider & artiklar" (/sv/posts) och EN verifierad artikel. Artikeldata läses från artikelns egen sida (h1, meta description, og:image, publiceringsdatum). Nyhetsbrevskoden är orörd. |
| `theme8/css/62-guides-newsletter.css` | Guider i samma tvåspalt som FAQ. Artikeln visas som en rad mellan tunna linjer, utan kortlåda. Bakgrunden är sand med varmt ljus. Befintlig bladskugga (leaf-shadow-1600.webp) ligger i rubrikspaltens tomrum över skarven. Mobil: miniatyr och text, ingen räls. Signup-reglerna är orörda. |

## Källor
- **FAQ:** de fem befintliga frågorna, ordagrant från /sv/page/faq. Inget har lagts till. Ingen FAQ-text syns två gånger, och inget nytt schema har lagts till (bara WebSite och OnlineStore).
- **Artikel:** /sv/post/ar-nano-11-lagligt ("Är Nano 11 lagligt?", 17 juli 2026). Den är märkt KLAR i blog-seo-2026-11/CONTENT-DECISIONS.md, utan flaggor. Texten innehåller inga effekt- eller hälsoord.
- **Valda bort:**
  - "Vad är Nano11?": skriver "enligt anekdotiska berättelser en kraftfull uppföljare", och omslaget är en säljbild ("4-PACK 20 gram").
  - THCA-artiklarna: THCA klassades 11 juli 2026.
  - Övriga artiklar: flaggade för hälso- eller sortimentsinnehåll.

## Länkar (status utan preview)
Alla svarar 200:
- /sv/page/faq
- /sv/page/kontakt
- /sv/page/kop-och-leveransvillkor
- /sv/posts
- /sv/post/ar-nano-11-lagligt

Mejllänken Hej@hazey.se är en mailto.

Fortfarande 404:
- /sv/page/vad-ar-thcab
- /sv/page/vapes-carts-eller-buds
- /sv/page/sa-arbetar-vi-med-analyser

## Kontroller (`verify.json`)
- **Bredd och fel:** ingen sidledsscroll vid 320, 393, 430, 1440 eller 1920. 0 konsol- och sidfel.
- **FAQ:** öppnas och stängs med klick, Enter och Space.
- **Tangentbordsordning:** frågor → Alla vanliga frågor → Kontakta oss → Alla guider & artiklar → artikeln → nyhetsbrev (desktop) eller footer (mobil). Synlig fokusring på varje stopp.
- **Artikeln:** ett enda fokusstopp, och hela raden inklusive bilden är klickbar.
- **Kontrast:** all text minst 5,1:1 mot uppmätt bakgrund. Ingen text skyms av bladskuggan.
- **Reduced motion:** övergångarna är avstängda och FAQ:n fungerar.
- **Bilder:** artikelbilden är kvadratisk (768×768) i en kvadratisk ram, så inget beskärs.
- **Oförändrat:** samma text och höjder för alla sektioner ovanför. Pixeldiff 0 vid 1440 och 85 px vid 393, i heron och toppen (dynamiskt innehåll), långt från kapitlet. Nyhetsbrev, sticky-etikett och footer är identiska med före.

## Kvarvarande avvikelser mot referensen
- Referensen har två artikelkort med egna bilder. Nu finns bara en granskad artikel, och dess bild är en produktbild (Tatra Hemp-förpackning), inte ett stämningsfoto.
- Referensens "Till kunskapsbanken (75)" visar ett antal. Vi visar inget antal: det skulle kräva att hela arkivet hämtas på startsidan.
- Övergången omdömen → FAQ är fortfarande en mjuk tonförskjutning (persika → sand), inte en helt enhetlig yta.
- FAQ:ns rubrikspalt på desktop har kvar luft under rubriken. Den är avsiktlig och fylls av en svag bladskugga.

## Innehåll som behöver skapas senare
- Guidesidor med riktiga mål. De tidigare planerade ämnena var: Vad är THCaB?, Vapes/carts/buds – välja format, Så arbetar vi med analyser.
- Ett eget stämningsfoto per artikel om fler artiklar ska lyftas.
- En innehållsgranskning av fler artiklar, så att urvalet kan bli 2–3.
- När sådana sidor finns läggs deras sökväg till i `ARTICLES` i 62-guides-newsletter.js.
