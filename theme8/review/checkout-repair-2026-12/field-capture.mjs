// Läser Theme 8:s inklistrade CSS-fält (<style id="nyts">) i kassan. Bara läsning.
import { chromium } from "playwright"; import fs from "node:fs";
const b = await chromium.launch(); const p = await b.newPage();
await p.goto("https://hazeyse.nyehandel.se/sv/checkout?preview=v9kzdmqz4w60l5n", { waitUntil: "domcontentloaded", timeout: 60000 });
await p.waitForTimeout(3000);
fs.writeFileSync(process.argv[2], await p.evaluate(() => document.getElementById("nyts")?.textContent || ""));
await b.close();
