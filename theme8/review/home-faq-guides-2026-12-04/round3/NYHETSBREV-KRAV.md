# Nyhetsbrevet på startsidan: läge och vad som saknas

Uppdaterad 2026-12-04 (slutomgången). Ingen admin har ändrats. Kassans samtyckesruta är orörd.

## Vad som är byggt och verifierat
- **Samma anrop som Nyehandels egen komponent.** Källan är `newsletter-form` i `/themes/foundation/js/foundation.js`.
  - Anropet är `POST /frontend-api/newsletter-form` med `{ email, "g-recaptcha-response" }`.
  - Headers kommer från `HZ8.apiHeaders()`, samma som kontaktformuläret.
- **reCAPTCHA v2-kryssruta.**
  - Site key: `window.config.rcsk`, som finns på både preview och live.
  - Laddas först när någon fokuserar eller trycker i formuläret.
  - Renderas explicit, på samma sätt som Nyehandels komponent.
- **Felsvaren är verifierade mot servern.** Testet skickade bara example.com-adresser och en ogiltig token, så ingen anmälan skapades.
  - Utan captcha: 422 med `errors["g-recaptcha-response"]` = "Du måste bekräfta att du inte är en robot".
  - Felaktig e-post: 422 med `errors.email` = "E-post måste innehålla en korrekt e-postadress."
  - Formuläret visar serverns egna texter vid fälten och återställer captchan.
  - 419 (utgången session) och nätverksfel visar egna, ärliga texter.
- **Tackläget.**
  - Texten är Nyehandels egen: "Tack, du har registrerats till vårt nyhetsbrev!"
  - Den visas bara efter ett riktigt 2xx-svar.
  - Inget "kolla inkorgen", eftersom dubbel opt-in inte är känd.
- **Ingen rabatt-copy.**
  - Rubrik: "Nyheter från Hazey". Knapp: "Prenumerera".
  - 10 %-texterna, `collect_discount` och den mobila erbjudande-etiketten aktiveras bara med `offerVerified` plus `termsUrl`.
- **Samtyckestexten** säger bara det integritetspolicyn faktiskt säger (avsnitt 7: avsluta via länk i mejlet): "Vi använder din e-postadress för nyhetsbrevet. Avsluta när du vill via länken i mejlet. Läs mer i vår integritetspolicy."

## Läge just nu
- **Kunder (utan `?preview=`):** formuläret renderas inte alls. `newsletterLive()` kräver `recipientVerified` och `consentVerified`, och båda är `false`.
- **Preview:** formuläret är skarpt, så att en människa kan göra testanmälan. En synlig not säger att det är dolt för kunder och att en anmälan skickas på riktigt.

## Ej verifierat (kräver människa eller admin)
1. **Lyckad anmälan och rätt mottagare.**
   - En riktig anmälan kräver att en människa löser reCAPTCHA. Den får inte kringgås automatiskt.
   - Testet: Vilmer anmäler en egen testadress i previewn. Kontrollera sedan:
     - att tacktexten visas;
     - att adressen syns i Nyehandel-admin (kunder/nyhetsbrev);
     - att adressen syns i ActiveCampaign, i rätt lista.
   - Integritetspolicyn och köpvillkoren nämner ActiveCampaign. Det finns inga spår av ActiveCampaign i butikens front-end, så kopplingen Nyehandel → ActiveCampaign måste finnas i admin eller som integration. Det är okänt om den gör det.
   - Om adressen hamnar rätt, sätt `recipientVerified: true`.
2. **Samtycke.**
   - Vilmer godkänner samtyckestexten ovan, eller ger en annan.
   - Integritetspolicyn har kvar WooCommerce-erans uppgifter (INFO-PAGES.md).
   - Köpvillkoren säger att köp innebär samtycke till utskick. Det är ett affärs- och juridiskt beslut.
   - Därefter sätts `consentVerified: true`.
   - Kassans förkryssade ruta (`newsletter_subscription_default_checked: true`, ADMIN-TODO 8) är medvetet orörd. Den ändras bara i admin efter beslut.
3. **10 %-erbjudandet (valfritt).** Det kräver:
   - en riktig rabattkod med villkor (giltighet, minsta köp, undantag);
   - ett sätt att leverera koden. Nyehandels nyhetsbrevs-popup med rabattinsamling är **inte konfigurerad**: ingen `newsletter-popup`-konfig finns i sidan. Alternativet är ett välkomstmejl i ActiveCampaign;
   - en villkorssida.
   - Därefter sätts `offerVerified: true` och `termsUrl`. Leveransen av koden ska testas lika riktigt som anmälan.
   - Obs: kontaktsidans gamla nyhetsbrevsruta lovar redan "rabattkod på 10 %". Den är ett `mailto:`-formulär och inte kopplad till någon lista.

## Kodändringar när 1–2 är klara (ingen design)
- I `theme8/js/62-guides-newsletter.js`: sätt `recipientVerified: true` och `consentVerified: true`.
- Formuläret visas då för kunder, och preview-noten försvinner automatiskt.
