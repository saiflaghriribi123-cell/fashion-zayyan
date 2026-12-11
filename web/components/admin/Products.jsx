"use client";

import { useState } from "react";
import { COLORS } from "@/lib/data";
import { money } from "@/lib/shop";

const CATS = ["traditional", "modern", "velvet", "girls", "kaftan", "accessories"];
const SIZE_KINDS = ["adult", "numeric", "kids"];
const SIZES = {
  adult: ["S", "M", "L", "XL", "XXL"],
  numeric: ["38", "40", "42", "44", "46", "48"],
  kids: ["2-3", "4-5", "6-7", "8-9", "10-11"],
};
const EMPTY = {
  id: "",
  name_ar: "",
  name_fr: "",
  name_en: "",
  desc_ar: "",
  desc_fr: "",
  desc_en: "",
  category: "traditional",
  price: "",
  old_price: "",
  size_kind: "adult",
  sizes: [],
  colors: [],
  stock: "0",
  is_new: false,
  is_best: false,
  photos: [],
  available: true,
};

function slug(text) {
  return (
    (text || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 24) || "p"
  );
}

export default function Products({ t, lang, products, token, onReload, notify }) {
  const [form, setForm] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  function startNew() {
    setMsg("");
    setForm({ ...EMPTY, sizes: ["M", "L", "XL"], colors: ["emerald", "black"] });
  }

  function startEdit(p) {
    setMsg("");
    setForm({
      ...EMPTY,
      ...p.raw,
      price: String(p.raw.price ?? ""),
      old_price: p.raw.old_price ? String(p.raw.old_price) : "",
      stock: String(p.raw.stock ?? 0),
      sizes: p.raw.sizes || [],
      colors: p.raw.colors || [],
      photos: p.raw.photos || [],
      size_kind: p.raw.size_kind || "adult",
    });
  }

  function set(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function toggleIn(list, value) {
    return list.includes(value) ? list.filter((x) => x !== value) : [...list, value];
  }

  async function upload(files) {
    const list = Array.from(files || []);
    if (!list.length) return;
    setBusy(true);
    setMsg(t("adm.loading"));
    try {
      const { uploadPhoto } = await import("@/lib/db");
      const urls = [];
      for (const file of list) {
        urls.push(await uploadPhoto(token, file));
      }
      setForm((f) => ({ ...f, photos: [...(f.photos || []), ...urls] }));
      setMsg("");
    } catch (e) {
      setMsg(t("adm.error"));
    } finally {
      setBusy(false);
    }
  }

  function movePhoto(index, dir) {
    setForm((f) => {
      const photos = [...f.photos];
      const j = index + dir;
      if (j < 0 || j >= photos.length) return f;
      [photos[index], photos[j]] = [photos[j], photos[index]];
      return { ...f, photos };
    });
  }

  async function save() {
    setMsg("");
    if (!form.name_ar.trim() && !form.name_fr.trim() && !form.name_en.trim()) {
      setMsg(t("p.nameAr"));
      return;
    }
    if (!form.price || Number(form.price) <= 0) {
      setMsg(t("p.price"));
      return;
    }
    if (!form.sizes.length) {
      setMsg(t("p.pickSize"));
      return;
    }
    if (!form.colors.length) {
      setMsg(t("p.pickColor"));
      return;
    }

    const row = {
      id: form.id || `${slug(form.name_en || form.name_fr)}-${Date.now().toString(36).slice(-4)}`,
      name_ar: form.name_ar.trim(),
      name_fr: form.name_fr.trim(),
      name_en: form.name_en.trim(),
      desc_ar: form.desc_ar.trim(),
      desc_fr: form.desc_fr.trim(),
      desc_en: form.desc_en.trim(),
      category: form.category,
      price: Number(form.price),
      old_price: form.old_price ? Number(form.old_price) : null,
      size_kind: form.size_kind,
      sizes: form.sizes,
      colors: form.colors,
      stock: Number(form.stock) || 0,
      is_new: !!form.is_new,
      is_best: !!form.is_best,
      photos: form.photos,
      available: !!form.available,
      position: form.position || 0,
    };

    setBusy(true);
    try {
      const { upsertProduct } = await import("@/lib/db");
      await upsertProduct(token, row);
      notify(t("p.updated"));
      setForm(null);
      await onReload();
    } catch (e) {
      setMsg(t("adm.error"));
    } finally {
      setBusy(false);
    }
  }

  async function toggleAvailable(p, value) {
    try {
      const { setProductAvailable } = await import("@/lib/db");
      await setProductAvailable(token, p.id, value);
      await onReload();
    } catch {
      notify(t("adm.error"));
    }
  }

  async function remove(p) {
    if (!window.confirm(t("adm.confirmDelete"))) return;
    try {
      const { removeProduct } = await import("@/lib/db");
      await removeProduct(token, p.id);
      notify(t("p.deleted"));
      await onReload();
    } catch {
      notify(t("adm.error"));
    }
  }

  if (form) {
    const sizeOptions = form.sizes.filter((s) => !SIZES[form.size_kind].includes(s));
    return (
      <div className="p-form">
        <div className="a-toolbar">
          <button className="btn btn-outline btn-sm" type="button" onClick={() => setForm(null)}>
            {t("p.cancel")}
          </button>
          <h3>{form.id ? t("p.edit") : t("p.add")}</h3>
        </div>

        <div className="pf-grid">
          <div className="field">
            <label>{t("p.nameAr")}</label>
            <input className="input" value={form.name_ar} onChange={(e) => set("name_ar", e.target.value)} dir="rtl" />
          </div>
          <div className="field">
            <label>{t("p.nameFr")}</label>
            <input className="input" value={form.name_fr} onChange={(e) => set("name_fr", e.target.value)} dir="ltr" />
          </div>
          <div className="field">
            <label>{t("p.nameEn")}</label>
            <input className="input" value={form.name_en} onChange={(e) => set("name_en", e.target.value)} dir="ltr" />
          </div>
        </div>

        <div className="pf-grid">
          <div className="field pf-full">
            <label>{t("p.descAr")}</label>
            <textarea className="input" rows="2" value={form.desc_ar} onChange={(e) => set("desc_ar", e.target.value)} dir="rtl" />
          </div>
          <div className="field pf-full">
            <label>{t("p.descFr")}</label>
            <textarea className="input" rows="2" value={form.desc_fr} onChange={(e) => set("desc_fr", e.target.value)} dir="ltr" />
          </div>
          <div className="field pf-full">
            <label>{t("p.descEn")}</label>
            <textarea className="input" rows="2" value={form.desc_en} onChange={(e) => set("desc_en", e.target.value)} dir="ltr" />
          </div>
        </div>

        <div className="pf-grid">
          <div className="field">
            <label>{t("p.category")}</label>
            <select className="select" value={form.category} onChange={(e) => set("category", e.target.value)}>
              {CATS.map((c) => (
                <option key={c} value={c}>
                  {t("f." + c)}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>{t("p.price")}</label>
            <input className="input" type="number" min="0" value={form.price} onChange={(e) => set("price", e.target.value)} dir="ltr" />
          </div>
          <div className="field">
            <label>{t("p.oldPrice")}</label>
            <input className="input" type="number" min="0" value={form.old_price} onChange={(e) => set("old_price", e.target.value)} dir="ltr" />
          </div>
          <div className="field">
            <label>{t("p.stock")}</label>
            <input className="input" type="number" min="0" value={form.stock} onChange={(e) => set("stock", e.target.value)} dir="ltr" />
          </div>
        </div>

        <div className="field">
          <label>{t("p.sizes")}</label>
          <div className="chips-wrap">
            {SIZE_KINDS.map((k) => (
              <button
                key={k}
                type="button"
                className={`chip${form.size_kind === k ? " active" : ""}`}
                onClick={() => set("size_kind", k)}
              >
                {k}
              </button>
            ))}
          </div>
          <div className="chips-wrap" style={{ marginTop: 8 }}>
            {SIZES[form.size_kind].map((s) => (
              <button
                key={s}
                type="button"
                className={`size-chip${form.sizes.includes(s) ? " on" : ""}`}
                aria-pressed={form.sizes.includes(s)}
                onClick={() => set("sizes", toggleIn(form.sizes, s))}
              >
                {s}
              </button>
            ))}
            {sizeOptions.map((s) => (
              <button
                key={s}
                type="button"
                className={`size-chip${form.sizes.includes(s) ? " on" : ""}`}
                aria-pressed={form.sizes.includes(s)}
                onClick={() => set("sizes", toggleIn(form.sizes, s))}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <label>{t("p.colors")}</label>
          <div className="swatches">
            {Object.keys(COLORS).map((c) => (
              <button
                key={c}
                type="button"
                className="swatch"
                aria-pressed={form.colors.includes(c)}
                onClick={() => set("colors", toggleIn(form.colors, c))}
                title={COLORS[c][lang] || COLORS[c].ar}
                aria-label={COLORS[c][lang] || COLORS[c].ar}
                style={{ background: COLORS[c].hex }}
              >
                {form.colors.includes(c) ? "✓" : ""}
              </button>
            ))}
          </div>
        </div>

        <div className="field">
          <label>{t("p.photos")}</label>
          <p className="a-muted">{t("p.photoHint")}</p>
          <div className="ph-grid">
            {(form.photos || []).map((src, i) => (
              <div className="ph-item" key={src + i}>
                <img src={src} alt="" />
                <div className="ph-tools">
                  <button type="button" onClick={() => movePhoto(i, -1)} aria-label="↑">
                    ↑
                  </button>
                  <button type="button" onClick={() => movePhoto(i, 1)} aria-label="↓">
                    ↓
                  </button>
                  <button
                    type="button"
                    onClick={() => set("photos", form.photos.filter((_, j) => j !== i))}
                    aria-label="×"
                  >
                    ×
                  </button>
                </div>
              </div>
            ))}
          </div>
          <input
            type="file"
            accept="image/*"
            multiple
            disabled={busy}
            onChange={(e) => upload(e.target.files)}
            style={{ marginTop: 10 }}
          />
        </div>

        <div className="chips-wrap" style={{ marginTop: 6 }}>
          <label className="a-check">
            <input type="checkbox" checked={form.is_new} onChange={(e) => set("is_new", e.target.checked)} />
            <span>{t("p.new")}</span>
          </label>
          <label className="a-check">
            <input type="checkbox" checked={form.is_best} onChange={(e) => set("is_best", e.target.checked)} />
            <span>{t("p.best")}</span>
          </label>
          <label className="a-check">
            <input type="checkbox" checked={form.available} onChange={(e) => set("available", e.target.checked)} />
            <span>{t("p.available")}</span>
          </label>
        </div>

        {msg ? <p className="admin-err">{msg}</p> : null}

        <div className="pf-actions">
          <button className="btn btn-emerald" type="button" onClick={save} disabled={busy}>
            {busy ? t("adm.loading") : t("p.save")}
          </button>
          <button className="btn btn-outline" type="button" onClick={() => setForm(null)}>
            {t("p.cancel")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-list">
      <div className="a-toolbar">
        <button className="btn btn-emerald btn-sm" type="button" onClick={startNew}>
          + {t("p.add")}
        </button>
        <span className="a-muted">
          {products.length} {t("p.count")}
        </span>
      </div>

      {products.length === 0 ? (
        <p className="a-muted">—</p>
      ) : (
        products.map((p) => (
          <div className="p-row" key={p.id}>
            <label className="switch" title={t("p.available")}>
              <input
                type="checkbox"
                checked={p.available}
                onChange={(e) => toggleAvailable(p, e.target.checked)}
                aria-label={t("p.available")}
              />
              <span />
            </label>
            <div className="p-photo">
              {p.photos && p.photos[0] ? <img src={p.photos[0]} alt="" /> : null}
            </div>
            <div className="p-main">
              <strong>{p.name[lang] || p.name.ar}</strong>
              <small>
                {t("f." + p.category)} · {money(p.price, lang)} · {t("p.stock")}: {p.stock}
              </small>
            </div>
            <div className="p-actions">
              <button className="btn btn-outline btn-sm" type="button" onClick={() => startEdit(p)}>
                {t("p.edit")}
              </button>
              <button className="btn btn-outline btn-sm danger" type="button" onClick={() => remove(p)}>
                {t("p.delete")}
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
