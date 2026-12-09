// 2 ml-kontroll: previewn (dev) mot lokal kandidat, samma bredd, första skärmen + helsida.
import fs from "node:fs"; import { PNG } from "pngjs"; import pixelmatch from "pixelmatch";
const [A, B] = process.argv.slice(2);
for (const f of fs.readdirSync(`shots/${A}`).filter(f => /^ms2-.*\.png$/.test(f))) {
  const a = PNG.sync.read(fs.readFileSync(`shots/${A}/${f}`)), b = PNG.sync.read(fs.readFileSync(`shots/${B}/${f}`));
  if (a.width !== b.width || a.height !== b.height) { console.log(f, "storlek", a.width + "x" + a.height, "vs", b.width + "x" + b.height); continue; }
  const d = new PNG({ width: a.width, height: a.height });
  const n = pixelmatch(a.data, b.data, d.data, a.width, a.height, { threshold: 0.1 });
  console.log(f, n, (100 * n / (a.width * a.height)).toFixed(3) + " %");
  if (n) fs.writeFileSync(`shots/diff-${f}`, PNG.sync.write(d));
}
