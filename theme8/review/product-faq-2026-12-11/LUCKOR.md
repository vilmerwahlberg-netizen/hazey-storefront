# Produkt-FAQ: kvarstående luckor (2026-12-11, omgång 2)

Internt underlag. Visas aldrig för kunden. En fråga utan belagt svar visas inte på sidan. Den slås på i `theme8/js/85f-pdp-faq.js` när underlaget finns.

## 1. Redan besvarat av ägaren (inte längre öppna frågor)

| Fråga | Ägarens besked 2026-12-11 | Hur det används |
|---|---|---|
| Finns M3b Pro i sortimentet? | Ja, en egen modell, skild från M3 Plus | Egen batterifamilj och M3b Pro-svar i startpaketet |
| THCbA-förvaring | Kylförvaring under 5 °C godkänd | Eget förvaringssvar för THCbA 2 ml |
| Blendarnas innehållstexter | Godkända | Används ordagrant (Magic Sauce, D10, High Life, El Gringo m.fl.) |
| Cart/batteri-kompatibilitet | Alla egna 1 ml-cart- och batterikombinationer är praktiskt testade | "Alla våra 1 ml-carts passar samtliga 510-batterier i vårt sortiment." Inget mm-mått anges |
| Magic Farmers bakgrund | Green Brothers-texten, 2017 gäller gruppen | Ordagrant |
| Doftexempel Magic Sauce 2 ml | High Pepito = kanelbulledeg, Bruce Banner = kiwi gelato | Bara på 2 ml, bara när strainen finns på sidan |
| High Life | Beskrivs bara som hasch | Ja |
| Leveranssvar | Den korta godkända texten | Utan 14-dagarsutläggning och utan "leveransgaranti" |

**Vad ägarens godkännande betyder:** det är ett redaktionellt textgodkännande och ett besked om sortimentet. Det är inte ett nytt laboratorietest, inget leverantörsintyg och ingen juridisk verifiering. Det gäller särskilt blendernas innehåll och kompatibilitetstestet.

## 2. Laglighet ("Ja, …"): avstängd för alla familjer

`LEGAL_OK` är tom. Frågan visas därför inte på någon sida. Batterier och startpaket får den aldrig.

Ingen familj har tillräckligt stöd för ett "Ja". Myndighetskontrollen 2026-12-11 (LVFS 2011:10 t.o.m. HSLF-FS 2026:39, förordning 1992:1554 och 1999:58, FHM:s utredningslista 10 dec 2026) är en preliminär bedömning, inte en slutlig juridisk slutsats. Det som saknas:

| Familj | Saknas för ett "Ja" |
|---|---|
| Magic Sauce (vape, cart, 5 g) | Leverantörens sammansättning för sålda versioner, plus analys som utesluter THCP och THC. Magic Farmers startsida nämner "THCP", som är narkotika |
| D10 (2 ml, 5 g) | Molekylens identitet. Tillverkaren kallar D10 "Delta-10 … an isomer of Delta-9" (delta-10-THC = narkotika); produkttexten säger motsatsen |
| Hero's Core | Identiteten bakom "Core"/"THCX" |
| High Life, El Gringo | Sammansättning per blend och analys |
| Faraoh THC-B 1 ml | Vad "THCH-O" (25 %) är. THCH är narkotika |
| Faraoh THCbA 2 ml | Blendens innehåll, plus analys utan THCA och THC (THCA är narkotika sedan 14 juli 2026) |
| H4CBD, THCV, CBN, CBD (vapes, buds, hasch) | Produktmatchad analys som visar att THC och listade ämnen saknas. H4CBD utreds av FHM. Buds och hasch med "< 0,2 % THC" omfattas av HD B 177-19 |
| CBG9 (Snow Ice), Nano 11 | Ämnets identitet |

## 3. Faktapunkter som återstår (frågan visas inte eller är avgränsad)

| Var | Lucka | Följd i FAQ:n |
|---|---|---|
| **M3b Pro**, batteri och startpaket | Distributörskällan genuineccell.co.uk gick inte att kontrollera igen (HTTP 429). CCELL:s egen sajt har ingen M3B Pro-sida, bara **M3B Plus** med knappaktivering, USB-C och 2,8/3,2/3,6 V. Hazeys produkttext säger inandning, 2,8/3,3 V och "510-usb laddning" | Underlagets ägargodkända svar används: 510-USB-adapter, inandning, på/av-lås, 2,8/3,2/3,6 V. **Kontrollera lageretiketten** innan publicering |
| Cookies | cookies.co/about-us gick inte att läsa (utgånget certifikat). "2010" och "odlaren Jai" är inte bekräftade | Utelämnat. Berner och San Francisco stöds av Green Brothers |
| Euphoria | Egna sidan stöder Prag, brett hampasortiment och "family-oriented", men inte "CBD-produkter och vapes för den europeiska marknaden" | Den delmeningen är struken |
| Hero | herovapes.se: "började med ett gäng vänner"; inget år eller land, och High Life/El Gringo/Core nämns inte | Underlagets text behålls; inget år |
| Faraoh | Enda källan är Hazeys egen presentation | Texten säger "Hazey beskriver det som …", ingen oberoende uppgift |
| Laddport | Saknas för Magic Sauce 5 ml, D10 2 ml, Hero's Core, Faraoh THCbA och THC-B, CBD Group, Canapuff, Canntropy och Magic Farmers CBD+CBN | Svaren säger bara laddningsbar/inbyggt batteri där texten stöder det; ingen port |
| Strainskillnader | Inga produktmatchade doftuppgifter för D10, Hero's Core, Canapuff, Canntropy, Euphoria, CBD Group H4CBD, Magic Sauce 5 ml och 1 ml | Generiskt svar om doftprofil och karaktär, inga exempel |
| Nano 11, hasch | Råmaterial och tillsats för haschet | Tatra Hemps egen förklaring (bearbetningsteknik); underlagets "tillsatt Nano-formula" används inte |
| D10 | Molekylidentitet (se 2) | "Vad är D10?" är tillbaka som kommersiell beskrivning; inget om delta-10-THC |
| Labb, carts | Magic Sauce-cartens PDF:er heter "2 ml vape-penna"; Cookies-carten saknar uppladdat intyg | Carts visar alltid "mejla oss" |

## 4. Fel i katalogen och produkttexterna (inte ändrade, kräver adminbeslut)

1. **CBD Group THCV (id 220)** saknar varumärke i Nyehandel och är slutsåld. Theme 8:s produktsida startar bara när varumärkeslänken finns (`HZ8.isPdpPilot`), så sidan visar ingen FAQ alls. **Oprövad, inte godkänd.** Mallen finns och slås på automatiskt när varumärket kopplas.
2. **High Life 5 g (id 287):** de två buds-varianterna (White Widow, Gelato) **visas** som rutor märkta "Buds · Slut", men är **inte valbara** (`aria-disabled`) och **inte köpbara** (`buyable: false`). Kontrollerat 2026-12-11. Inte löst, bara inaktivt.
3. **Cookies 1 ml-cart:** innehållsraden 60 % CBD + ca 38 % CBN + 5 % terpener blir över 100 %. Den visas inte i FAQ:n; produkttexten är oförändrad.
4. **Cookies Dual Chamber:** halten anges olika i ingress och specifikation. Ingen halt i FAQ:n.
5. **Magic Farmers CBD + CBN 2 ml:** första raden i produkttexten säger Canapuff, men metadata säger Magic Farmers.
6. **Magic Sauce 2 ml:** produkttexten säger "utan … uppladdning", medan ägaren har bekräftat USB-C. FAQ:n följer ägaren.
7. **CCELL M3b Pro:** katalogtexten blandar M3 Plus-uppgifter (2 lägen, 2,8/3,3 V) med namnet M3b Pro.
8. **CCELL Sandwave:** den gamla texten innehåller Finos Power Dock-text.
9. **CBD Group H4CBD:** produkttexten kallar ämnet "hexahydrocannabinol" och innehåller effektpåståenden. Används inte.
10. **Hero's Core:** variantnamnen innehåller "Indica/Sativa", som är effektbeteckningar.
11. **THCbA 47 % 1 ml-cart** finns i WooCommerce men har ingen destination i Nyehandels produktsitemap. `thca-b-faraoh-carts-1ml` är THCaB 50 % och kopplas inte. Ingen katalogprodukt är skapad.
12. **Villkoren** ("ej spårbar frakt") och leveranssvaret: svaret förutsätter spårbar frakt. Villkoren är inte ändrade.

## 5. Utanför mallarna

Pre-rolls, CBD-isolat, Magic Sauce 10 ml e-liquid, merch och fraktändring behåller det gamla urvalet ur `/sv/page/faq`. Det urvalet innehåller allmänna svar som "Hela vårt sortiment är labbtestat" och "THC-halten" (tidigare flaggat). Batterier och startpaketet har inte längre de svaren.
