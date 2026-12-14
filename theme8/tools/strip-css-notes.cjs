"use strict";

/* Spara kommentarerna i källan. I leveransfilen lämnar vi radbrytningarna
   för felsökning och hoppar över fristående arbetsanteckningar mellan hela regler. Ändra
   aldrig mellanslag i väljare, strängar, url() eller variabelvärden. */
module.exports = function stripCssNotes(css) {
  let quote = "", start = 0, result = "", depth = 0, braces = 0;
  for (let i = 0; i < css.length; i++) {
    const ch = css[i];
    if (ch === "\\") { i++; continue; }
    if (quote) {
      if (ch === quote) quote = "";
      continue;
    }
    if (ch === "'" || ch === '"') { quote = ch; continue; }
    if (ch === "(") depth++;
    if (ch === ")" && depth) depth--;
    if (!depth && ch === "{") braces++;
    if (!depth && ch === "}" && braces) braces--;
    if (ch !== "/" || css[i + 1] !== "*") continue;
    const end = css.indexOf("*/", i + 2);
    if (end < 0) return css;
    const block = css.slice(i, end + 2);
    const lineStart = css.lastIndexOf("\n", i) + 1;
    const next = css.indexOf("\n", end + 2);
    if (!depth && !braces && !css.slice(lineStart, i).trim() && !css.slice(end + 2, next < 0 ? css.length : next).trim() &&
        !/^\/\*\s*[!#@]/.test(block) && !/copyright|licen[cs]e|@preserve|©/i.test(block)) {
      result += css.slice(start, i) + block.replace(/[^\r\n]+/g, "");
      start = end + 2;
    }
    i = end + 1;
  }
  return result + css.slice(start);
};
