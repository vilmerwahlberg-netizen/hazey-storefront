# 5 g-paket: skarp övergång (2026-12-09)

Vilmer godkände en skarp övergång i chatten 2026-12-09 och sa att High Life skulle tas med. Alla ändringar gjordes i Nyehandels admin via Claude in Chrome. Ingen order och ingen betalning gjordes. Inget tema är aktiverat, och hazey.se (WooCommerce) är inte ändrat.

## Ändrat i Nyehandel

| Steg | Produkter | Före | Efter |
|---|---|---|---|
| Gamla fristående 5 g-produkter | 45 st: MS 17, Nano-11 16, D10 8, High Life 4 | Aktiva med eget saldo | **Lager 0 och Inaktiv.** Saldot ändrades via "Ändra" och status via Spara |
| Basernas varianter | 278, 281, 284, 287 | Lager 0 | **Samma saldo som den gamla produkten**, per SKU (`<gammal SKU>-V`). Se `saldoflytt.md` |
| Baser och paket | 278–289 | Utkast | **Aktiv.** "Sökbar" är fortfarande av (kontrollerat på 278) |
| El Gringo 148 | – | Aktiv, 52 st | **Orörd.** Annan blend |

**Kontroll av saldona** (`fore-gamla-46.json`, `efter-gamla-46.json`, `efter-nya-278-289.json`):
- Summan per familj är densamma före och efter:

  | Familj | Saldo | Köpbara varianter |
  |---|---|---|
  | MS | 1 246 | 14 av 17 |
  | Nano-11 | 1 070 | 5 av 16 |
  | D10 | 113 | 3 av 8 |
  | High Life | 53 | 2 av 4 |

- Alla 45 gamla produkter har lager 0 och svarar 301.
- Alla nya baser och paket svarar 200.
- Försäljningen i Nyehandel de senaste 30 dagarna var 0 kr, så inget såldes under flytten.

**Paketpriser** (lästa live, oförändrade):

| Familj | Styck | 3-pack | 5-pack |
|---|---|---|---|
| Magic Sauce | 495 | 1 380 | 2 200 |
| Nano-11 | 595 | 1 680 | 2 700 |
| D10 | 595 | 1 660 | 2 645 |
| High Life | hasch 590 / buds 675 | 1 657 | 2 673 |

- D10:s 595 kr per strain är priset från 2026-12-01. Det är högre än de gamla D10-produkternas pris, som var 395–495 kr.

**High Life, familjeindelning:** alla fyra produkterna anger blenden "High Life" från Hero Vapes i sin produkttext. El Gringo anger blenden "El Gringo" och hålls utanför.

## Test i den riktiga Theme 8-previewen (utan lokal override)

Previewen laddar den publicerade `dev`-koden. Skripten är `ui-klart.mjs` och `cat-klart.mjs`, med `WHICH=external`. Loggar finns i `logs/`, bilder i `run/shots/` och rådata i `run/runs/`.

- **Köpdel:** 6 scenarier × 4 familjer × 3 bredder (393, 1440, 1920) ger 72 körningar.
  - 63 godkända.
  - 9 n/a: spärrprovet kräver en strain med lager 1–4, och sådan finns bara i Magic Sauce.
  - Alla 72 testkorgar är tömda.

| Scenario | Vad som kontrolleras |
|---|---|
| Kort | Korten 1 st / 3-pack / 5-pack med rätt pris och "Spara". Slutsålda strains är spärrade. 3 och 5 platser med bild. **Valen innehåller bara basens egna varianter (ingaFrammande)**, alltså inga strains från andra serier |
| 1 st | Basvarianten läggs i korgen utan paketdelar |
| Blandat 3-pack | **Buds och hasch blandade** (till exempel Yoda + KitKat + John Lemon, eller Porn Star + Purple Storm + Rosinella). Rätt pris, korgrad och strains, och minikorgen stämmer |
| Upprepat 5-pack | **Samma strain två gånger** inom lagret (Yoda × 2). Rätt delar och pris |
| Spärr | Khalifa Kush × 3 när lagret är 2: ingen POST, tom korg och "bara 2 kvar i lager" |
| Flera paket | 3-pack + 5-pack ger två rader. Rätt summa i korg, minikorg och Nyehandels kassa (till exempel MS 3 580 kr) |

- **Katalogkort:** 8 sidor × 3 bredder, 24 av 24 godkända.
  - Sidorna är `ms-buds`, `ms-hash`, `nano11-blommor`, `nano11-hash`, `d10-buds`, `d10-hash`, `high-life-buds` och `high-life-hash`.
  - Kontrollerat: rätt format, variantens egen bild, länken `/<bas>/<variant-id>`, alla köpbara strains och inga dubbletter.

## Lagerrisk och fysisk reserv

- **Servern spärrar fortfarande inte** att samma strain tar fler platser i ett paket än lagret räcker till. Se `../../../../hazey-storefront-task26/theme8/review/5g-variant-migration-2026-11/LAGERFEL-PAKET-SERVER.md`.
  - Theme 8:s spärr `HZ8.packageStock` finns kvar och är provad ovan.
  - **Utanför previewen (tema 3 live) finns ingen Theme 8-spärr.** Där visar Nyehandels egen produktsida baser och paket med plattformens eget paketval.
- **Fysisk reserv** (beslut 2026-12-09): håll 10 extra enheter fysiskt per berörd variant, utöver säljsaldot i Nyehandel. Reserven läggs inte in i Nyehandel.
  - Berörda varianter är de 24 som har saldo, se `saldoflytt.md`.
  - Lägst saldo har Khalifa Kush (2) och Crazy Dog (3).
- **Lagerdrag vid en riktig paketorder är INTE verifierat**, eftersom ingen order är lagd.

## Inte gjort, kräver beslut

- **301-omdirigeringar:** gamla adresser går via befintliga regler till kategorier. Exempel: `/produkt/magic-sauce-buds-yoda-ice-cream-5-gram/` → `buds-magic-sauce-50-yoda-…` → `/sv/categories/buds-ny`.
  - Rätt mål vore basens variant-URL.
  - Kräver egna regler under Kontrollcenter → Redirects. Inte godkänt.
- **Kassans paketruta:** i kassan visas Nyehandels platshållarbild och rånamn för 5 g-paketen.
  - Den aktuella CSS:en finns i `dist/theme8/hazey-theme8-checkout.css`.
  - Den ska klistras in i Theme 8:s CSS-fält i admin, vilket är en temaändring och inte gjord.
- **Woo ↔ Nyehandel:** hur saldo synkas mot WooCommerce är okänt. Variant-SKU:erna har suffixet `-V`.
- **Magic Sauce Full Melt** finns bara i Woo (slutsåld). Ingen variant är skapad.

## Återställning

1. Sätt 278–289 till Utkast.
2. Sätt varje variant i 278/281/284/287 till lager 0.
3. Ge varje gammal produkt tillbaka sitt saldo enligt `fore-saldon.txt` och sätt den till Aktiv.

Inget är raderat.
