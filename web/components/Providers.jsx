"use client";

/* Language, cart and toast state for the whole shop. */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { I18N } from "@/lib/i18n";

const ShopContext = createContext(null);
export const CART_KEY = "fz_cart_v2";
const LANG_KEY = "fz_lang_v2";

export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error("useShop must be used inside <Providers>");
  return ctx;
}

export default function Providers({ settings, children }) {
  const [lang, setLangState] = useState("ar");
  const [cart, setCart] = useState([]);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState("");
  const timer = useRef(null);

  /* ---- restore language and cart after mount (localStorage is client only) ---- */
  useEffect(() => {
    try {
      const savedLang = localStorage.getItem(LANG_KEY);
      if (savedLang && I18N[savedLang]) setLangState(savedLang);
      const savedCart = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
      if (Array.isArray(savedCart)) setCart(savedCart);
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {}
  }, [cart, ready]);

  useEffect(() => {
    const dir = lang === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {}
    document.title = t(lang, "docTitle");
  }, [lang]);

  const t = useCallback(
    (key, vars) => {
      const bag = I18N[lang] || I18N.ar;
      let value = bag[key];
      if (value === undefined) value = (I18N.en && I18N.en[key]) ?? key;
      if (typeof value === "string" && vars) {
        Object.keys(vars).forEach((k) => {
          value = value.split(`{${k}}`).join(vars[k]);
        });
      }
      return value;
    },
    [lang]
  );

  const notify = useCallback((message) => {
    setToast(message);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(""), 2600);
  }, []);

  const addToCart = useCallback(
    (item, key) => {
      setCart((prev) => {
        const i = prev.findIndex((x) => x.key === key);
        if (i >= 0) {
          const next = [...prev];
          next[i] = { ...next[i], qty: next[i].qty + item.qty };
          return next;
        }
        return [...prev, { ...item, key }];
      });
      notify(t("card.added"));
    },
    [notify, t]
  );

  const setQty = useCallback((key, qty) => {
    setCart((prev) =>
      prev
        .map((x) => (x.key === key ? { ...x, qty: Math.max(0, qty) } : x))
        .filter((x) => x.qty > 0)
    );
  }, []);

  const removeItem = useCallback((key) => {
    setCart((prev) => prev.filter((x) => x.key !== key));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const deliveryFee = Number(settings?.delivery_fee ?? 35);
  const freeFrom = Number(settings?.free_from ?? 600);

  const totals = useMemo(() => {
    const subtotal = cart.reduce((sum, it) => sum + it.price * it.qty, 0);
    const free = subtotal >= freeFrom;
    const delivery = subtotal === 0 ? 0 : free ? 0 : deliveryFee;
    return { subtotal, delivery, total: subtotal + delivery, free, count: cart.reduce((n, it) => n + it.qty, 0) };
  }, [cart, deliveryFee, freeFrom]);

  const value = {
    lang,
    setLang: setLangState,
    t,
    dir: lang === "ar" ? "rtl" : "ltr",
    settings: settings || {},
    shopOpen: (settings?.shop_open ?? "true") !== "false",
    cart,
    addToCart,
    setQty,
    removeItem,
    clearCart,
    totals,
    freeFrom,
    deliveryFee,
    notify,
    toast,
    ready,
  };

  return (
    <ShopContext.Provider value={value}>
      {children}
      <div className={`toast${toast ? " show" : ""}`} role="status" aria-live="polite">
        {toast}
      </div>
    </ShopContext.Provider>
  );
}
