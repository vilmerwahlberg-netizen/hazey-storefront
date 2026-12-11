# Startsideshero desktop: linjering, luft och nya bilder (2026-12-11)

Lokal kandidat på `feat/theme8-home-hero-20261211`, gjord från `origin/dev` e859c15. Den är inte pushad eller publicerad. Admin är orörd. Mobilheron (< 768 px), texter, länkar, navigation, produktkort och sidstruktur är oförändrade. H1 och knapparna är fortfarande riktig HTML.

## Ändrat

- **Linjering.** `.hz8-hero__inner` har nu exakt samma bredd som `.hz8-home__section`: max 1392 px, samma marginalformel. H1, ingress, Trustpilot, CTA-rad och trustrad står på samma vänsterlinje som Bästsäljares H2 och första produktkortet. Undantaget ≥ 1600 px med 80 px marginal är borttaget. Produktsektionen är inte flyttad.

  | Fönster | Före: hero / Bästsäljare | Efter: hero = H2 = första kortet |
  |---|---|---|
  | 1440×1080 | 64 / 64 | 64 |
  | 1920×1080 | 80 / 264 | 264 |
  | 2560×1080 | 400 / 584 | 584 |
  | 3440×1440 | 840 / 1024 | 1024 |

- **Typografi och luft.**
  - H1 är 55 px vid 1440 och 63–64 px från 1920 (tidigare 78 px vid ≥ 1600). Den bryts alltid "Sveriges #1 för / lagliga cannabinoider".
  - Ingressen är 17,8–19,5 px på 2 rader, med radhöjd 1,45.
  - Textkolumnen slutar före bussen vid alla testade bredder, till exempel högerkant 964 px vid 1920 där bussen börjar vid ~1040.
  - Luften under headern är ~77 px till H1 vid 1080 px höjd. Avstånden är 24 / 10 / 20 px mellan H1, ingress, Trustpilot och CTA.
  - CTA-knapparna är 58 px höga med 28/24 px sidopadding, och 62 px med 32/28 px från 1600.
- **Bilder.** Bilden väljs efter herons renderade proportion. Heron är 72 % av fönsterhöjden, så 1440×1080 ger en hero på 1,8:1.

  | Heron | Bild | Läge |
  |---|---|---|
  | < 1,45:1 (stående platta) | `hero-2026-12-desktop-4x3.webp` | 100 % 84 % |
  | 1,45–2,7:1 (1024–1920 breda skärmar) | `hero-2026-12-desktop-16x9.webp` | 78 % 80 % |
  | ≥ 2,7:1 (2560×1080, 3440×1440) | `hero-2026-12-ultrawide-3x1.webp` | 80 % 82 % |

  - Ultrawide använder den föregående panoramabilden, kontrollerad med SHA-1 911793e…. V2-bilden används inte och bussen är inte flyttad.
  - Bilden är alltid `cover` och förvrängs aldrig. Hjul och bräda är hela på alla testade bredder.
  - Valet görs med en `@container` på `.hz8-hero__background`, vars storlek kommer utifrån, och fotot ligger i ett nytt barnelement `.hz8-hero__photo`.
- **Toning.** Den gamla toningen över bildens vänstra halva är borttagen. Den ersätts av en mjuk lokal kvällston bakom textkolumnen (`.hz8-hero__inner::before`) som följer texten på alla bredder och är borta före bussen. Ingen mjölkig toning ligger över hela bilden. Ingressen har fått 94 % i stället för 88 % opacitet.

## Verifiering

Testerna kördes på den aktiva sajten med Theme 8-filerna levererade från den lokala builden (`hero.mjs`). Cookiebannern nekades i den tillfälliga profilen.

| | 1440×1080 | 1920×1080 | 2560×1080 | 3440×1440 | 393×852 |
|---|---|---|---|---|---|
| Samma vänsterlinje som H2 och kort | ✓ | ✓ | ✓ | ✓ | oförändrad mobil |
| Sidledsscroll | 0 | 0 | 0 | 0 | 0 |
| H1 i sidan | 1 | 1 | 1 | 1 | 1 |
| Kontrast ingress* | 5,7 | 4,9 | 6,1 | 5,8 | 6,3 |
| Kontrast H1* (stor text, krav 3) | 5,6 | 3,9 | 5,2 | 4,5 | 8,5 |
| Tab till båda CTA, synligt fokus | ✓ | ✓ | ✓ | ✓ | ✓ |

\* `#fff8ee` mot den ljusaste 5 %-nivån av bakgrunden bakom textblocket, med texten dold. Det är en försiktig mätning och textskuggan är inte inräknad.

- **CTA-länkar:** `/sv/categories/magic-sauce` och `/sv/categories/nano-11`, oförändrade.
- **Fokusringen** kommer från en befintlig global regel: 4 px blå. Den var likadan före ändringen.
- **Extra bredder** (`extra-*.webp`): 1440×900, 1280×800, 1024×768 och 768×1024 är linjerade, har ingen sidledsscroll och ingressens kontrast är minst 4,3.

Bilder i `bilder/`: `fore-*` och `efter-*` i samma fönstermått, plus `extra-*`.

## Källupplösning: uppskalning, ingen ny detalj

| Fönster | Bild (källa) | Visas som | Skala 1x | Vid 2x skärm |
|---|---|---|---|---|
| 768×1024 | 4:3, 1448×1086 | 1015×761 | 0,70 (nedskalad) | 1,40 uppskalad |
| 1440×1080 | 16:9, 1672×941 | 1440×810 | 0,86 (nedskalad) | 1,72 uppskalad |
| 1920×1080 | 16:9, 1672×941 | 1920×1080 | 1,15 uppskalad | 2,30 |
| 2560×1080 | 3:1, 2172×724 | 2560×853 | 1,18 uppskalad | 2,36 |
| 3440×1440 | 3:1, 2172×724 | 3440×1147 | **1,58 uppskalad**, synligt mjuk | 3,17 |

- Bilderna ger lugnare färg och bättre komposition, men ingen ökad detaljskärpa.
- Från 1920 är de uppskalade, och på 3440 tydligt mjuka.
- Det här krävs för skärpa:

  | Bild | Minst |
  |---|---|
  | 16:9 | 3840×2160 (1920 vid 2x) |
  | 4:3 | 2048×1536 (platta vid 2x) |
  | 3:1 | 3840×1280 (3440–3840 vid 1x). 5120×1707 eller större för 2x |

Filstorlek: 433, 377 och 441 kB (WebP q95), mot 183–250 kB tidigare. Det är oförändrade källfiler. Om LCP väger tyngre kan de kodas om till q≈85 utan ändrade pixelmått.

## Innan publicering: förladdningen i admin

Theme 8:s JavaScript-fält i admin förladdar heron med den gamla logiken, som väljer `hero-desktop-a-*.webp` efter fönstrets proportion. Efter en push utan adminändring laddar besökaren båda bilderna: den gamla förladdas i onödan och den nya hämtas av CSS:en. Det syns i testet (`imgs`).

Repots `theme8/blocks/loader-theme8-dev.html` är uppdaterad. I adminfältet behöver raderna `var hero = mq("(max-width: 767px)") … "hero-desktop-a-1440x1080-v1";` bytas mot de nya raderna (`heroRatio`, samma trösklar som CSS:en). Det är en adminändring och den är inte gjord. De gamla bildfilerna ligger kvar, så inget går sönder innan dess.
