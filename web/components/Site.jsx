"use client";

import { useEffect, useState } from "react";
import Header from "./Header";
import Collection, { Bestsellers } from "./Collection";
import { About, Contact, Faq, Footer, Gallery, Hero, Reviews, Steps, Track, Trust, Why } from "./Sections";
import { CartDrawer, CheckoutModal, ThanksModal } from "./Cart";
import { useShop } from "./Providers";
import { waLink } from "@/lib/shop";

export default function Site({ products }) {
  const { t, settings } = useShop();
  const [cartOpen, setCartOpen] = useState(false);
  const [checkout, setCheckout] = useState(false);
  const [done, setDone] = useState(null);

  /* Fade sections in when they enter the screen (safe fallback: show all). */
  useEffect(() => {
    const els = Array.from(document.querySelectorAll(".reveal:not(.in)"));
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    els.forEach((el) => io.observe(el));
    const timer = setTimeout(() => els.forEach((el) => el.classList.add("in")), 2500);
    return () => {
      clearTimeout(timer);
      io.disconnect();
    };
  }, [products.length]);

  return (
    <>
      <Header onOpenCart={() => setCartOpen(true)} />

      <main>
        <Hero />
        <Trust />
        <Bestsellers products={products} />
        <Collection products={products} />
        <Why />
        <About />
        <Gallery />
        <Steps />
        <Reviews />
        <Faq />
        <Contact />
        <Track />
      </main>

      <Footer />

      <a
        className="fab-wa"
        href={waLink(settings.whatsapp_main, t("wa.hello"))}
        target="_blank"
        rel="noopener"
        aria-label={t("contact.waMain")}
      >
        <svg viewBox="0 0 24 24" fill="currentColor" width="26" height="26">
          <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 20Z" />
        </svg>
      </a>

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        onCheckout={() => {
          setCartOpen(false);
          setCheckout(true);
        }}
      />

      <CheckoutModal
        open={checkout}
        onClose={() => setCheckout(false)}
        onDone={(result) => {
          setCheckout(false);
          setDone(result);
        }}
      />

      {done ? <ThanksModal order={done.order} link={done.link} onClose={() => setDone(null)} /> : null}
    </>
  );
}
