"use client";

import { useEffect, useState } from "react";
import { useShop } from "./Providers";
import { IMAGES } from "@/lib/data";
import { trackOrder } from "@/lib/db";
import { waLink } from "@/lib/shop";

const STAR_PATH =
  "M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z";

function Stars({ n = 5 }) {
  return (
    <div className="stars" aria-label={`${n}/5`}>
      {Array.from({ length: n }).map((_, i) => (
        <svg key={i} viewBox="0 0 24 24" fill="currentColor">
          <path d={STAR_PATH} />
        </svg>
      ))}
    </div>
  );
}

export function Hero() {
  const { t, settings } = useShop();
  return (
    <section className="hero" id="home">
      <div className="container hero-grid">
        <div className="hero-copy">
          <p className="eyebrow">{t("hero.eyebrow")}</p>
          <h1>{t("hero.title")}</h1>
          <p className="hero-sub">{t("hero.sub")}</p>
          <div className="hero-actions">
            <a
              className="btn btn-gold"
              href={waLink(settings.whatsapp_main, t("wa.hello"))}
              target="_blank"
              rel="noopener"
            >
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 20Z" />
              </svg>
              <span>{t("hero.cta1")}</span>
            </a>
            <a className="btn btn-ghost" href="#collection">
              {t("hero.cta2")}
            </a>
          </div>
          <ul className="hero-points">
            {["hero.p1", "hero.p2", "hero.p3"].map((k) => (
              <li key={k}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
                <span>{t(k)}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="hero-media">
          <div className="frame">
            <img
              src={IMAGES.hero}
              alt={t("hero.title")}
              width="900"
              height="1200"
              fetchPriority="high"
              decoding="async"
            />
          </div>
          <div className="hero-badge">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M12 3l2.2 4.7 5 .6-3.7 3.5.9 5.1L12 14.6 7.6 17l.9-5.1L4.8 8.3l5-.6z" />
            </svg>
            <span>
              <strong dir="ltr">1 000+</strong>
              <span>{t("hero.badge")}</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Trust() {
  const { t } = useShop();
  const items = [
    ["trust.delivery", "M3 7h11v10H3zM14 10h4l3 3v4h-7z"],
    ["trust.cod", "M2.5 6h19v12.5h-19z"],
    ["trust.fabric", "M12 3c3 3.5 3 8.5 0 12-3-3.5-3-8.5 0-12Z"],
    ["trust.whatsapp", "M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Z"],
    ["trust.exchange", "M3 8a9 9 0 0 1 15-3l3 3M21 4v5h-5"],
  ];
  return (
    <section className="trust" aria-label={t("trust.delivery")}>
      <div className="container trust-grid">
        {items.map(([key, d]) => (
          <div className="trust-item" key={key}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d={d} />
            </svg>
            <span>{t(key)}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Why() {
  const { t } = useShop();
  const icons = [
    "M12 3c3 3.5 3 8.5 0 12-3-3.5-3-8.5 0-12Z",
    "M4 20 20 4M9 4h11v11M4 9v11h11",
    "M3 7h11v10H3zM14 10h4l3 3v4h-7z",
    "M2.5 6h19v12.5h-19z",
  ];
  const items = t("why.items");
  return (
    <section className="section section-dark" id="about">
      <div className="container">
        <div className="section-head reveal">
          <p className="eyebrow">{t("why.eyebrow")}</p>
          <h2>{t("why.title")}</h2>
          <hr className="gold-rule" style={{ marginInline: "auto" }} />
          <p>{t("why.sub")}</p>
        </div>
        <div className="why-grid">
          {(Array.isArray(items) ? items : []).map((c, i) => (
            <div className="why-card reveal" key={c.t}>
              <div className="ico">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d={icons[i % icons.length]} />
                </svg>
              </div>
              <h3>{c.t}</h3>
              <p>{c.d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function About() {
  const { t } = useShop();
  return (
    <section className="section" id="story">
      <div className="container">
        <div className="about-grid">
          <div className="about-media reveal">
            <img src={IMAGES.about} alt={t("about.title")} loading="lazy" decoding="async" width="900" height="675" />
          </div>
          <div className="about-copy reveal">
            <p className="eyebrow">{t("about.eyebrow")}</p>
            <h2>{t("about.title")}</h2>
            <hr className="gold-rule" />
            <p>{t("about.p1")}</p>
            <p>{t("about.p2")}</p>
            <div className="about-stats">
              <div>
                <strong>8</strong>
                <span>{t("about.s1")}</span>
              </div>
              <div>
                <strong>1 000+</strong>
                <span>{t("about.s2")}</span>
              </div>
              <div>
                <strong>30+</strong>
                <span>{t("about.s3")}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Gallery() {
  const { t } = useShop();
  const images = IMAGES.gallery || [];
  const [open, setOpen] = useState(-1);

  useEffect(() => {
    if (open < 0) return;
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(-1);
      if (e.key === "ArrowRight") setOpen((i) => (i + 1) % images.length);
      if (e.key === "ArrowLeft") setOpen((i) => (i - 1 + images.length) % images.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, images.length]);

  return (
    <section className="section" id="gallery">
      <div className="container">
        <div className="section-head reveal">
          <p className="eyebrow">{t("gallery.eyebrow")}</p>
          <h2>{t("gallery.title")}</h2>
          <hr className="gold-rule" style={{ marginInline: "auto" }} />
          <p>{t("gallery.sub")}</p>
        </div>
        <div className="gal-grid">
          {images.map((src, i) => (
            <button
              key={src + i}
              className="gal-item"
              type="button"
              onClick={() => setOpen(i)}
              aria-label={t("gallery.alt")}
            >
              <img src={src} alt={t("gallery.alt")} loading="lazy" decoding="async" width="700" height="700" />
            </button>
          ))}
        </div>
        <div className="gal-cta">
          <a className="btn btn-emerald" href="https://instagram.com/fashion_zayyan" target="_blank" rel="noopener">
            {t("gallery.follow")}
          </a>
        </div>
      </div>

      {open >= 0 && (
        <div className="lightbox show" role="dialog" aria-modal="true" onClick={() => setOpen(-1)}>
          <button className="lb-close" type="button" onClick={() => setOpen(-1)} aria-label="×">
            ×
          </button>
          <img
            src={images[open]}
            alt={t("gallery.alt")}
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </section>
  );
}

export function Steps() {
  const { t } = useShop();
  const items = t("steps.items");
  return (
    <section className="section" id="how">
      <div className="container">
        <div className="section-head reveal">
          <p className="eyebrow">{t("how.eyebrow")}</p>
          <h2>{t("how.title")}</h2>
          <hr className="gold-rule" style={{ marginInline: "auto" }} />
          <p>{t("how.sub")}</p>
        </div>
        <div className="steps">
          {(Array.isArray(items) ? items : []).map((s, i) => (
            <div className="step reveal" key={s.t}>
              <div className="step-num" aria-hidden="true">
                {i + 1}
              </div>
              <div>
                <h3>{s.t}</h3>
                <p>{s.d}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Reviews() {
  const { t } = useShop();
  const items = t("reviews.items");
  const shots = IMAGES.reviewScreenshots || [];
  return (
    <section className="section" id="reviews">
      <div className="container">
        <div className="section-head reveal">
          <p className="eyebrow">{t("reviews.eyebrow")}</p>
          <h2>{t("reviews.title")}</h2>
          <hr className="gold-rule" style={{ marginInline: "auto" }} />
          <p>{t("reviews.sub")}</p>
        </div>
        <div className="rev-grid">
          {(Array.isArray(items) ? items : []).map((r) => (
            <article className="review reveal" key={r.name}>
              <Stars />
              <p>“{r.text}”</p>
              <div className="review-footer">
                <span className="avatar" aria-hidden="true">
                  {r.name.charAt(0)}
                </span>
                <span>
                  <strong>{r.name}</strong>
                  <small>{r.city}</small>
                </span>
                <span className="verified">✓ {t("reviews.verified")}</span>
              </div>
            </article>
          ))}
        </div>
        {shots.length ? (
          <div className="gal-grid" style={{ marginTop: 28 }}>
            {shots.map((src, i) => (
              <div className="gal-item" key={src + i}>
                <img src={src} alt={t("reviews.verified")} loading="lazy" decoding="async" width="700" height="700" />
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}

export function Faq() {
  const { t } = useShop();
  const items = t("faq.items");
  const [open, setOpen] = useState(-1);
  return (
    <section className="section" id="faq">
      <div className="container">
        <div className="section-head reveal">
          <p className="eyebrow">{t("faq.eyebrow")}</p>
          <h2>{t("faq.title")}</h2>
          <hr className="gold-rule" style={{ marginInline: "auto" }} />
        </div>
        <div className="faq">
          {(Array.isArray(items) ? items : []).map((f, i) => (
            <div className={`faq-item${open === i ? " open" : ""}`} key={f.q}>
              <button
                className="faq-q"
                type="button"
                aria-expanded={open === i}
                onClick={() => setOpen(open === i ? -1 : i)}
              >
                <span>{f.q}</span>
                <span className="plus" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </span>
              </button>
              <div className="faq-a">
                <div>
                  <p>{f.a}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Contact() {
  const { t, settings } = useShop();
  const main = settings.whatsapp_main;
  const second = settings.whatsapp_second;
  return (
    <section className="section" id="contact">
      <div className="container">
        <div className="section-head reveal">
          <p className="eyebrow">{t("contact.eyebrow")}</p>
          <h2>{t("contact.title")}</h2>
          <hr className="gold-rule" style={{ marginInline: "auto" }} />
          <p>{t("contact.sub")}</p>
        </div>
        <div className="contact-grid">
          <a className="contact-card reveal" href={waLink(main, t("wa.hello"))} target="_blank" rel="noopener">
            <span className="cc-ico">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Z" />
              </svg>
            </span>
            <strong>{t("contact.waMain")}</strong>
            <span dir="ltr" className="cc-value">
              +{main}
            </span>
          </a>
          <a className="contact-card reveal" href={waLink(second, t("wa.hello"))} target="_blank" rel="noopener">
            <span className="cc-ico">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z" />
              </svg>
            </span>
            <strong>{t("contact.waSecond")}</strong>
            <span dir="ltr" className="cc-value">
              +{second}
            </span>
          </a>
          <a
            className="contact-card reveal"
            href="https://instagram.com/fashion_zayyan"
            target="_blank"
            rel="noopener"
          >
            <span className="cc-ico">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
              </svg>
            </span>
            <strong>{t("contact.instagram")}</strong>
            <span className="cc-value">@fashion_zayyan</span>
          </a>
        </div>
      </div>
    </section>
  );
}

export function Track() {
  const { t } = useShop();
  const [number, setNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  async function submit(e) {
    e.preventDefault();
    setResult(null);
    if (!number.trim() || !phone.trim()) {
      setMsg(t("track.missing"));
      return;
    }
    setBusy(true);
    setMsg(t("adm.loading"));
    try {
      const row = await trackOrder(number.trim().toUpperCase(), phone.trim());
      if (row && row.number) {
        setResult(row);
        setMsg("");
      } else {
        setMsg(t("track.notFound"));
      }
    } catch {
      setMsg(t("track.notFound"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="section" id="track">
      <div className="container">
        <div className="section-head reveal">
          <p className="eyebrow">{t("track.eyebrow")}</p>
          <h2>{t("track.title")}</h2>
          <hr className="gold-rule" style={{ marginInline: "auto" }} />
          <p>{t("track.sub")}</p>
        </div>
        <div className="track-box reveal">
          <form className="track-form" onSubmit={submit} noValidate>
            <div className="field">
              <label htmlFor="trackNumber">{t("track.number")}</label>
              <input
                className="input"
                id="trackNumber"
                value={number}
                onChange={(e) => setNumber(e.target.value)}
                placeholder="FZ-XXXXXX"
                dir="ltr"
                autoComplete="off"
              />
            </div>
            <div className="field">
              <label htmlFor="trackPhone">{t("track.phone")}</label>
              <input
                className="input"
                id="trackPhone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                type="tel"
                inputMode="tel"
                placeholder="06 12 34 56 78"
                dir="ltr"
                autoComplete="tel"
              />
            </div>
            <button className="btn btn-emerald" type="submit" disabled={busy}>
              {t("track.btn")}
            </button>
          </form>
          <p className="track-msg" role="status" aria-live="polite">
            {msg}
          </p>
          {result && (
            <div className="track-result">
              <p>
                <strong>{result.number}</strong> — {t("status." + result.status)}
              </p>
              <p>
                {t("track.date")}: {new Date(result.created_at).toLocaleDateString()}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  const { t, settings } = useShop();
  return (
    <footer>
      <div className="container">
        <div className="foot-grid">
          <div className="foot-col">
            <h4>Fashion Zayyan</h4>
            <p>{t("footer.about")}</p>
          </div>
          <div className="foot-col">
            <h4>{t("footer.linksTitle")}</h4>
            <a href="#collection">{t("nav.collection")}</a>
            <a href="#about">{t("nav.about")}</a>
            <a href="#how">{t("nav.how")}</a>
            <a href="#faq">{t("faq.title")}</a>
          </div>
          <div className="foot-col">
            <h4>{t("footer.contactTitle")}</h4>
            <a href={waLink(settings.whatsapp_main, t("wa.hello"))} dir="ltr">
              +{settings.whatsapp_main}
            </a>
            <a href={waLink(settings.whatsapp_second, t("wa.hello"))} dir="ltr">
              +{settings.whatsapp_second}
            </a>
            <a href="https://instagram.com/fashion_zayyan">@fashion_zayyan</a>
            <span>{t("contact.hours")}</span>
          </div>
          <div className="foot-col">
            <h4>{t("footer.infoTitle")}</h4>
            <span>{t("footer.ship")}</span>
            <span>{t("trust.cod")}</span>
            <span>{t("trust.exchange")}</span>
            <a href="#track">{t("track.title")}</a>
            <a href="/admin">{t("footer.admin")}</a>
          </div>
        </div>
        <div className="foot-bottom">
          <span>
            © {new Date().getFullYear()} Fashion Zayyan. {t("footer.rights")}
          </span>
          <span>{t("footer.made")}</span>
        </div>
      </div>
    </footer>
  );
}
