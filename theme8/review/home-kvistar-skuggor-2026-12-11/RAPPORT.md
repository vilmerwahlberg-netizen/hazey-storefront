# Kvistar och skuggor A–C, startsidan 2026-12-11 (lokal kandidat, ej pushad)

Gren `feat/theme8-home-branches-shadows-20261211` från dev 57f4db2. Heron, bilder, texter, navigation, FAQ, produktkort och admin är orörda.

## 1. Kvistarna förankras i skärmkanten
- `css/30-bestsellers.css` `.hz8-bs-decor__branch`: `left: min(innehållsformeln, -41,5 % av kvistens bredd)`. Lagret är redan 100vw från skärmens vänsterkant.
- `css/41-series-strip.css` `.hz8-sstrip__branch`: `left: min(-42 % av bredden, 50% - 50vw - 27,6 % av bredden)`. Lagret täcker sektionen, så `50% - 50vw` är skärmkanten.
- Procentsatserna är 1440-geometrin (−122 / −123 px). Bredare skärmar behåller samma andel av kvisten utanför kanten, oavsett innehållets maxbredd. Kvistens storlek, rotation och egen drop-shadow är oförändrade. Ingen ruta eller toning har lagts till.

Uppmätt vänster/höger kant på kvistens yta (px, viewport), före → efter:

| Fönster | Bästsäljare | Serieremsan | Innehållets vänsterkant |
|---|---|---|---|
| 1440 | −122/170 → −122/170 (oförändrat) | −123/347 → −123/347 (oförändrat) | 64 |
| 1920 | −11/373 → −160/223 | 20/632 → −160/451 | 264 |
| 2560 | 309/693 → −160/223 | 340/952 → −160/451 | 584 |
| 3440 | 749/1133 → −160/223 | 780/1392 → −160/451 | 1024 |
| 768 / 393 | ingen kvist / oförändrat | oförändrat (egna regler) | |

**Avvägning:**
- Vid 1920 går serieremsans kvist fortfarande in bakom remsans hörn.
- Bästsäljarkvisten slutar cirka 40 px före första kortet. Vid 1440 döljs dess spets bakom kortet.
- Från 2560 och uppåt ligger båda kvistarna i ytterluften, med stammen utanför skärmkanten. Överlappning med innehållet skulle där kräva en kvist som är 2–3 gånger större.

## 2. Skuggpartierna A–C borttagna
- `.hz8-sstrip__shade` (bladskuggan under remsan) är borta, både spannet i `js/40-catalog.js` och CSS:en.
- `.hz8-products__grid::before` (bladskuggan bakom hyllan) är borta. Den oanvända mätningen `--pc-stage-b` har också tagits bort.
- Kvar finns:
  - kvistarnas egna skuggor och Bästsäljares bladskugga bakom rubriken
  - remsans kontaktskugga
  - solfältet `grid::after`
  - produktkortens transparens och skuggor
  - sandlagret
- Lagren var gemensamma för alla bredder, så de är borttagna även på 768 och 393. Där var de mycket svaga (opacitet 0,26–0,3).

## Verifiering
- `node dekor.mjs` (lokal build), `MODE=external` för före-bilderna. Sidledsscroll är 0 på alla sex bredder.
- Scrollpositionen är identisk före och efter (`run/fore.json`, `run/efter.json`).
- Jämförelser sida vid sida i `bilder/jamfor-{bs,ser}-<storlek>.webp`. Enskilda bilder finns i `bilder/fore-*` och `bilder/efter-*`.
