# Theme 8: D10/THCbA PDP och blandbara 5 g-paket

Integrerat 2026-12-01 från två granskningsgrenar till `dev` utan att ändra
Nyehandel-admin, produktdata eller det aktiva temat.

## Ursprung

- `feat/theme8-herocore-pdp` vid `b24b0c5`: författat innehåll för D10 och
  THCbA i `85c-pdp-content.js` och `85d-pdp-chapters.js`. Hero's Core var
  redan i `dev` (`b752786`).
- `audit/task-26-5g-mixed-pack-variants` vid `a199cb4`: variantkort,
  kategorimappning och paketval för 5 g-familjerna i sju JS-källfiler.

Den här integrationen tar med körbar källkod. Råa testbilder, API-dumpar och
lokala testskript (ca 318 MB) finns kvar i arbetskopian
`hazey-storefront-task26/theme8/review/5g-variant-migration-2026-11/`.
De har inte lagts i `dev`.

## Status och kvarvarande arbete

- Nyehandel-produkterna 278–289 är utkast med lager 0 och är inte sökbara.
  De 46 gamla separata 5 g-produkterna är kvar. Koden visar de nya valen när
  produkterna aktiveras; den publicerar dem inte.
- Köpdel och katalogkort för fyra 5 g-familjer testades lokalt vid 393, 1440
  och 1920 px. D10 har ordinarie styckpris 595 kr samt 3-pack 1 660 kr och
  5-pack 2 645 kr i Nyehandel-utkasten enligt senaste adminrapporten.
- Klientens lagerspärr stoppar val över tillgängligt saldo. Nyehandels server
  kan fortfarande godta ett paket över variantlagret via direkt korganrop.
  Lagerdrag för en riktig paketorder är inte verifierat. Detta behöver lösas
  eller uttryckligen hanteras före publik lansering av paketen.
- Paketraderna i den dolda butikens kassa behöver Theme 8:s uppdaterade
  checkout-CSS när temat aktiveras. Den här integrationen aktiverar inget tema.
- D10/THCbA-innehåll behöver slutlig copy- och SEO-granskning före publik
  lansering; se originalgrenens `theme8/review/PDP-LANSERING-FRAGOR.md`.

Byggkontroll: `node build-theme8.js` och `node --check` på samtliga nio
ändrade JS-källfiler passerade i integrationsarbetskopian. Bildmanifestet
byggdes från det incheckade manifestet eftersom katalog-API:et inte gav
produkter i den här miljön.
