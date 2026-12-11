import { readFileSync, writeFileSync } from "node:fs";

const path = new URL("../web/lib/i18n.js", import.meta.url);
let text = readFileSync(path, "utf8");

const blocks = {
  ar: {
    "bestsellers.eyebrow": "مختاراتنا",
    "bestsellers.title": "الأكثر مبيعا",
    "bestsellers.sub": "موديلات يطلبها زبوناتنا أكثر.",
    "card.best": "الأكثر مبيعا",
    "filter.min": "من",
    "filter.max": "إلى",
    "filter.reset": "إعادة تعيين",
    "search.placeholder": "ابحثي عن موديل...",
  },
  fr: {
    "bestsellers.eyebrow": "Nos coups de cœur",
    "bestsellers.title": "Meilleures ventes",
    "bestsellers.sub": "Les modèles que nos clientes demandent le plus.",
    "card.best": "Meilleure vente",
    "filter.min": "Min",
    "filter.max": "Max",
    "filter.reset": "Réinitialiser",
    "search.placeholder": "Rechercher un modèle…",
  },
  en: {
    "bestsellers.eyebrow": "Our picks",
    "bestsellers.title": "Best sellers",
    "bestsellers.sub": "The styles our customers order most.",
    "card.best": "Best seller",
    "filter.min": "Min",
    "filter.max": "Max",
    "filter.reset": "Reset",
    "search.placeholder": "Search a style…",
  },
};

for (const [lang, keys] of Object.entries(blocks)) {
  const marker = `  ${lang}: {`;
  const start = text.indexOf(marker);
  if (start < 0) throw new Error("lang block not found: " + lang);
  if (text.slice(start, start + 400).includes("bestsellers.title")) {
    console.log("skip", lang);
    continue;
  }
  const insertAt = start + marker.length;
  const lines = Object.entries(keys)
    .map(([k, v]) => `    '${k}': '${v.replace(/'/g, "\\'")}',`)
    .join("\n");
  text = text.slice(0, insertAt) + "\n" + lines + text.slice(insertAt);
}

writeFileSync(path, text);
console.log("done");
