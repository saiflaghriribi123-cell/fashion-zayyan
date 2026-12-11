"use client";

import { useMemo, useState } from "react";
import { useShop } from "./Providers";
import { COLORS } from "@/lib/data";
import {
  colorHex,
  colorName,
  itemKey,
  money,
  pick,
  productPhoto,
  sizeLabel,
  sizeList,
  waLink,
} from "@/lib/shop";
import { CONFIG } from "@/lib/config";

const CATS = ["all", "traditional", "modern", "velvet", "girls", "kaftan", "accessories"];

function ProductCard({ p }) {
  const { t, lang, addToCart, settings, notify } = useShop();
  const sizes = sizeList(p);
  const colors = p.colors && p.colors.length ? p.colors : ["emerald"];
  const [size, setSize] = useState(sizes[0]?.v || "M");
  const [color, setColor] = useState(colors[0]);
  const [qty, setQty] = useState(1);

  const photo = productPhoto(p);
  const name = pick(lang, p.name);
  const desc = pick(lang, p.desc);
  const out = p.stock <= 0;
  const low = p.stock > 0 && p.stock <= 3;

  function add() {
    if (out) return;
    addToCart(
      {
        id: p.id,
        name,
        price: p.price,
        photo,
        size,
        color,
        qty,
        sizeKind: p.sizes,
      },
      itemKey(p.id, size, color)
    );
  }

  function orderNow() {
    const text = [
      t("wa.product") + ":",
      `${name} — ${money(p.price, lang)}`,
      `${t("wa.size")}: ${sizeLabel(p, size, lang)}`,
      `${t("wa.color")}: ${colorName(color, lang)}`,
      `${t("wa.qty")}: ${qty}`,
    ].join("\n");
    window.open(waLink(settings.whatsapp_main, text), "_blank", "noopener");
  }

  return (
    <article className={`card${out ? " is-out" : ""}`} data-id={p.id}>
      <div className="card-media">
        {p.oldPrice ? <span className="tag tag-promo">{t("card.promo")}</span> : null}
        {p.isBest ? <span className="tag tag-best">{t("card.best") || "Best"}</span> : null}
        {!p.oldPrice && !p.isBest && p.isNew ? <span className="tag">{t("card.new")}</span> : null}
        {photo ? (
          <img src={photo} alt={name} width="800" height="1000" loading="lazy" decoding="async" />
        ) : (
          <div className="card-noimg" aria-hidden="true" />
        )}
      </div>
      <div className="card-body">
        <p className="card-cat">{t("f." + (p.category || "all"))}</p>
        <h3>{name}</h3>
        {desc ? <p className="card-desc">{desc}</p> : null}
        <div className="price">
          <strong>{money(p.price, lang)}</strong>
          {p.oldPrice ? <s>{money(p.oldPrice, lang)}</s> : null}
        </div>
        {out ? (
          <p className="stock-badge out">{t("collection.empty")}</p>
        ) : low ? (
          <p className="stock-badge">{t("card.stock", { x: p.stock })}</p>
        ) : null}

        <div className="card-opts">
          <div className="opt">
            <span className="opt-label">{t("card.size")}</span>
            {p.sizes === "kids" ? (
              <select className="select" value={size} onChange={(e) => setSize(e.target.value)}>
                {sizes.map((s) => (
                  <option key={s.v} value={s.v}>
                    {sizeLabel(p, s.v, lang)}
                  </option>
                ))}
              </select>
            ) : (
              <div className="chips" role="group" aria-label={t("card.size")}>
                {sizes.map((s) => (
                  <button
                    key={s.v}
                    type="button"
                    className="size-chip"
                    aria-pressed={size === s.v}
                    onClick={() => setSize(s.v)}
                  >
                    {s.v}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="opt">
            <span className="opt-label">{t("card.color")}</span>
            <div className="swatches" role="group" aria-label={t("card.color")}>
              {colors.map((c, i) => (
                <button
                  key={c}
                  type="button"
                  className="swatch"
                  aria-pressed={color === c}
                  title={colorName(c, lang)}
                  aria-label={colorName(c, lang)}
                  style={{ background: colorHex(c) }}
                  onClick={() => setColor(c)}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="card-actions">
          <div className="qty-row">
            <div className="qty">
              <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="−">
                −
              </button>
              <span>{qty}</span>
              <button type="button" onClick={() => setQty((q) => q + 1)} aria-label="+">
                +
              </button>
            </div>
            <button className="btn btn-emerald" type="button" onClick={add} disabled={out}>
              {t("card.add")}
            </button>
          </div>
          <button className="btn btn-wa" type="button" onClick={orderNow} disabled={out}>
            <svg viewBox="0 0 24 24" fill="currentColor" width="17" height="17">
              <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 20Z" />
            </svg>
            {t("card.order")}
          </button>
        </div>
      </div>
    </article>
  );
}

export function ProductGrid({ products, emptyText }) {
  if (!products.length) {
    return (
      <p className="grid-empty" role="status">
        {emptyText}
      </p>
    );
  }
  return (
    <div className="grid-products">
      {products.map((p) => (
        <ProductCard key={p.id} p={p} />
      ))}
    </div>
  );
}

export function Bestsellers({ products }) {
  const { t } = useShop();
  const list = useMemo(() => {
    const best = products.filter((p) => p.isBest).slice(0, 4);
    if (best.length) return best;
    const ids = CONFIG.BEST_SELLERS || [];
    return ids.map((id) => products.find((p) => p.id === id)).filter(Boolean);
  }, [products]);

  if (!list.length) return null;

  return (
    <section className="section" id="bestsellers" style={{ paddingTop: 24 }}>
      <div className="container">
        <div className="section-head reveal">
          <p className="eyebrow">{t("bestsellers.eyebrow")}</p>
          <h2>{t("bestsellers.title")}</h2>
          <hr className="gold-rule" style={{ marginInline: "auto" }} />
          <p>{t("bestsellers.sub")}</p>
        </div>
        <ProductGrid products={list} emptyText={t("collection.empty")} />
      </div>
    </section>
  );
}

export default function Collection({ products }) {
  const { t, lang } = useShop();
  const [cat, setCat] = useState("all");
  const [q, setQ] = useState("");
  const [color, setColor] = useState("");
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");

  const colors = useMemo(() => {
    const set = new Set();
    products.forEach((p) => (p.colors || []).forEach((c) => set.add(c)));
    return [...set].filter((c) => COLORS[c]);
  }, [products]);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return products.filter((p) => {
      if (cat !== "all" && !(p.cats || []).includes(cat)) return false;
      if (color && !(p.colors || []).includes(color)) return false;
      if (min !== "" && Number(p.price) < Number(min)) return false;
      if (max !== "" && Number(p.price) > Number(max)) return false;
      if (!needle) return true;
      const bag = [pick(lang, p.name), pick(lang, p.desc)].join(" ").toLowerCase();
      return bag.includes(needle);
    });
  }, [products, cat, color, min, max, q, lang]);

  const filtered = cat !== "all" || color || min || max || q.trim();

  return (
    <section className="section" id="collection">
      <div className="container">
        <div className="section-head reveal">
          <p className="eyebrow">{t("collection.eyebrow")}</p>
          <h2>{t("collection.title")}</h2>
          <hr className="gold-rule" style={{ marginInline: "auto" }} />
          <p>{t("collection.sub")}</p>
        </div>

        <div className="search-bar">
          <input
            type="search"
            className="input"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t("search.placeholder")}
            aria-label={t("search.placeholder")}
          />
          <select
            className="select"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            aria-label={t("card.color")}
          >
            <option value="">{t("card.color")}</option>
            {colors.map((c) => (
              <option key={c} value={c}>
                {colorName(c, lang)}
              </option>
            ))}
          </select>
          <div className="price-range">
            <input
              type="number"
              className="input"
              placeholder={t("filter.min") || "min"}
              min="0"
              value={min}
              onChange={(e) => setMin(e.target.value)}
              aria-label={t("filter.min") || "min"}
            />
            <span>—</span>
            <input
              type="number"
              className="input"
              placeholder={t("filter.max") || "max"}
              min="0"
              value={max}
              onChange={(e) => setMax(e.target.value)}
              aria-label={t("filter.max") || "max"}
            />
          </div>
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              setCat("all");
              setColor("");
              setMin("");
              setMax("");
              setQ("");
            }}
          >
            {t("filter.reset")}
          </button>
        </div>

        <div className="filters" role="group" aria-label={t("collection.title")}>
          {CATS.map((c) => (
            <button
              key={c}
              type="button"
              className={`chip${cat === c ? " active" : ""}`}
              aria-pressed={cat === c}
              onClick={() => setCat(c)}
            >
              {c === "all" ? t("f.all") : t("f." + c)}
            </button>
          ))}
        </div>

        <ProductGrid products={list} emptyText={t("collection.empty")} />
        {filtered && list.length ? <p className="grid-count">{list.length}</p> : null}
      </div>
    </section>
  );
}
