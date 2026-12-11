# Produkt-FAQ omgång 2: testresultat (2026-12-11)

Körd mot den aktiva sajten (hazeyse.nyehandel.se, utan preview). Temabundlen levererades från den lokala builden (`dist/theme8`). Inget lades i varukorgen: varukorgsanrop med andra metoder än GET blockerades i pakettestet. Ingen order.

## probe.mjs: 42 sidor vid 1440 px, 15 sidor vid 393/768/1440/1920 px (`run/probe-r2-1440.json`, `run/probe-r2s-*.json`)

| Kontroll | Resultat |
|---|---|
| Exakt ett FAQ-block per sida | 41/41 sidor som laddade |
| Öppna och stänga med Enter, synligt fokus på frågan | Godkänt på alla |
| Synligt fokus på länkar i svaren (mejl, villkor) | Godkänt på alla |
| Ingen sidledsscroll (393, 768, 1440, 1920) | 0 px på alla |
| Interna noteringar, platshållare, gamla allmänna svar ("labbtestat", "THC-halten"), effekt- eller 14-dagarstext | Inga träffar |
| FAQPage i strukturerad data | Finns inte (Product, WebSite, OnlineStore, BreadcrumbList). Synlig FAQ och strukturerad data kan alltså inte skilja sig åt |
| Strainbyte: valet byts, köpknapp och FAQ finns kvar, samma familj | 13 sidor med flera köpbara varianter (vapes, 5 g, batterifärger) |
| Paketsidor (`?hz8-pack=3/5`, blandbara pack) | Basens FAQ visas. Strainbyte i paketläge testas i packs.mjs |
| **CBD Group THCV** | **Oprövad, inte godkänd.** Theme 8:s produktsida byggs aldrig: varumärke saknas i Nyehandel och alla varianter är slutsålda (se LUCKOR 4.1) |

## packs.mjs: 393 och 1440 px (`run/packs-*.json`)

| Produkt | 1 st | 3-pack | 5-pack | Val före FAQ-bygget kvar efteråt |
|---|---|---|---|---|
| Magic Sauce 2 ml | 575 kr | 1 599 kr, 3/3 platser | 2 530 kr, 5/5 | Ja (paket, strain, platsval) |
| Hero's Core | 675 kr | 1 920 kr, 3/3 | 3 135 kr, 5/5 | Ja |
| Magic Sauce 5 g | 495 kr | 1 380 kr, 3/3 | 2 200 kr, 5/5 | Ja |
| Nano 11 5 g | 595 kr | 1 680 kr, 3/3 | 2 700 kr, 5/5 | Ja |
| High Life 5 g | 695 kr | 1 657 kr, 3/3 | 2 673 kr, 5/5 | Ja |
| THCbA 2 ml | Slutsåld. Paketvalet är dolt och köpknappen säger "Slutsåld" (rätt beteende) | | | |

- **Köpknappen** följer paketet: "Lägg i varukorgen", sedan "Lägg 3‑pack i varukorgen", sedan "Lägg 5‑pack i varukorgen". Den är aktiv i alla steg och FAQ:n finns kvar i varje steg.
- **Bakåt och framåt** mellan Magic Sauce 2 ml och M3b Pro: rätt familj och rätt antal frågor efter varje steg (8, 7, 8, 7).
- **High Life:** buds-varianterna visas som "Buds · Slut", är inte valbara och inte köpbara (LUCKOR 4.2).

## Bilder (`bilder/`, WebP, *-r2s-{393,768,1440,1920}.webp)

Magic Sauce 2 ml, Magic Sauce 2 ml 3-pack, THCbA, Hero's Core, Cookies Dual, Magic Sauce 1 ml-cart, Cookies-cart, M3b Pro, M3 Plus, startpaket, Magic Sauce 5 g, Nano 11, High Life, El Gringo och Magic Farmers buds.
