"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useShop } from "./Providers";

const LINKS = [
  ["#home", "nav.home"],
  ["#collection", "nav.collection"],
  ["#about", "nav.about"],
  ["#how", "nav.how"],
  ["#reviews", "nav.reviews"],
  ["#contact", "nav.contact"],
];

function Logo() {
  return (
    <span className="brand-logo" aria-hidden="true">
      <svg viewBox="0 0 64 64" width="44" height="44">
        <circle cx="32" cy="32" r="32" fill="#0F3D2E" />
        <path
          d="M20 20h24l-16 24h16"
          fill="none"
          stroke="#C9A24D"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export default function Header({ onOpenCart }) {
  const { t, lang, setLang, totals, shopOpen, settings } = useShop();
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const announcement = settings?.[`announcement_${lang}`] || "";

  return (
    <>
      {!shopOpen && (
        <div className="shop-closed" role="status">
          {t("shop.closed")}
        </div>
      )}

      <div className="topbar">
        <div className="container">
          <span>{announcement || t("topbar.text")}</span>
        </div>
      </div>

      <header className={`nav${scrolled ? " scrolled" : ""}`}>
        <div className="container nav-inner">
          <a className="brand" href="#home" aria-label="Fashion Zayyan — Home">
            <Logo />
            <span className="brand-txt">
              <strong>Fashion Zayyan</strong>
              <small>{t("brand.tag")}</small>
            </span>
          </a>

          <nav className="nav-links" aria-label="Main">
            {LINKS.map(([href, key]) => (
              <a key={href} href={href}>
                {t(key)}
              </a>
            ))}
          </nav>

          <div className="nav-right">
            <div className="lang" role="group" aria-label="Language">
              {["ar", "fr", "en"].map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  aria-pressed={lang === code}
                >
                  {code === "ar" ? "ع" : code.toUpperCase()}
                </button>
              ))}
            </div>

            <button
              className="icon-btn cart-btn"
              type="button"
              onClick={onOpenCart}
              aria-label={t("cart.title")}
              aria-haspopup="dialog"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" width="20" height="20">
                <path d="M4 5h2l2 11h10l2-8H7" />
                <circle cx="9.5" cy="19" r="1.4" />
                <circle cx="17" cy="19" r="1.4" />
              </svg>
              <span className="badge">{totals.count}</span>
            </button>

            <button
              className="icon-btn burger"
              type="button"
              onClick={() => setMenu((v) => !v)}
              aria-label={t("nav.home")}
              aria-expanded={menu}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="20" height="20">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </button>
          </div>
        </div>

        <div className={`mobile-menu${menu ? " open" : ""}`}>
          <div>
            <nav aria-label="Mobile">
              {LINKS.map(([href, key]) => (
                <a key={href} href={href} onClick={() => setMenu(false)}>
                  {t(key)}
                </a>
              ))}
              <div className="lang" role="group" aria-label="Language">
                {[
                  ["ar", "العربية"],
                  ["fr", "Français"],
                  ["en", "English"],
                ].map(([code, label]) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => {
                      setLang(code);
                      setMenu(false);
                    }}
                    aria-pressed={lang === code}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <Link href="/admin" onClick={() => setMenu(false)} className="mm-admin">
                {t("footer.admin")}
              </Link>
            </nav>
          </div>
        </div>
      </header>
    </>
  );
}
