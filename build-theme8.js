const fs = require("fs");
const path = require("path");
const terser = require("terser");
const stripCssNotes = require("./theme8/tools/strip-css-notes.cjs");

const ROOT = path.join(__dirname, "theme8");
const OUT = path.join(__dirname, "dist", "theme8");

/* Startsidans bundle (dev-loadern väljer den för / och /sv): hela temat
   minus filer som bara gäller andra sidtyper. Uppmätt 2026-12-03 (theme8/
   review/perf-2026-12/r2): inga regler i CSS-filerna nedan matchar på
   startsidan, och JS-filernas moduler returnerar direkt när context.page
   inte är deras sidtyp; ingen kvarvarande fil använder deras exporter på
   startsidan. 85-pdp-pilot.js ligger kvar: varukorgen (84-cart.js) läser
   paketregistret därifrån på alla sidor. Övriga sidor laddar hela bundlen. */
const HOME_SKIP = new Set([
  "80-category.css", "80b-series-format.css", "81-series-hub.css", "81b-collection.css", "81c-coast.css", "81d-label.css", "82-product.css",
  "85-pdp-pilot.css", "85b-pdp-upsell.css", "85c-pdp-chapters.css", "85e-pdp-stage-authored.css",
  "85f-pdp-authored-r4.css", "85g-pdp-authored-r6.css", "85h-pdp-paper-polish.css", "97-product-surface.css", "98-product-choice.css", "99-pdp-universal.css", "99b-pdp-mixer.css", "99c-panel.css", "99d-testkit.css", "88g-offers.css", "86-checkout.css",
  "87-shop.css", "88a-bestsellers.css", "88b-landing.css", "88c-landing-format.css", "88d-landing-guide.css",
  "88e-landing-atlas.css", "88f-landing-hub.css", "89-service.css", "90-blog.css",
  "02b-panel.js", "80-category.js", "80a-testkit.js", "81-series-hub.js", "81b-collection.js", "81d-catalogue.js", "82-product.js", "83-pdp-purchase.js", "85c-pdp-content.js",
  "85d-pdp-chapters.js", "85f-pdp-faq.js", "85g-product-pairing.js", "85h-pdp-surface.js", "85i-pdp-strains.js", "85j-pdp-mixer.js", "85k-review-archive.js", "85l-pdp-monitor.js", "88g-offers.js", "87-shop.js", "88a-bestsellers.js", "88b-landing.js", "88d-landing-guide.js",
  "88e-landing-atlas.js", "88f-landing-hub.js", "89-service.js", "90-blog.js"
]);

function concatDir(name, ext, transform, skip) {
  const dir = path.join(ROOT, name);
  return fs.readdirSync(dir)
    .filter((file) => file.endsWith(ext) && !(skip && skip.has(file)))
    .sort()
    .map((file) => { const t = fs.readFileSync(path.join(dir, file), "utf8"); return transform ? transform(file, t) : t; })
    .join("\n");
}

/* TASK 25c: hubbens kortregler får en PDP-gren för tillverkarrutan på
   Magic Sauce-PDP:erna (samma komponent och kort som på hubben). Se
   theme8/tools/scope-sibling-cards.js. */
function siblingCardScope(file, text) {
  const S = require(path.join(ROOT, "tools", "scope-sibling-cards.js"));
  if (S.FILES.indexOf(file) === -1) return text;
  const r = S.scopeCss(text);
  if (!r.count) throw new Error("scope-sibling-cards: inga kortselektorer i " + file);
  return r.css;
}

/* TASK 17C: bildmanifestet (theme8/js/03b-media-manifest.js) uppdateras
   först -- inkrementellt, bara nya produktbilder klassas. I CI, utan nät
   eller utan webbläsare behålls det incheckade manifestet och bygget
   fortsätter; se theme8/tools/media-manifest.mjs. */
function mediaManifest() {
  const { spawnSync } = require("child_process");
  const r = spawnSync(process.execPath, [path.join(ROOT, "tools", "media-manifest.mjs"), "--build"], { stdio: "inherit" });
  if (r.status !== 0) console.warn("bildmanifest: generatorn misslyckades -- använder incheckat manifest");
}

/* TASK 21: kassan kör inte temats JavaScript, så paketradernas kundnamn
   och bildruta kan bara sättas med CSS där. Reglerna genereras ur samma
   tabell som PDP:n och minicarten använder (theme8/js/03c-package-table.js),
   nycklade på paketets egen länk (href). Inga produktbild-URL:er i CSS --
   paketrutan blir en lugn textruta tills paketet har en egen bild i admin. */
function packageCheckoutCss() {
  const vm = require("vm");
  const sandbox = { window: { HZ8: {} } };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, "js", "03c-package-table.js"), "utf8"), sandbox);
  const T = sandbox.window.HZ8.packageTable || {};
  const q = (t) => JSON.stringify(String(t));
  const S = "body.checkout-page .checkout-items-summary article.item";
  const out = ["/* GENERERAD av build-theme8.js ur theme8/js/03c-package-table.js (TASK 21) -- redigera tabellen, inte detta block. */"];
  Object.keys(T).forEach((pid) => {
    T[pid].packs.forEach((e) => {
      const a = `a[href$=${q(e.route)}]`;
      const name = `${T[pid].label}\u00a0·\u00a0${e.qty}\u2011pack`;
      /* Bildrutans serienamn: etiketten utan volym ("Magic Sauce 3.0"). */
      const series = T[pid].label.replace(/[\s\u00a0]+\d+[\s\u00a0]*ml$/i, "");
      out.push(
        `${S} ${a} > strong { visibility: hidden; font-size: 0 !important; line-height: 0 !important; }`,
        `${S} ${a} > strong::after { content: ${q(name)}; visibility: visible; display: block; color: inherit; font: 700 13px/1.3 var(--hz8-font-ui); }`,
        `${S}:has(${a}) .media img[src$="/images/no-image.png"] { visibility: hidden; }`,
        `${S}:has(${a}) .media { position: relative; }`,
        `${S}:has(${a}) .media::after { content: ${q(e.qty + "×")} / ""; position: absolute; inset: 0 0 30% 0; display: grid; place-items: center; background: transparent; color: var(--hz8-olive); font: 400 26px/1 var(--hz8-font-display); }`,
        `${S}:has(${a}) .media::before { content: ${q(series)} / ""; position: absolute; inset: auto 3px 12% 3px; z-index: 1; text-align: center; color: var(--hz8-olive); font: 500 7.5px/1.25 var(--hz8-font-ui); letter-spacing: .07em; text-transform: uppercase; }`,
        `${S}:has(${a}) .media { background: var(--co-pack, #e8ebdf) !important; }`
      );
    });
  });
  /* Nyehandels paketdelar upprepar basproduktens namn per rad -- visa
     bara antal och strain ("1 Styck x Gelato - Indica"). Gäller alla
     paketrader (bara de har .item__package). */
  out.push(
    `${S} .item__package__items > div { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 6px; }`,
    `${S} .item__package__items a > strong { display: none !important; }`,
    `${S} .item__package__items .option { margin-top: 0 !important; }`,
    `${S} .item__package__items .option > span { display: none; }`
  );
  return out.join("\n") + "\n";
}

async function build() {
  fs.mkdirSync(OUT, { recursive: true });
  mediaManifest();

  const css = stripCssNotes(concatDir("css", ".css", siblingCardScope));
  const js = concatDir("js", ".js");
  /* Vanlig säker Terser-komprimering och lokala variabelnamn. Inga
     unsafe-transformer, property-mangling eller borttagna publika HZ8-API:er. */
  const minified = await terser.minify(js, {
    compress: true,
    mangle: true,
    format: { comments: false }
  });

  if (minified.error || !minified.code) {
    throw minified.error || new Error("Theme 8 produced empty JavaScript");
  }

  fs.writeFileSync(path.join(OUT, "hazey-theme8.css"), css);
  fs.writeFileSync(path.join(OUT, "hazey-theme8.js"), js);
  fs.writeFileSync(path.join(OUT, "hazey-theme8.min.js"), minified.code);
  /* Innehållsversion för dev-loadern: CSS/JS hämtas som ?v=<hash> och kan
     därför cachas mellan besök; ett nytt bygge ger ny hash och ny URL. */
  const homeCss = stripCssNotes(concatDir("css", ".css", siblingCardScope, HOME_SKIP));
  const homeMin = await terser.minify(concatDir("js", ".js", null, HOME_SKIP), { compress: true, mangle: true, format: { comments: false } });
  if (homeMin.error || !homeMin.code) throw homeMin.error || new Error("Theme 8 home bundle produced empty JavaScript");
  fs.writeFileSync(path.join(OUT, "hazey-theme8-home.css"), homeCss);
  fs.writeFileSync(path.join(OUT, "hazey-theme8-home.min.js"), homeMin.code);
  const version = require("crypto").createHash("sha1").update(css).update(minified.code)
    .update(homeCss).update(homeMin.code).digest("hex").slice(0, 12);
  fs.writeFileSync(path.join(OUT, "build.json"), JSON.stringify({ v: version }) + "\n");
  /* The existing dev Pages workflow copies theme8/assets recursively. Keep
     the home bundle and version manifest there so no workflow edit is needed.
     CSS URLs are relative to the generated stylesheet's own directory. */
  const builtAssets = path.join(ROOT, "assets", "_built");
  fs.mkdirSync(builtAssets, { recursive: true });
  const publishedHomeCss = homeCss.replace(/url\(["']assets\//g, (match) => match.replace("assets/", "../"));
  if (/url\(["']?assets\//.test(publishedHomeCss)) throw new Error("Unrebased home CSS asset URL");
  fs.writeFileSync(path.join(builtAssets, "hazey-theme8-home.css"), publishedHomeCss);
  fs.writeFileSync(path.join(builtAssets, "hazey-theme8-home.min.js"), homeMin.code);
  fs.writeFileSync(path.join(builtAssets, "build.json"), JSON.stringify({ v: version }) + "\n");
  /* Kassan kör inte temats JS-loader -- den här filen är avsedd att
     klistras in i Theme 8:s CSS-fält (se theme8/blocks/CHECKOUT.md):
     bara tokens + kassans regler, med absoluta bild-URL:er eftersom
     relativa sökvägar inte fungerar i ett inklistrat CSS-fält. */
  const CHECKOUT_ASSET_BASE = process.env.HZ8_CHECKOUT_ASSET_BASE ||
    "https://vilmerwahlberg-netizen.github.io/hazey-storefront/theme8/assets/";
  const checkoutCss = ["00-foundation.css", "01-base.css", "86-checkout.css"]
    .map((file) => fs.readFileSync(path.join(ROOT, "css", file), "utf8"))
    .join("\n")
    .replace(/url\("assets\//g, 'url("' + CHECKOUT_ASSET_BASE);
  fs.writeFileSync(path.join(OUT, "hazey-theme8-checkout.css"), checkoutCss + "\n" + packageCheckoutCss());

  fs.cpSync(path.join(ROOT, "assets"), path.join(OUT, "assets"), {
    recursive: true,
    force: true
  });

  console.log("Theme 8 build complete:", OUT);
}

build().catch((error) => {
  console.error(error);
  process.exit(1);
});
