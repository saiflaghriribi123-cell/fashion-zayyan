"use client";

import { useEffect, useMemo, useState } from "react";
import { useShop } from "./Providers";
import { CITIES } from "@/lib/data";
import { createOrder } from "@/lib/db";
import { colorName, itemKey, makeOrderNumber, money, orderText, sizeLabel, waLink } from "@/lib/shop";

function cityName(row, lang) {
  const [ar, fr, en] = row.split("|");
  return lang === "ar" ? ar : lang === "fr" ? fr || ar : en || fr || ar;
}

export function CartDrawer({ open, onClose, onCheckout }) {
  const { t, lang, cart, totals, removeItem, setQty, settings, freeFrom } = useShop();

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const missing = Math.max(0, freeFrom - totals.subtotal);

  return (
    <>
      <div className={`scrim${open ? " show" : ""}`} onClick={onClose} />
      <aside className={`drawer${open ? " open" : ""}`} role="dialog" aria-modal="true" aria-hidden={!open}>
        <div className="drawer-head">
          <h2>{t("cart.title")}</h2>
          <button className="icon-btn" type="button" onClick={onClose} aria-label="×">
            ×
          </button>
        </div>

        <div className="drawer-body">
          {cart.length === 0 ? (
            <div className="cart-empty">
              <p>{t("cart.empty")}</p>
              <p>{t("cart.emptyHint")}</p>
              <a className="btn btn-emerald" href="#collection" onClick={onClose}>
                {t("cart.browse")}
              </a>
            </div>
          ) : (
            cart.map((it) => (
              <div className="cart-line" key={it.key}>
                {it.photo ? <img src={it.photo} alt={it.name} width="80" height="100" /> : <div className="no-img" />}
                <div className="cl-main">
                  <strong>{it.name}</strong>
                  <small>
                    {t("card.size")}: {sizeLabel({ sizes: it.sizeKind, sizeList: [] }, it.size, lang)} ·{" "}
                    {t("card.color")}: {colorName(it.color, lang)}
                  </small>
                  <div className="qty">
                    <button type="button" onClick={() => setQty(it.key, it.qty - 1)} aria-label="−">
                      −
                    </button>
                    <span>{it.qty}</span>
                    <button type="button" onClick={() => setQty(it.key, it.qty + 1)} aria-label="+">
                      +
                    </button>
                  </div>
                </div>
                <div className="cl-right">
                  <strong>{money(it.price * it.qty, lang)}</strong>
                  <button type="button" className="text-link" onClick={() => removeItem(it.key)}>
                    {t("cart.remove")}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="drawer-foot">
            <div className="sum-row">
              <span>{t("cart.subtotal")}</span>
              <strong>{money(totals.subtotal, lang)}</strong>
            </div>
            <div className="sum-row">
              <span>{t("cart.delivery")}</span>
              <strong>{totals.delivery ? money(totals.delivery, lang) : t("cart.free")}</strong>
            </div>
            {missing > 0 ? (
              <p className="ship-hint">{t("cart.freeHint", { x: money(missing, lang) })}</p>
            ) : (
              <p className="ship-hint ok">{t("cart.freeUnlocked")}</p>
            )}
            <div className="sum-row total">
              <span>{t("cart.total")}</span>
              <strong>{money(totals.total, lang)}</strong>
            </div>
            <button className="btn btn-emerald btn-block" type="button" onClick={onCheckout}>
              {t("cart.checkout")}
            </button>
            <p className="cod-note">{t("checkout.codNote")}</p>
          </div>
        )}
      </aside>
    </>
  );
}

export function CheckoutModal({ open, onClose, onDone }) {
  const { t, lang, cart, totals, settings, clearCart, notify } = useShop();
  const [form, setForm] = useState({ name: "", phone: "", city: "", address: "", notes: "", custom: false });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [fail, setFail] = useState("");

  const cities = useMemo(() => CITIES.map((c) => ({ raw: c, label: cityName(c, lang) })), [lang]);

  useEffect(() => {
    if (open && !form.city && cities.length) setForm((f) => ({ ...f, city: cities[0].label }));
  }, [open, cities, form.city]);

  function set(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function validate() {
    const e = {};
    if (form.name.trim().length < 2) e.name = t("form.errName");
    const digits = form.phone.replace(/\D/g, "");
    if (digits.length < 9) e.phone = t("form.errPhone");
    if (!form.city) e.city = t("form.errCity");
    if (form.address.trim().length < 4) e.address = t("form.errAddress");
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function submit(e) {
    e.preventDefault();
    setFail("");
    if (!validate()) return;
    if (cart.length === 0) return;

    const order = {
      number: makeOrderNumber(),
      name: form.name.trim(),
      phone: form.phone.trim(),
      city: form.city,
      address: form.address.trim(),
      notes: form.notes.trim(),
      custom_size: form.custom,
      items: cart.map((it) => ({
        id: it.id,
        name: it.name,
        price: it.price,
        qty: it.qty,
        size: it.size,
        color: it.color,
      })),
      subtotal: totals.subtotal,
      delivery: totals.delivery,
      total: totals.total,
      status: "new",
      lang,
    };

    setBusy(true);
    try {
      await createOrder(order);
      const link = waLink(settings.whatsapp_main, orderText(order, lang, t));
      window.open(link, "_blank", "noopener");
      clearCart();
      notify(t("p.added"));
      onDone({ order, link });
    } catch (err) {
      setFail(t("checkout.offline"));
    } finally {
      setBusy(false);
    }
  }

  if (!open) return null;

  return (
    <div className="modal show" role="dialog" aria-modal="true">
      <div className="scrim show" onClick={onClose} />
      <div className="modal-panel">
        <button className="modal-close" type="button" onClick={onClose} aria-label="×">
          ×
        </button>
        <h2>{t("checkout.title")}</h2>
        <p>{t("checkout.sub")}</p>

        <form className="checkout-form" onSubmit={submit} noValidate>
          <div className="field">
            <label htmlFor="cf-name">{t("form.name")}</label>
            <input
              className="input"
              id="cf-name"
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              placeholder={t("form.namePh")}
            />
            {errors.name ? <p className="err">{errors.name}</p> : null}
          </div>
          <div className="field">
            <label htmlFor="cf-phone">{t("form.phone")}</label>
            <input
              className="input"
              id="cf-phone"
              type="tel"
              inputMode="tel"
              dir="ltr"
              value={form.phone}
              onChange={(e) => set("phone", e.target.value)}
              placeholder={t("form.phonePh")}
            />
            {errors.phone ? <p className="err">{errors.phone}</p> : null}
          </div>
          <div className="field">
            <label htmlFor="cf-city">{t("form.city")}</label>
            <select className="select" id="cf-city" value={form.city} onChange={(e) => set("city", e.target.value)}>
              <option value="">{t("form.chooseCity")}</option>
              {cities.map((c) => (
                <option key={c.raw} value={c.label}>
                  {c.label}
                </option>
              ))}
            </select>
            {errors.city ? <p className="err">{errors.city}</p> : null}
          </div>
          <div className="field">
            <label htmlFor="cf-address">{t("form.address")}</label>
            <input
              className="input"
              id="cf-address"
              value={form.address}
              onChange={(e) => set("address", e.target.value)}
              placeholder={t("form.addressPh")}
            />
            {errors.address ? <p className="err">{errors.address}</p> : null}
          </div>
          <div className="field">
            <label htmlFor="cf-notes">{t("form.notes")}</label>
            <textarea
              className="input"
              id="cf-notes"
              rows="2"
              value={form.notes}
              onChange={(e) => set("notes", e.target.value)}
              placeholder={t("form.notesPh")}
            />
          </div>
          <label className="a-check">
            <input type="checkbox" checked={form.custom} onChange={(e) => set("custom", e.target.checked)} />
            <span>{t("form.other")} / {t("card.size")}</span>
          </label>

          <div className="checkout-summary">
            <div className="sum-row">
              <span>{t("cart.subtotal")}</span>
              <strong>{money(totals.subtotal, lang)}</strong>
            </div>
            <div className="sum-row">
              <span>{t("cart.delivery")}</span>
              <strong>{totals.delivery ? money(totals.delivery, lang) : t("cart.free")}</strong>
            </div>
            <div className="sum-row total">
              <span>{t("cart.total")}</span>
              <strong>{money(totals.total, lang)}</strong>
            </div>
          </div>

          {fail ? <p className="err">{fail}</p> : null}

          <button className="btn btn-emerald btn-block" type="submit" disabled={busy}>
            {busy ? t("checkout.saving") : t("checkout.submit")}
          </button>
          <p className="cod-note">{t("checkout.codNote")}</p>
        </form>
      </div>
    </div>
  );
}

export function ThanksModal({ order, link, onClose }) {
  const { t } = useShop();
  if (!order) return null;
  return (
    <div className="modal show" role="dialog" aria-modal="true">
      <div className="thanks-panel">
        <div className="thankyou">
          <h2>{t("thanks.title")}</h2>
          <p dir="ltr" className="order-number">
            {order.number}
          </p>
          <p>{t("thanks.text")}</p>
          <div className="thanks-actions">
            <a className="btn btn-emerald" href={link} target="_blank" rel="noopener">
              {t("thanks.resend")}
            </a>
            <button className="btn btn-ghost" type="button" onClick={onClose}>
              {t("thanks.close")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
