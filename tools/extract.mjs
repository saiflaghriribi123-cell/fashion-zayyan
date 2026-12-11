// Move the old single-file app's CSS and translations into the Next.js app.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const root = new URL("../", import.meta.url);
const html = readFileSync(new URL("index.html", root), "utf8");

// ---- CSS ----
const styleEnd = html.indexOf("</style>");
const styleStart = html.indexOf("<style>");
const css = html.slice(styleStart + 7, styleEnd);
mkdirSync(new URL("web/app", root), { recursive: true });
writeFileSync(
  new URL("web/app/globals.css", root),
  "/* Fashion Zayyan - global styles (from the original index.html) */\n" + css.trim() + "\n"
);

// ---- I18N ----
const key = "const I18N = {";
const i18nStart = html.indexOf(key);
if (i18nStart < 0) throw new Error("I18N not found");
let i = i18nStart + key.length - 1;
let depth = 0;
let end = -1;
let inStr = null;
for (; i < html.length; i++) {
  const c = html[i];
  if (inStr) {
    if (c === "\\") { i++; continue; }
    if (c === inStr) inStr = null;
    continue;
  }
  if (c === '"' || c === "'" || c === "`") { inStr = c; continue; }
  if (c === "{") depth++;
  else if (c === "}") {
    depth--;
    if (depth === 0) { end = i + 1; break; }
  }
}
if (end < 0) throw new Error("I18N end not found");
const i18nBody = html.slice(i18nStart, end);
mkdirSync(new URL("web/lib", root), { recursive: true });
writeFileSync(
  new URL("web/lib/i18n.js", root),
  "/* Translations from the original single-file app. */\n" +
    i18nBody.replace(/^const I18N = /, "export const I18N = ") +
    "\n\nexport const LANGS = ['ar', 'fr', 'en'];\n\nexport function t(lang, key, fallback) {\n  const bag = I18N[lang] || I18N.ar;\n  const v = bag[key];\n  return v === undefined ? (fallback !== undefined ? fallback : key) : v;\n}\n"
);

// ---- CONFIG ----
const cfgKey = "const CONFIG = {";
const cfgStart = html.indexOf(cfgKey);
let j = cfgStart + cfgKey.length - 1;
let d2 = 0;
let cfgEnd = -1;
let str = null;
for (; j < html.length; j++) {
  const c = html[j];
  if (str) {
    if (c === "\\") { j++; continue; }
    if (c === str) str = null;
    continue;
  }
  if (c === '"' || c === "'" || c === "`") { str = c; continue; }
  if (c === "{") d2++;
  else if (c === "}") {
    d2--;
    if (d2 === 0) { cfgEnd = j + 1; break; }
  }
}
const cfgBody = html.slice(cfgStart, cfgEnd).replace(/^const CONFIG = /, "export const CONFIG = ");
writeFileSync(new URL("web/lib/config.js", root), "/* Shop config from the original app. */\n" + cfgBody + "\n");

console.log("css", css.length, "i18n", i18nBody.length, "config", cfgBody.length);
