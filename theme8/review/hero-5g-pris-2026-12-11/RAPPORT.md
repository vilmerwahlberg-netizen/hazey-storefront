# Hero 5 g: styckpris 695 kr (2026-12-11)

## Ägarbeslut

Alla Hero-produkter i 5 g-format ska kosta 695 kr styck. Hero erbjuder just
nu bara hasch, och buds ska varken aktiveras eller lagerföras. Beslutet
ändrar inte paketpriser eller rabattsatser.

Ändringen gjordes i Nyehandels admin via Claude in Chrome i ägarens
inloggade session. Fältet som ändrades är variantens **Försäljningspris**
(SEK, inklusive moms, momsgrupp 25 %). Täckningsbidraget visade 556 kr,
vilket är 695 / 1,25. **Jämförspris** sattes till 0, så att inget
överstruket pris eller "−15 %" visas när kundpriset höjs till det tidigare
jämförpriset.

Följande rördes inte: lager, produktstatus, kategorier, texter, paket,
gamla inaktiva produkter, WooCommerce och andra tillverkares produkter.
Ingen order och ingen betalning.

## Inventering (varumärke Hero och 5 g-format)

Varumärket lästes ur produktsidornas köpdel (`.brand a`) för alla 121
produkter i sitemapen. Resultatet stämdes av i admin: Produkter → Aktiva →
filter Varumärke = Hero, 8 träffar.

| Produkt | Hero 5 g? | Åtgärd |
|---|---|---|
| High Life – 5g (287), 4 varianter | Ja | **Ändrad** |
| EL Gringo – Strawberry Shortcake – 5g (148) | Ja | **Ändrad** |
| High Life 5g 3-/5-pack blandbart (288, 289) | Paketartiklar utan varumärke | Orörda. Fasta paketpriser behålls |
| High Life 5g – 3-/5-pack (174, 176) | Gamla fasta paket, ej köpbara | Orörda |
| Hero's Core 2 ml (255) med paket 159, 162, 164 | Inte 5 g | Orörda |
| De fyra gamla fristående High Life 5 g-produkterna | Inaktiva sedan 2026-12-09 | Orörda |

Kampanjer (Produkter → Kampanjer) och Rabatter fanns inga, så det faktiska
priset är försäljningspriset.

## Före → efter

Säkerhetskopia: `backup-fore-priser.json`, läst ur `product/state` före
ändringen. Efter-värdena är lästa på samma sätt efteråt.

| Produkt / variant | SKU | Pris före | Jämförpris före | Pris efter | Jämförpris efter | Lager (oförändrat) |
|---|---|---|---|---|---|---|
| 287 / 529 Hasch – Malaga Magic | HZY-WC-346753-V | 590 | 695 (−15 %) | **695** | – | 22 |
| 287 / 530 Hasch – Northern Lights | HZY-WC-346756-V | 590 | 695 (−15 %) | **695** | – | 31 |
| 287 / 531 Buds – White Widow | HZY-WC-346747-V | 675 | – | **695** | – | 0, ej köpbar |
| 287 / 532 Buds – Gelato | HZY-WC-381673-V | 675 | – | **695** | – | 0, ej köpbar |
| 148 / 259 EL Gringo Strawberry Shortcake | HZY-WC-347450 | 590 | 695 (−15 %) | **695** | – | 52 |

Buds-varianterna fick samma styckpris så att familjen har ett enda pris. De
är fortfarande slutsålda och inte köpbara; status och lager är orörda.

## Paket

Paketartiklarna har ett eget, fast försäljningspris i admin (Artikeltyp
Paketartikel). Raden "värde på 1770" under Paket är bara information. Det
finns alltså ingen regel som räknar om paketpriset när styckpriset ändras,
och priserna är oförändrade efteråt.

| Paket | Pris (oförändrat) | Jämförsumma 695 kr/st | Spara | Pris per st |
|---|---|---|---|---|
| High Life 3-pack (288) | 1 657 | 2 085 | 428 kr | 552 kr |
| High Life 5-pack (289) | 2 673 | 3 475 | 802 kr | 535 kr |
| Gamla fasta 174 / 176 | 1 657 / 2 673 (jämförpris 1 952 / 3 149) | – | – | ej köpbara |

**Effekt att känna till:** när styckpriset gick från 590 till 695 ökade den
visade besparingen. Före visades ingen besparing alls, eftersom styckpriserna
var olika (590/675). Nu visas "Spara 428 kr" på 3-pack och "Spara 802 kr" på
5-pack, cirka 21 respektive 23 %. Paketpriset för kunden är detsamma. Siffran
följer av beslutet att behålla de fasta paketpriserna och räknas rätt mot
695 kr per enhet. Inga nya El Gringo-paket skapades, och High Life blandas
inte med El Gringo.

## Verifiering på den levererade sajten

Allt är kontrollerat på https://hazeyse.nyehandel.se med Theme 8 aktivt,
utan `?preview=` och utan lokal kod, i egna testsessioner. Alla testkorgar
är tömda.

- **High Life köpflöde** (`ui-klart.mjs`, 393/768/1440/1920): 20 av 20
  godkända och 4 N/A (lagerspärren, eftersom ingen strain har lager 1–4).
  - Kort: 1 st 695 kr, 3-pack 1 657 kr ("Spara 428 kr"), 5-pack 2 673 kr
    ("Spara 802 kr").
  - Köp av 1 st ger en korgrad på 695 kr.
  - Blandat 3-pack ger en rad på 1 657 kr med rätt strains.
  - Upprepat 5-pack ger en rad på 2 673 kr.
  - 3 + 5-pack ger två rader. Summan 4 330 kr stämmer i varukorg, minikorg
    och kassa.
  - Blandning av buds och hasch går inte att prova, eftersom buds är
    slutsålda (enligt beslut).
- **El Gringo** (`gringo.mjs`, 393/1440): köpdelen visar 695 kr utan
  överstrykning. Varukorgen visar 695 kr och minikorgen "Totalt 695". Kassan
  visar Delsumma 695 kr + frakt 49 kr, med moms 148,80 kr (= 744 kr totalt).
  Inga order.
- **Produkt- och strainlänkar** (`cards.mjs`): `high-life-5g`, `/529`,
  `/530`, `/531` (slutsåld buds) och El Gringo visar 695 kr, utan
  genomstruket pris och utan rabattmärke, även i mobilens stickybar.
- **Kategori- och sökkort**: High Life Hash, Hasch, Alla produkter och sök
  på "gringo" visar 695 kr, utan genomstrykning och utan "%"-märke. Sök på
  "high life" ger ingen träff eftersom basen har "Sökbar" av sedan
  2026-12-09. Det är oförändrat och inte en del av detta uppdrag.
- **Bilder** (`bilder/`, WebP): köpdelen före och efter vid 393 och 1440.
  För High Life finns även 3-packsläget. I efter-läget är 2 085 kr
  överstruket i paketläget; det är jämförelsesumman 3 × 695.

## Kvarstående avvikelser (inte ändrade)

1. **High Lifes kundtext säger att buds finns.** Ett exempel är "finns som
   buds och hasch: 2 hasch och 2 buds" och "Kan jag blanda buds och hasch?
   Ja". Raderna kommer från `85c-pdp-content.js` (287) och adminens
   produkttext ("Serien finns som hasch och buds"). Formatantalet räknas ur
   varianterna, och buds-varianterna finns kvar som slutsålda.
   - Om Hero bara ska presenteras som hasch behövs en liten textändring i
     temat och i admintexten, samordnad med SEO-sessionen.
   - Inget av detta är gjort, eftersom det är en innehållsändring utöver
     prisbeslutet.
2. El Gringo ligger i kategorin "High Life Hash" i admin. Det påverkar inte
   paket eller pris och är inte ändrat.
3. Lagerspärren för High Life är inte verifierad, eftersom ingen strain har
   lager 1–4.

## Filer

- `backup-fore-priser.json`: priser och jämförpriser före ändringen.
- `ui-klart.mjs`, `logs/ui-*.log`, `run/runs/*.json`: köpflödet för High Life.
- `gringo.mjs`, `run/gringo-*.json`, `run/gringo-*.webp`: El Gringo med
  korg, minikorg och kassa.
- `cards.mjs`, `run/cards-efter-*.json`: kort, sök och länkar.
- `copy.mjs`: läser den synliga pris- och formattexten.
- `shots.mjs`, `bilder/`: före- och efterbilder.
