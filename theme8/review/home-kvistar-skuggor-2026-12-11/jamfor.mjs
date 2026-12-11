// Före | efter sida vid sida (samma scrollposition), bilder/jamfor-*.webp.
import { chromium } from "playwright"; import fs from "node:fs"; import path from "node:path"; import { execFileSync } from "node:child_process";
const DIR = path.dirname(new URL(import.meta.url).pathname), B = path.join(DIR, "bilder");
const b = await chromium.launch({ channel: "chrome", headless: true }); const p = await b.newPage();
for (const f of fs.readdirSync(B).filter(f => f.startsWith("fore-"))) {
  const k = f.slice(5, -5), [W, H] = k.split("-")[1].split("x").map(Number), s = Math.min(1, 1600 / W);
  const w = Math.round(W * s), h = Math.round(H * s);
  await p.setViewportSize({ width: w * 2 + 24, height: h + 40 });
  const src = n => "data:image/webp;base64," + fs.readFileSync(path.join(B, n)).toString("base64");
  await p.setContent(`<body style="margin:0;background:#222;font:600 15px system-ui;color:#fff;display:flex;gap:24px">${["fore", "efter"].map(t => `<div><div style="height:40px;line-height:40px;padding-left:8px">${t === "fore" ? "Före" : "Efter"} · ${k}</div><img src="${src(t + "-" + k + ".webp")}" style="display:block;width:${w}px;height:${h}px"></div>`).join("")}</body>`);
  const png = path.join(DIR, "run", "j.png"); await p.screenshot({ path: png });
  execFileSync("cwebp", ["-quiet", "-q", "82", png, "-o", path.join(B, `jamfor-${k}.webp`)]); fs.unlinkSync(png);
}
await b.close();
