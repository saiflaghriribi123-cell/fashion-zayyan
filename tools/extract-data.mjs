// Extract static data objects (images, colours, sizes, cities) from the old app.
import { readFileSync, writeFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const html = readFileSync(new URL("index.html", root), "utf8");

function grab(name) {
  const key = `const ${name} = `;
  const start = html.indexOf(key);
  if (start < 0) throw new Error(name + " not found");
  let i = start + key.length;
  let depth = 0;
  let inStr = null;
  for (; i < html.length; i++) {
    const c = html[i];
    if (inStr) {
      if (c === "\\") { i++; continue; }
      if (c === inStr) inStr = null;
      continue;
    }
    if (c === '"' || c === "'" || c === "`") { inStr = c; continue; }
    if (c === "{" || c === "[") depth++;
    else if (c === "}" || c === "]") {
      depth--;
      if (depth === 0) return html.slice(start + key.length, i + 1);
    }
  }
  throw new Error(name + " end not found");
}

const parts = ["IMAGES", "COLORS", "SIZE_SETS", "CITIES"].map((n) => `export const ${n} = ${grab(n)};`);
const out = "/* Static shop data (images, colours, sizes, cities). */\n" + parts.join("\n\n") + "\n";
writeFileSync(new URL("web/lib/data.js", root), out);
console.log("data bytes", out.length);
