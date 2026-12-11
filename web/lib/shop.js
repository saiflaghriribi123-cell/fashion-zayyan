/* Small helpers shared by the shop and the admin panel. */
import { CONFIG } from "./config";
import { COLORS, SIZE_SETS } from "./data";

export function money(n, lang) {
  const cur = (CONFIG.CURRENCY && CONFIG.CURRENCY[lang]) || "MAD";
  const v = Number(n) || 0;
  return `${v.toLocaleString("en-US").replace(/,/g, " ")} ${cur}`;
}

export function pick(lang, obj) {
  if (!obj) return "";
  return obj[lang] || obj.ar || obj.fr || obj.en || "";
}

export function productPhoto(p, index = 0) {
  if (p && p.photos && p.photos.length) {
    return p.photos[Math.min(index, p.photos.length - 1)];
  }
  return "";
}

export function colorHex(key) {
  return (COLORS[key] && COLORS[key].hex) || "#0F3D2E";
}

export function colorName(key, lang) {
  const c = COLORS[key];
  if (!c) return key;
  return c[lang] || c.ar;
}

export function sizeList(p) {
  if (p && Array.isArray(p.sizeList) && p.sizeList.length) {
    return p.sizeList.map((s) => (typeof s === "string" ? { v: s, label: s } : s));
  }
  const kind = (p && p.sizes) || "adult";
  if (kind === "kids") return SIZE_SETS.kids.map((k) => ({ v: k.v, label: k.ar }));
  if (kind === "numeric") return SIZE_SETS.numeric.map((s) => ({ v: s, label: s }));
  return SIZE_SETS.adult.map((s) => ({ v: s, label: s }));
}

export function sizeLabel(p, value, lang) {
  const found = sizeList(p).find((s) => s.v === value);
  if (!found) return value;
  if (found.label === found.v) return value;
  const row = SIZE_SETS.kids.find((k) => k.v === value);
  return row ? row[lang] || row.ar : found.label;
}

/* Normalised Moroccan phone for wa.me links: 0612… -> 212612… */
export function waNumber(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  if (!digits) return CONFIG.WHATSAPP_MAIN;
  if (digits.startsWith("212")) return digits;
  if (digits.startsWith("0")) return "212" + digits.slice(1);
  return digits;
}

export function waLink(number, text) {
  return `https://wa.me/${waNumber(number)}?text=${encodeURIComponent(text || "")}`;
}

export function generalWaText(t) {
  return t("wa.hello");
}

/** Plain-text WhatsApp message that repeats an order. */
export function orderText(order, lang, t) {
  const lines = [];
  lines.push(t("wa.orderTitle"));
  lines.push(`${t("wa.orderNo")}: ${order.number}`);
  lines.push("");
  lines.push(t("wa.items") + ":");
  order.items.forEach((it) => {
    const size = it.size ? ` / ${t("wa.size")}: ${it.size}` : "";
    const color = it.color ? ` / ${t("wa.color")}: ${colorName(it.color, lang)}` : "";
    lines.push(`• ${it.name}${size}${color} × ${it.qty} = ${money(it.price * it.qty, lang)}`);
  });
  lines.push("");
  lines.push(`${t("wa.subtotal")}: ${money(order.subtotal, lang)}`);
  lines.push(`${t("wa.delivery")}: ${order.delivery ? money(order.delivery, lang) : t("cart.free")}`);
  lines.push(`${t("wa.total")}: ${money(order.total, lang)}`);
  lines.push("");
  lines.push(t("wa.customer") + ":");
  lines.push(`${t("wa.name")}: ${order.name}`);
  lines.push(`${t("wa.phone")}: ${order.phone}`);
  lines.push(`${t("wa.city")}: ${order.city}`);
  lines.push(`${t("wa.address")}: ${order.address}`);
  if (order.notes) lines.push(`${t("wa.notes")}: ${order.notes}`);
  lines.push("");
  lines.push(`${t("wa.payment")}: ${t("wa.cod")}`);
  return lines.join("\n");
}

/** Random 6-character order code: FZ-XXXXXX. */
export function makeOrderNumber() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 6; i++) out += alphabet[Math.floor(Math.random() * alphabet.length)];
  return "FZ-" + out;
}

export function itemKey(id, size, color) {
  return `${id}|${size || ""}|${color || ""}`;
}
