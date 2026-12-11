// List translation keys used in components but missing from lib/i18n.js
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, extname } from "node:path";

const root = "web";
const used = new Set();

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walk(p);
    else if ([".js", ".jsx"].includes(extname(p))) {
      const text = readFileSync(p, "utf8");
      for (const m of text.matchAll(/\bt\("([a-zA-Z][a-zA-Z0-9_.]*)"\)/g)) used.add(m[1]);
    }
  }
}
walk(join(root, "components"));
walk(join(root, "app"));

const i18n = readFileSync(join(root, "lib/i18n.js"), "utf8");
const arStart = i18n.indexOf("ar: {");
const frStart = i18n.indexOf("fr: {");
const ar = i18n.slice(arStart, frStart);
const keys = new Set([...ar.matchAll(/'([a-zA-Z][a-zA-Z0-9_.]*)'\s*:/g)].map((m) => m[1]));
keys.add("docTitle");

const missing = [...used].filter((k) => !keys.has(k)).sort();
console.log(missing.join("\n"));
console.log("-- total used:", used.size, "missing:", missing.length);
