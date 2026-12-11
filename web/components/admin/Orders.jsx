"use client";

import { useMemo, useState } from "react";
import { colorName, money, waLink } from "@/lib/shop";

export const STATUSES = ["new", "confirmed", "shipped", "delivered", "cancelled", "returned"];

function dayKey(value) {
  const d = value ? new Date(value) : new Date();
  return d.toISOString().slice(0, 10);
}

export function normalizeOrder(r) {
  return {
    id: r.id,
    number: r.number,
    date: r.created_at,
    name: r.name,
    phone: r.phone,
    city: r.city,
    address: r.address,
    notes: r.notes || "",
    status: r.status || "new",
    subtotal: Number(r.subtotal) || 0,
    delivery: Number(r.delivery) || 0,
    total: Number(r.total) || 0,
    items: Array.isArray(r.items) ? r.items : [],
    adminNote: r.admin_note || "",
    custom: !!r.custom_size,
  };
}

export { dayKey };

function printSlip(order, t) {
  const rows = order.items
    .map(
      (it) =>
        `<tr><td>${it.name}</td><td>${it.size || "-"}</td><td>${it.color || "-"}</td><td>${it.qty}</td><td>${it.price * it.qty}</td></tr>`
    )
    .join("");
  const html = `<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>${order.number}</title>
<style>body{font-family:Arial,sans-serif;padding:24px;color:#111}h1{font-size:18px;margin:0 0 4px}table{width:100%;border-collapse:collapse;margin:12px 0;font-size:12px}th,td{border-bottom:1px solid #ddd;padding:6px;text-align:right}.muted{color:#555;font-size:12px}.total{font-size:16px;font-weight:700;margin-top:8px}</style>
</head><body>
<h1>Fashion Zayyan — ${t("o.print")}</h1>
<p class="muted">${order.number} · ${new Date(order.date).toLocaleString()}</p>
<p><strong>${order.name}</strong><br>${order.phone}<br>${order.city} — ${order.address}</p>
<table><thead><tr><th>${t("wa.items")}</th><th>${t("wa.size")}</th><th>${t("wa.color")}</th><th>×</th><th>MAD</th></tr></thead><tbody>${rows}</tbody></table>
<p>${t("cart.delivery")}: ${order.delivery || 0} | ${t("cart.total")}: <strong>${order.total}</strong></p>
<p class="total">COD — ${t("checkout.codNote")}</p>
</body></html>`;
  const w = window.open("", "_blank");
  if (!w) return;
  w.document.write(html + "");
  w.document.close();
  w.focus();
  try {
    w.print();
  } catch {}
}

export default function Orders({ t, lang, orders, token, onReload, notify }) {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [city, setCity] = useState("");
  const [noteFor, setNoteFor] = useState(null);
  const [noteText, setNoteText] = useState("");

  const cities = useMemo(() => [...new Set(orders.map((o) => o.city))].sort(), [orders]);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return orders.filter((o) => {
      if (status && o.status !== status) return false;
      if (city && o.city !== city) return false;
      if (!needle) return true;
      return [o.name, o.phone, o.number].join(" ").toLowerCase().includes(needle);
    });
  }, [orders, q, status, city]);

  async function changeStatus(order, value) {
    try {
      const { patchOrder } = await import("@/lib/db");
      await patchOrder(token, order.id, { status: value });
      await onReload();
    } catch {
      notify(t("adm.error"));
    }
  }

  async function saveNote(order) {
    try {
      const { patchOrder } = await import("@/lib/db");
      await patchOrder(token, order.id, { admin_note: noteText });
      notify(t("o.noteSaved"));
      setNoteFor(null);
      await onReload();
    } catch {
      notify(t("adm.error"));
    }
  }

  return (
    <div className="o-view">
      <div className="o-filters">
        <input
          className="input"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t("o.search")}
          aria-label={t("o.search")}
        />
        <select className="select" value={status} onChange={(e) => setStatus(e.target.value)} aria-label={t("o.status")}>
          <option value="">{t("o.all")}</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {t("status." + s)}
            </option>
          ))}
        </select>
        <select className="select" value={city} onChange={(e) => setCity(e.target.value)} aria-label={t("o.city")}>
          <option value="">{t("o.city")}</option>
          {cities.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <button
          className="btn btn-outline btn-sm"
          type="button"
          onClick={() => {
            setQ("");
            setStatus("");
            setCity("");
          }}
        >
          {t("filter.reset")}
        </button>
      </div>

      <p className="a-muted">
        {list.length} / {orders.length}
      </p>

      {list.length === 0 ? (
        <p className="a-muted">{t("o.none")}</p>
      ) : (
        <div className="o-list">
          {list.map((o) => (
            <article className="o-card" key={o.id}>
              <div className="o-top">
                <strong dir="ltr">{o.number}</strong>
                <span className="o-date" dir="ltr">
                  {new Date(o.date).toLocaleString()}
                </span>
                <span className={`d-pill st-${o.status}`}>{t("status." + o.status)}</span>
              </div>

              <p className="o-meta">
                <strong>{o.name}</strong> · <span dir="ltr">{o.phone}</span>
                <br />
                {o.city} — {o.address}
              </p>

              <ul className="o-items">
                {o.items.map((it, i) => (
                  <li key={i}>
                    {it.name} — {it.size} · {colorName(it.color, lang)} × {it.qty} — {money(it.price * it.qty, lang)}
                  </li>
                ))}
              </ul>

              <p className="o-total">
                {t("cart.total")}: <strong>{money(o.total, lang)}</strong>
                {o.delivery ? ` (${t("cart.delivery")} ${money(o.delivery, lang)})` : ` (${t("cart.free")})`}
              </p>

              {o.notes ? (
                <p className="o-note-line">
                  <strong>{t("form.notes")}:</strong> {o.notes}
                </p>
              ) : null}
              {o.adminNote ? (
                <p className="o-note-line">
                  <strong>{t("o.note")}:</strong> {o.adminNote}
                </p>
              ) : null}

              <div className="o-actions">
                <a className="btn btn-outline btn-sm" href={`tel:${o.phone}`}>
                  ☎ {t("o.call")}
                </a>
                <a
                  className="btn btn-outline btn-sm"
                  href={waLink(o.phone, `${t("thanks.title")} ${o.number}`)}
                  target="_blank"
                  rel="noopener"
                >
                  {t("o.wa")}
                </a>
                <button className="btn btn-outline btn-sm" type="button" onClick={() => printSlip(o, t)}>
                  {t("o.print")}
                </button>
                <button
                  className="btn btn-outline btn-sm"
                  type="button"
                  onClick={() => {
                    setNoteFor(o.id);
                    setNoteText(o.adminNote);
                  }}
                >
                  {t("o.note")}
                </button>
              </div>

              {noteFor === o.id ? (
                <div className="o-note">
                  <textarea
                    className="input"
                    rows="2"
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    aria-label={t("o.note")}
                  />
                  <div className="o-actions">
                    <button className="btn btn-emerald btn-sm" type="button" onClick={() => saveNote(o)}>
                      {t("o.saveNote")}
                    </button>
                    <button className="btn btn-outline btn-sm" type="button" onClick={() => setNoteFor(null)}>
                      {t("p.cancel")}
                    </button>
                  </div>
                </div>
              ) : null}

              <label className="o-status">
                <span className="sr-only">{t("o.status")}</span>
                <select
                  className="select status-select"
                  value={o.status}
                  onChange={(e) => changeStatus(o, e.target.value)}
                  aria-label={t("o.status")}
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {t("status." + s)}
                    </option>
                  ))}
                </select>
              </label>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
