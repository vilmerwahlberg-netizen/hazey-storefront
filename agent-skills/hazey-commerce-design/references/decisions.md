# Design decisions and rejections

This file records durable human decisions, not agent opinions. Add an entry only after the user explicitly accepts or rejects a material direction. Keep entries short and preserve their date and scope.

## Accepted product and brand truths

- Hazey should appear market-leading, expensive, thoughtful, cool, serious, and trustworthy.
- The cultural direction combines West Coast, surf, hippie, rap, cannabis, friendliness, and controlled playfulness. “Childish” is not the right exclusion: reject infantilizing, cheap, mascot-like, toy-like, or credibility-damaging execution, while preserving warmth, charm, softness, humor, and visual surprise.
- Conversion and customer journey outrank decorative spectacle.
- Relevant motion and interaction are desirable when they do not block browsing or purchase.
- Delivery, analysis/content transparency, domestic fulfilment/no cross-border shipping, and genuine reviews are core trust material.
- Desktop deserves a dedicated composition rather than enlarged mobile.

## Rejected outcomes

- The current repeated cream/white rounded-card treatment is too flat, safe, and visually generic as a complete homepage direction.
- Technical correctness, green tests, or pixel measurements alone are not evidence that the design is premium.
- Small spacing, radius, shadow, and hover adjustments are not an acceptable answer to a requested visual redesign.
- Autoplay-only hero control, a carousel that cannot loop, image zoom/crop drift, and reveal animations that complete before the user scrolls are rejected.
- 2026-10-09 | sitewide product cards | rejected | Round dark-green purchase buttons containing only a plus sign | They look generic/vibecoded, communicate the action too weakly, and were already rejected on the homepage; use a compact text-labelled purchase action instead.

## Provisional, not locked

- Working art-direction label: California Editorial Apothecary / West Coast Counterculture Commerce.
- Cream, olive, serif, and orange are available brand materials, but their current proportions and repeated card treatment are not locked.
- A 3D hero cube may become a signature interaction if crop, usability, performance, looping, and reduced motion are all correct.
- Apple-like polish is desirable as a motion quality bar, not as permission for scroll-jacking, gratuitous glass, or animation on every element.

## Recorded decisions

- 2026-10-09 | category pages, Alla Vapes pilot | accepted | Use `theme8/review/category-redesign-build-reference-2026-10/07-final-hybrid-sunset-editorial.png` as the primary visual reference: editorial paper-to-coast composition, visible sunset photography, integrated olive quiz surface, compact filters and labelled rectangular purchase actions | It combines the clearest commerce layout with stronger Hazey identity and avoids the washed-out white overlay.
- 2026-10-09 | category hero details | accepted | H1 and adjacent editorial marks/handwritten decorative details should use Hazey green; orange remains a controlled CTA and active-filter accent | This keeps the decorative layer coherent with the brand rather than introducing unrelated black/grey ink.
- 2026-10-09 | Alla Vapes information architecture | accepted | Alla Vapes is the unified shopping surface for vapes, carts and refills; carts and refills are product-type filters within the page rather than separate category journeys. Batteries remain under Tillbehör and may be cross-sold contextually with carts | Customers should compare these closely related formats in one catalog instead of being sent between fragmented landing pages.
- 2026-10-13 | Alla Vapes discovery taxonomy | accepted, provisional | Cannabinoid and commercial series are intentionally treated as one combined filter/search dimension for now, with grouped presentation allowed inside the same control | Customers currently search for Hazey's single-supplier series and cannabinoid families in the same way; separating them would add friction. Revisit only through a later explicit taxonomy decision.
- 2026-10-13 | Alla Vapes volume filters after catalog migration | accepted | The intended assortment sizes are 1 ml carts, 2 ml carts, 2 ml vapes, 5 ml vapes and 10 ml refills; 0.5 ml and 1+1 ml are legacy values that should disappear once the real catalog migration is complete | Filters must be derived from the migrated live assortment and must not preserve obsolete sizes merely because they occur in the current Nyehandel data.
- 2026-10-16 | Faraoh PDP final visual direction | accepted | Use `theme8/review/pdp-final-handoff-2026-10/01-accepted-mobile-direction.png` as the locked mobile composition and `02-accepted-desktop-v2-direction.png` as the desktop structural direction: warm nuanced sand canvas, aligned desktop first viewport, centered compact strain rail and an open botanical product overview blended into the page rather than a dark campaign block | The mobile proposal feels coherent and warm; Desktop V2 corrects the mismatched column heights and pasted-in high-contrast product-story treatment. Future rounds should refine components instead of replacing this visual world.
- 2026-10-21 | global header | accepted | Use one compact, centered translucent glass bubble on desktop with adaptive light/dark content and semi-sticky behavior: remain initially, hide after meaningful downward scroll, return after upward intent | It preserves the hero beneath, reduces dead width, and keeps navigation available without becoming a permanently covering solid bar.
- 2026-10-21 | desktop content geometry | accepted | Finished commerce surfaces use a centered large-screen content cap and shared alignment rather than stretching grids and text indefinitely; heroes and atmospheric decoration may use deliberate wider exceptions | The previous full-width scaling felt zoomed and budget-like on 1920px displays.
- 2026-10-21 | category filter dock | accepted | Keep the full filter row in normal flow and reveal a compact translucent desktop dock from the left only after that row has left view; never show both simultaneously and never show the dock on mobile | This preserves conversion access without producing two stacked hero/header-like bars.
- 2026-10-22 | control styling | rejected | Oversized monotone pill rows, bright white full-width filter bands, and duplicated sticky navigation blocks | They compete with product content, feel template-generated, and create unclear hierarchy.
- 2026-10-22 | broad format-category pages | accepted | Systemize the accepted Alla Vapes macro composition with the integrated warm filter shelf; keep the page format fixed and use the primary shelf for real available series/cannabinoid families, while series hubs and series × format pages retain format navigation | A shopper entering Alla Buds or Allt Hasch is choosing within that format, so Vapes/Carts/Buds/Hasch tabs are the wrong primary axis and the older white toolbar treatment is visually rejected.
- 2026-10-22 | filtered broad-category state | rejected | A query/filter-state classification must never switch the page back to the legacy `Produkttyp` + `Serier` composition or otherwise choose its visual template | Route identity, active filters and visual presentation are separate concerns; the filtered and unfiltered states of a broad category must retain the same accepted shell.
- 2026-11-12 | blog index + article (/sv/posts) | accepted | Use concept "A Tidskrift" (`theme8/review/blog-seo-2026-11/concepts/a-tidskrift.html`): editorial paper, large serif heading, one lead story, numbered two-column list with rules instead of cards; article with centered head, wide image, 680px reading column, side table of contents, previous/next and a horizontal "Läs vidare" rail | Chosen by Vilmer over "B Arkiv" (olive knowledge bank) and "C Läsflöde" (image-led bento); reads as a credible editorial journal and works for the 38 articles without images.
- 2026-11-12 | blog archive /sv/posts | accepted | Rebuild the library in direction B (`HZY/design/blog-library-2026-11-12/concept-b-{393,1440}.png`): olive hero kept lower than the sketch, topic column (horizontal row on mobile), prominent search field with button, scannable text list with rules and arrow, one "Ur arkivet" feature with a real cover image; supersedes the "A Tidskrift" archive layout (article pages keep A) | Chosen by Vilmer for findability across 75 articles; dates are not shown in the list because Nyehandel's archive cards omit the year.
- 2026-12-04 | series and cannabinoid category heroes | accepted for preview rollout | Use the Magic Sauce hero treatment on the eight agreed categories, including THCaB for now | Share the textured broken desktop edge and mobile plaster transition. Each page keeps its assortment, controls and background tone.

- 2026-12-14 | Alla Carts | accepted direction | Use the same format template as Alla Vapes, Alla Buds and Allt Hasch | The previous template felt unrelated to the rest of the catalogue.
- 2026-12-14 | Butik | rejected | The previous green shop hero belongs to the old theme | Use the current visual language. Navigation and consolidation are a separate decision.

- 2026-12-14 | Catalog templates | accepted | Keep format and series pages visually related while preserving their different product groupings, links and manufacturer disclosures. Keep current product cards and product shots in this pass. | Shoppers need a consistent store and the original assortment.
- 2026-12-14 | Collection heroes | accepted | Keep the mobile shoreline transition. Use a broken plaster edge on desktop and remove the round coastal stamp. | The mobile transition is the visual reference.

## Entry format

`YYYY-MM-DD | scope | accepted/rejected | decision | reason`

Do not rewrite prior entries to make later work appear consistent. Append corrections.

- 2026-12-15 | Product pages | rejected | The first flat beige implementation and staged AI beach behind the product are both rejected. Keep the actual product cutout or genuine studio photography. Carry the selected reference through the plaster, light, navigation, compact facts and continuous shelf. Make real lab reports easy to find at variant selection. | The product must feel authentic, and the design must hold up next to the reference.

- 2026-12-15 | Product galleries and discovery | rejected | The stone ledge and staged scenery competed with the product. Use a light, quiet surface with a soft floating shadow under the original photo. Show the selected product’s own variants and matching lab reports before separate recommendations. Link the rating below the title to the product reviews. | The owner wants clear product information, with the coastal style expressed in warm light, glass and restrained details.

- 2026-12-15 | Product pages, variant display | accepted | Keep a single browsable line of original packs as in reference B, with soft directional shadows, no stone and no separate background tiles. Keep the report link separate from the selection. | The owner prefers seeing the range together. Other products have their own carousel further down.
