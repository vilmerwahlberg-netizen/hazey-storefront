# Nyhetsbrev i kassan: gör det till ett aktivt val (admin, inte CSS)

**GJORT 2026-12-09:** Kassan → Inställningar → Nyhetsbrev i kassan → "Ikryssad som
standard" = Nej, sparat. Previewkassan visar rutan obockad. Etiketten går inte att
ändra i admin (se `INSTALLATION.md`). Texten nedan beskriver läget före ändringen.

Status 2026-12-09 (uppmätt i Theme 8-previewn, färsk session, 393 och 1440 px):
kryssrutan "Prenumerera på nyhetsbrev" är **förbockad**. Kassans data
(Vuex `checkout.checkout`) har `newsletter_subscription_default_checked: true`.
Rutan är inte obligatorisk, och en avbockad ruta blockerar inte Kustom.

Förbockad ruta är inte giltigt samtycke till marknadsföring (GDPR, aktivt
val). CSS kan inte och ska inte ändra ett förval. Därför ingår ingen CSS-lösning.

## Gör så här (Nyehandel-admin, ingen kod)

1. Nyehandel-admin → **Kassan** → **Inställningar**. Där ligger
   kassainställningarna; "Meddelande i kassan" finns på samma flik enligt
   [Nyehandels support](https://support.nyehandel.se/sv/articles/5753280-meddelande-i-kassan).
   Leta efter inställningen för nyhetsbrevet i kassan (förvald/förbockad).
   Stäng av förvalet och tryck **Spara**.
2. **Hittas ingen sådan inställning**: be Nyehandels support sätta
   `newsletter_subscription_default_checked` till `false` för butiken
   hazeyse.nyehandel.se. Det är fältnamnet i kassans eget dataobjekt.
   Hos Nyehandel finns ingen dokumenterad supportartikel om förvalet (sökt 2026-12-09).
3. Inställningen gäller butiken, inte ett tema. Den påverkar därför även
   den publicerade kassan. Gör ändringen när ni bestämt det och
   samordnat med livebutiken, inte som ett temaexperiment.

## Etikett (valfritt, via Nyehandels översättning, inte CSS)

Nuvarande text: "Prenumerera på nyhetsbrev". Föreslagen text, utan löften
som inte är verifierade:

> Ja, mejla mig nyheter och erbjudanden från Hazey.se. Jag kan avsluta när som helst.

Theme 8-CSS:en lägger bara till "(valfritt)" visuellt. Det stämmer, eftersom
rutan inte är `required`. Byts etiketten kan "(valfritt)" ligga kvar.

## Kontroll efteråt

- Ny inkognitosession → lägg en vara i korgen → kassan: rutan ska vara
  **avbockad**.
- Bocka i och ur: totalsumman oförändrad, Kustom laddar som förut.
- Kör `node theme8/review/checkout-repair-2026-12/measure.mjs` (MODES=before):
  `newsletter.checked` ska vara `false` i `runs/measure-*.json`.
