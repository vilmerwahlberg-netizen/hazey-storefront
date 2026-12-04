// node crop.mjs src.png out.png x y w h scale   |   node crop.mjs src.png --px x,y x,y ...
import fs from "node:fs"; import { PNG } from "pngjs";
const [src, out, ...a] = process.argv.slice(2); const img = PNG.sync.read(fs.readFileSync(src));
const at = (x, y) => { const i = (y * img.width + x) << 2; return [img.data[i], img.data[i + 1], img.data[i + 2]]; };
if (out === "--px") { for (const s of a) { const [x, y] = s.split(",").map(Number); const c = at(x, y); console.log(s, c.join(","), "#" + c.map(v => v.toString(16).padStart(2, "0")).join("")); } process.exit(0); }
if (out === "--rows") { // luminance profile along column x from y0..y1 step: prints transitions
  const [x, y0, y1] = a.map(Number); let prev = null; for (let y = y0; y < y1; y++) { const c = at(x, y); const k = c.join(","); if (k !== prev) { console.log(y, k); prev = k; } } process.exit(0); }
const [x, y, w, h, s = 1] = a.map(Number); const o = new PNG({ width: Math.round(w * s), height: Math.round(h * s) });
for (let j = 0; j < o.height; j++) for (let i = 0; i < o.width; i++) { const c = at(Math.min(img.width - 1, x + Math.floor(i / s)), Math.min(img.height - 1, y + Math.floor(j / s))); const k = (j * o.width + i) << 2; o.data[k] = c[0]; o.data[k + 1] = c[1]; o.data[k + 2] = c[2]; o.data[k + 3] = 255; }
fs.writeFileSync(out, PNG.sync.write(o));
