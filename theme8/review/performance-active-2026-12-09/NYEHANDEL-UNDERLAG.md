# Underlag till Nyehandel – inte skickat

Hazey använder Foundation theme 3.8.2 med en CSS/JS-reskin i Theme 8 på https://hazeyse.nyehandel.se/. Ingen preview används.

Vid kall cache med 150 ms RTT, 1,6 Mbit/s och CPU 4× tog foundation.js på startsidan cirka 8,7 s att hämta. DOMContentLoaded kom vid 9,86 s. Temats JS-fält kördes först efter det, så temats CSS/JS hämtades i ytterligare steg. På 5 g-PDP nådde DOMContentLoaded 17,3 s. Återbesök är väsentligt snabbare.

Vi behöver reda ut:
- Kan Foundation-bundlen delas upp eller laddas utan att blockera temats första rendering? Vilka Vue-/checkoutberoenden kräver nuvarande ordning?
- Vilken stödd placering eller resurshints gör att temats CSS och JS kan börja hämtas tidigare, med bibehållen säker körordning och utan dubbel appstart?
- Kan native-slideshowbilder som inte används av reskinnen undvika att laddas från serverns HTML, utan att förstöra fallback?
- Finns ett publikt kategori-/produkt-API med variant-ID, namn, typ, bilder, pris, köpbarhet och lager som gör att vi slipper hämta varje produkts HTML före product/state? Vi skickar inga admin-API-nycklar till klienten.

Vi kan lämna reproducerbar nätverkslogg och exakta resursadresser. Mätningarna är labbvärden; ingen ändring av betalning eller orderflöde är gjord. Förslag behöver omfatta kategori/PDP/innehållssidor, inte bara startsidan.
