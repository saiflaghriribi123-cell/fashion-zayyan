"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { I18N } from "@/lib/i18n";
import {
  DEFAULT_SETTINGS,
  ensureToken,
  getAdminProducts,
  getOrders,
  getSettings,
  mapProduct,
  signIn,
  signOut,
  upsertSettings,
} from "@/lib/db";
import { money } from "@/lib/shop";
import Products from "./Products";
import Orders, { STATUSES, dayKey, normalizeOrder } from "./Orders";

const TABS = [
  ["dash", "adm.tabDash"],
  ["products", "adm.tabProducts"],
  ["orders", "adm.tabOrders"],
  ["settings", "adm.tabSettings"],
];

function csv(rows) {
  return rows
    .map((r) =>
      r
        .map((cell) => {
          const s = String(cell ?? "");
          return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
        })
        .join(",")
    )
    .join("\n");
}

function download(name, text) {
  const blob = new Blob(["\ufeff" + text], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

export default function AdminApp() {
  const [lang, setLang] = useState("ar");
  const [token, setToken] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [booting, setBooting] = useState(true);
  const [tab, setTab] = useState("dash");
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  const t = useCallback(
    (key) => {
      const bag = I18N[lang] || I18N.ar;
      return bag[key] ?? (I18N.en && I18N.en[key]) ?? key;
    },
    [lang]
  );

  const notify = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2400);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.title = `${t("admin.title")} — Fashion Zayyan`;
  }, [lang, t]);

  const loadAll = useCallback(async (sessionToken) => {
    const active = sessionToken || (await ensureToken());
    if (!active) return false;
    setLoading(true);
    setError("");
    try {
      const [orderRows, productRows, settingMap] = await Promise.all([
        getOrders(active),
        getAdminProducts(active),
        getSettings(),
      ]);
      setOrders((orderRows || []).map(normalizeOrder));
      setProducts((productRows || []).map(mapProduct));
      setSettings({ ...DEFAULT_SETTINGS, ...settingMap });
      setToken(active);
      return true;
    } catch (e) {
      setError(t("adm.error"));
      return false;
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    (async () => {
      const existing = await ensureToken();
      if (existing) setToken(existing);
      if (existing) await loadAll(existing);
      setBooting(false);
    })();
  }, [loadAll]);

  async function login(e) {
    e.preventDefault();
    setLoginError("");
    try {
      const session = await signIn(email.trim(), password);
      setToken(session.access_token);
      setPassword("");
      await loadAll(session.access_token);
    } catch {
      setLoginError(t("adm.badLogin"));
    }
  }

  async function logout() {
    await signOut();
    setToken(null);
    setOrders([]);
    setProducts([]);
  }

  /* ------------------------------ dashboard ------------------------------ */
  const stats = useMemo(() => {
    const valid = orders.filter((o) => o.status !== "cancelled" && o.status !== "returned");
    const today = dayKey(new Date());
    const startWeek = Date.now() - 7 * 864e5;
    const startMonth = Date.now() - 30 * 864e5;
    const sum = (rows) => rows.reduce((n, o) => n + o.total, 0);
    const delivered = orders.filter((o) => o.status === "delivered");
    const avg = valid.length ? sum(valid) / valid.length : 0;

    const days = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      days.push({ key, total: sum(orders.filter((o) => dayKey(o.date) === key && !["cancelled", "returned"].includes(o.status))) });
    }

    const byStatus = STATUSES.map((s) => ({ s, n: orders.filter((o) => o.status === s).length }));

    const productCount = new Map();
    orders.forEach((o) =>
      (o.items || []).forEach((it) => {
        const key = it.name || it.id;
        productCount.set(key, (productCount.get(key) || 0) + (Number(it.qty) || 1));
      })
    );
    const topProducts = [...productCount.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);

    const cityCount = new Map();
    orders.forEach((o) => cityCount.set(o.city, (cityCount.get(o.city) || 0) + 1));
    const topCities = [...cityCount.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);

    return {
      ordersToday: orders.filter((o) => dayKey(o.date) === today).length,
      waiting: orders.filter((o) => o.status === "new").length,
      revToday: sum(valid.filter((o) => dayKey(o.date) === today)),
      revWeek: sum(valid.filter((o) => new Date(o.date).getTime() >= startWeek)),
      revMonth: sum(valid.filter((o) => new Date(o.date).getTime() >= startMonth)),
      revDelivered: sum(delivered),
      cancelled: orders.filter((o) => o.status === "cancelled").length,
      returned: orders.filter((o) => o.status === "returned").length,
      avg,
      days,
      maxDay: Math.max(1, ...days.map((d) => d.total)),
      byStatus,
      topProducts,
      topCities,
    };
  }, [orders]);

  const lowStock = products.filter((p) => Number(p.stock) <= 3).sort((a, b) => a.stock - b.stock);

  function exportOrders() {
    const rows = [
      ["number", "date", "name", "phone", "city", "address", "items", "total", "status", "note"],
      ...orders.map((o) => [
        o.number,
        new Date(o.date).toISOString(),
        o.name,
        o.phone,
        o.city,
        o.address,
        o.items.map((it) => `${it.name} / ${it.size} / ${it.color} x${it.qty}`).join(" | "),
        o.total,
        o.status,
        o.adminNote,
      ]),
    ];
    download(`orders-${dayKey(new Date())}.csv`, csv(rows));
  }

  function exportProducts() {
    const rows = [
      ["id", "name_ar", "name_fr", "name_en", "category", "price", "stock", "available"],
      ...products.map((p) => [
        p.id,
        p.name.ar,
        p.name.fr,
        p.name.en,
        p.category,
        p.price,
        p.stock,
        p.available ? "yes" : "no",
      ]),
    ];
    download(`products-${dayKey(new Date())}.csv`, csv(rows));
  }

  /* -------------------------------- login -------------------------------- */
  if (!token) {
    return (
      <div className="admin show">
        <div className="admin-gate">
          <div className="gate-card">
            <h1>{t("admin.title")}</h1>
            <p>{t("adm.loginSub")}</p>
            <form onSubmit={login}>
              <input
                className="input"
                type="email"
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@example.com"
                autoComplete="username"
                aria-label="email"
              />
              <input
                className="input"
                type="password"
                dir="ltr"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                aria-label="password"
              />
              <button className="btn btn-emerald btn-block" type="submit" disabled={booting}>
                {t("admin.loginBtn")}
              </button>
            </form>
            {loginError ? <p className="admin-err">{loginError}</p> : null}
            <Link className="text-link" href="/">
              {t("adm.back")}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  /* -------------------------------- panel -------------------------------- */
  return (
    <div className="admin show">
      <div className="admin-head">
        <div className="admin-head-actions">
          <Link className="btn btn-outline btn-sm" href="/">
            {t("admin.close")}
          </Link>
          <button className="btn btn-outline btn-sm" type="button" onClick={logout}>
            {t("adm.logout")}
          </button>
        </div>
        <h1>{t("admin.title")}</h1>
        <div className="lang" role="group" aria-label="Language">
          {["ar", "fr", "en"].map((code) => (
            <button key={code} type="button" onClick={() => setLang(code)} aria-pressed={lang === code}>
              {code === "ar" ? "ع" : code.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="admin-body">
        <div className="admin-tabs" role="tablist">
          {TABS.map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              className={`a-tab${tab === key ? " active" : ""}`}
              aria-selected={tab === key}
              onClick={() => setTab(key)}
            >
              {t(label)}
            </button>
          ))}
        </div>

        {error ? <p className="admin-err">{error}</p> : null}

        {tab === "dash" && (
          <div className="a-view">
            <div className="d-cards">
              {[
                ["d.todayOrders", stats.ordersToday, ""],
                ["d.waiting", stats.waiting, ""],
                ["d.revToday", stats.revToday, "money"],
                ["d.revWeek", stats.revWeek, "money"],
                ["d.revMonth", stats.revMonth, "money"],
                ["d.delivered", stats.revDelivered, "money"],
                ["d.cancelled", stats.cancelled, ""],
                ["d.returned", stats.returned, ""],
                ["d.avg", Math.round(stats.avg), "money"],
              ].map(([label, value, kind]) => (
                <div className="d-card" key={label}>
                  <strong>{kind === "money" ? money(value, lang) : value}</strong>
                  <span>{t(label)}</span>
                </div>
              ))}
            </div>

            <div className="d-grid">
              <section className="d-box">
                <h3>{t("d.rev30")}</h3>
                {orders.length === 0 ? (
                  <p className="a-muted">{t("d.noData")}</p>
                ) : (
                  <div className="d-bars" aria-hidden="true">
                    {stats.days.map((d) => (
                      <span
                        key={d.key}
                        className="d-bar"
                        style={{ height: `${Math.max(3, (d.total / stats.maxDay) * 100)}%` }}
                        title={`${d.key}: ${d.total}`}
                      />
                    ))}
                  </div>
                )}
              </section>

              <section className="d-box">
                <h3>{t("d.status")}</h3>
                <div className="d-rows">
                  {stats.byStatus.map((s) => (
                    <div className="d-row" key={s.s}>
                      <span>{t("status." + s.s)}</span>
                      <strong>{s.n}</strong>
                    </div>
                  ))}
                </div>
              </section>

              <section className="d-box">
                <h3>{t("d.top")}</h3>
                {stats.topProducts.length === 0 ? (
                  <p className="a-muted">{t("d.noData")}</p>
                ) : (
                  <div className="d-rows">
                    {stats.topProducts.map(([name, n]) => (
                      <div className="d-row" key={name}>
                        <span>{name}</span>
                        <strong>{n}</strong>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="d-box">
                <h3>{t("d.cities")}</h3>
                {stats.topCities.length === 0 ? (
                  <p className="a-muted">{t("d.noData")}</p>
                ) : (
                  <div className="d-rows">
                    {stats.topCities.map(([city, n]) => (
                      <div className="d-row" key={city}>
                        <span>{city}</span>
                        <strong>{n}</strong>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="d-box">
                <h3>{t("d.low")}</h3>
                {lowStock.length === 0 ? (
                  <p className="a-muted">{t("d.noLow")}</p>
                ) : (
                  <div className="d-rows">
                    {lowStock.map((p) => (
                      <div className="d-row" key={p.id}>
                        <span>{p.name[lang] || p.name.ar}</span>
                        <strong>{p.stock}</strong>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="d-box">
                <h3>{t("d.export")}</h3>
                <div className="d-export">
                  <button className="btn btn-outline btn-sm" type="button" onClick={exportOrders}>
                    {t("d.expOrders")}
                  </button>
                  <button className="btn btn-outline btn-sm" type="button" onClick={exportProducts}>
                    {t("d.expProducts")}
                  </button>
                </div>
              </section>
            </div>
          </div>
        )}

        {tab === "products" && (
          <Products
            t={t}
            lang={lang}
            products={products}
            token={token}
            notify={notify}
            onReload={() => loadAll(token)}
          />
        )}

        {tab === "orders" && (
          <Orders t={t} lang={lang} orders={orders} token={token} notify={notify} onReload={() => loadAll(token)} />
        )}

        {tab === "settings" && (
          <SettingsView t={t} token={token} settings={settings} onReload={() => loadAll(token)} notify={notify} />
        )}

        {loading ? <p className="a-muted">{t("adm.loading")}</p> : null}
      </div>

      <div className={`toast${toast ? " show" : ""}`} role="status">
        {toast}
      </div>
    </div>
  );
}

function SettingsView({ t, token, settings, onReload, notify }) {
  const [form, setForm] = useState({ ...DEFAULT_SETTINGS, ...settings });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  function set(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function save() {
    setBusy(true);
    setMsg("");
    try {
      await upsertSettings(token, {
        delivery_fee: form.delivery_fee,
        free_from: form.free_from,
        whatsapp_main: form.whatsapp_main,
        whatsapp_second: form.whatsapp_second,
        shop_open: form.shop_open,
        announcement_ar: form.announcement_ar,
        announcement_fr: form.announcement_fr,
        announcement_en: form.announcement_en,
      });
      setMsg(t("s.saved"));
      await onReload();
    } catch {
      setMsg(t("adm.error"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="s-form">
      <div className="pf-grid">
        <div className="field">
          <label>{t("s.delivery")}</label>
          <input className="input" type="number" dir="ltr" value={form.delivery_fee} onChange={(e) => set("delivery_fee", e.target.value)} />
        </div>
        <div className="field">
          <label>{t("s.free")}</label>
          <input className="input" type="number" dir="ltr" value={form.free_from} onChange={(e) => set("free_from", e.target.value)} />
        </div>
        <div className="field">
          <label>{t("s.waMain")}</label>
          <input className="input" dir="ltr" value={form.whatsapp_main} onChange={(e) => set("whatsapp_main", e.target.value)} />
        </div>
        <div className="field">
          <label>{t("s.waSecond")}</label>
          <input className="input" dir="ltr" value={form.whatsapp_second} onChange={(e) => set("whatsapp_second", e.target.value)} />
        </div>
      </div>

      <label className="a-check">
        <input
          type="checkbox"
          checked={form.shop_open !== "false"}
          onChange={(e) => set("shop_open", e.target.checked ? "true" : "false")}
        />
        <span>{t("s.open")}</span>
      </label>
      <p className="a-muted">{t("s.closed")}</p>

      <div className="field">
        <label>{t("s.announce")} (AR)</label>
        <input className="input" dir="rtl" value={form.announcement_ar} onChange={(e) => set("announcement_ar", e.target.value)} />
      </div>
      <div className="field">
        <label>{t("s.announce")} (FR)</label>
        <input className="input" dir="ltr" value={form.announcement_fr} onChange={(e) => set("announcement_fr", e.target.value)} />
      </div>
      <div className="field">
        <label>{t("s.announce")} (EN)</label>
        <input className="input" dir="ltr" value={form.announcement_en} onChange={(e) => set("announcement_en", e.target.value)} />
      </div>

      {msg ? <p className="a-state">{msg}</p> : null}

      <div className="pf-actions">
        <button className="btn btn-emerald" type="button" onClick={save} disabled={busy}>
          {busy ? t("adm.loading") : t("s.save")}
        </button>
      </div>
      <p className="a-muted">{t("p.photoHint") ? "" : ""}</p>
    </div>
  );
}
