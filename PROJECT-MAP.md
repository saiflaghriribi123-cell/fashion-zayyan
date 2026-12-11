# Fashion Zayyan — Project Map

A storefront and admin panel for a Moroccan jellaba shop. Arabic is the default
language; French and English are also supported. Products, orders and shop
settings live in Supabase, so a change in the admin panel shows on the shop at once.

---

## 1. What is in this repository

| Path | What it is |
| --- | --- |
| `web/` | **The Next.js app. This is the active project.** |
| `index.html` | The old single-file version. It still runs, but do not add features here. It is kept as a reference and as a fallback on GitHub Pages. |
| `PROJECT-MAP.md` | This file. |
| `tools/` | Small scripts that moved data from `index.html` into `web/` (CSS, translations, static data). Not part of the build. |
| `.cloud-attachments/`, `.freebuff/` | Local tool folders. Ignored by git. |

---

## 2. Stack

- **Next.js 15** (App Router, JavaScript, no TypeScript)
- **React 19**
- **Plain CSS** in `web/app/globals.css` (no Tailwind). The green/gold design comes from here.
- **Supabase** for the database, auth and photo storage, through its REST API with `fetch` (no SDK, so no extra dependency and it works on the server too).
- Package manager: **Bun** (`bun install`, `bun run dev`). npm works too.

---

## 3. Run it

```bash
cd web
bun install          # or: npm install
bun run dev          # http://127.0.0.1:3000
bun run build        # production build
bun run start        # serve the production build
```

Environment variables (optional — the defaults are inside `web/lib/config.js`):

```
NEXT_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
NEXT_PUBLIC_SUPABASE_KEY=<publishable key>
```

Put them in `web/.env.local`. The publishable key is safe in the browser; the
database rules (RLS) decide who may read or write what.

---

## 4. Folder map

```
web/
├─ app/
│  ├─ layout.js          Root layout: <html lang="ar" dir="rtl">, fonts, SEO metadata.
│  ├─ page.js            Home page. Server component: loads products + settings, then
│  │                     renders <Providers><Site/></Providers>.
│  ├─ admin/page.js      /admin route. Renders the admin panel (client only, noindex).
│  └─ globals.css        All styles. One file, mobile-first.
│
├─ components/
│  ├─ Providers.jsx      Context for language (ar/fr/en), cart, toast, shop settings.
│  │                     Saves the cart and the language in localStorage.
│  ├─ Site.jsx           Wires the storefront together; cart drawer / checkout / thanks state.
│  ├─ Header.jsx         Announcement bar, "shop closed" banner, nav, language switch, cart button.
│  ├─ Collection.jsx     Product grid + filters (category, colour, price, search) + one product card.
│  ├─ Sections.jsx       Hero, Trust, Why, About, Gallery, Steps, Reviews, FAQ, Contact,
│  │                     Track order, Footer.
│  ├─ Cart.jsx           Cart drawer, checkout modal (writes the order to Supabase),
│  │                     thank-you modal with the WhatsApp button.
│  └─ admin/
│     ├─ AdminApp.jsx    Login gate, tabs, sales cards and charts, CSV export, settings form.
│     ├─ Products.jsx    Product list, add/edit form, photo upload, availability switch, delete.
│     └─ Orders.jsx      Order list, search and filters, status change, note, print slip.
│
└─ lib/
   ├─ config.js          Fallback constants: WhatsApp numbers, delivery fee, size guide, currency.
   ├─ data.js            Static data: hero/about/gallery images, colours, size sets, city list.
   ├─ i18n.js            All translations (ar, fr, en) and the t() helper.
   ├─ db.js              Supabase layer: products, settings, orders, auth, photo upload.
   └─ shop.js            Small helpers: money, WhatsApp link, order text, order number.
```

---

## 5. How the data flows

```
Supabase (PostgreSQL)                      Next.js
┌────────────────────────┐   read    ┌──────────────────────────┐
│ fz_products            │──────────▶│ app/page.js (server)     │
│ fz_settings            │           │   getProducts()          │
└────────────────────────┘           │   getSettings()          │
                                     └────────────┬─────────────┘
                                                  │ props
                                                  ▼
┌────────────────────────┐  insert   ┌──────────────────────────┐
│ fz_orders              │◀──────────│ Checkout modal (browser)  │
└───────────┬────────────┘           └──────────────────────────┘
            │ read / update (only for a signed-in admin)
            ▼
┌────────────────────────┐  upload   ┌──────────────────────────┐
│ storage: fz-photos     │◀──────────│ Admin → Products          │
└────────────────────────┘           └──────────────────────────┘
```

**Tables**

- `fz_products` — `id, name_ar/fr/en, desc_ar/fr/en, category, price, old_price, size_kind, sizes (jsonb), colors (jsonb), stock, is_new, is_best, photos (jsonb), available, position`
- `fz_orders` — `id, number, created_at, name, phone, city, address, notes, custom_size, items (jsonb), subtotal, delivery, total, status, admin_note, lang`
- `fz_settings` — key/value rows: `delivery_fee, free_from, whatsapp_main, whatsapp_second, shop_open, announcement_ar, announcement_fr, announcement_en`
- `fz_admins` — user ids allowed to read orders and write products
- `fz_photos` (storage bucket, public read, admin write)

**Rules (RLS)**

- Anyone can read products and settings.
- Anyone can create an order. Nobody anonymous can read orders.
- Only a signed-in user listed in `fz_admins` can read orders, change their status, write products or upload photos.

**Order flow** — the order is saved to `fz_orders` first. Only after the save
succeeds does the browser open WhatsApp with the order text. If the save fails,
the customer sees an error and the cart stays.

---

## 6. Where the next features go

The app is split so new parts do not touch the storefront.

### A dashboard (analytics, not the order list)
1. Add `web/app/dashboard/page.js`.
2. Reuse `getOrders`, `getProducts` from `lib/db.js` and the calculation block in
   `components/admin/AdminApp.jsx` (`stats` useMemo) — it already returns revenue
   today / 7 days / 30 days, by status, top products, top cities, low stock.
3. For bigger data, move the calculations into `web/lib/metrics.js` and call it
   from both pages. If you add a chart library, keep it inside that one page.
4. A server-side dashboard is possible: read the session cookie, or use a
   service-role key **only** in a route handler under `web/app/api/`.

### A second database / more tables
1. All SQL is in `supabase/migrations/` of the Supabase project (not in git).
   Keep new tables prefixed `fz_` so they stay together.
2. Add one function per table in `web/lib/db.js` (`get…`, `save…`, `remove…`).
   Components must never call `fetch` directly.
3. Add the rules in the same migration: public read where it makes sense,
   admin-only write through `fz_is_admin()`.
4. If a table needs a type map, add it next to `mapProduct` in `db.js`.

### Other things already prepared
- `lib/config.js` reads `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_KEY`, so you can point the app at another Supabase project without touching code.
- `Providers.jsx` holds language, cart and toasts. New pages can use `useShop()`.
- Translations live in one file. Add a key in `ar`, `fr` and `en`, then use `t("key")`.
  Run `bun ../tools/check-keys.mjs` from the repo root to list missing keys.

---

## 7. Admin panel

- Address: `/admin`
- Login: Supabase Auth (email + password). The account must be in `fz_admins`.
- Tabs: **Sales**, **Products**, **Orders**, **Settings**.
- Session is stored in `localStorage` and refreshed automatically (`ensureToken()`).
- Change the password in Supabase → Authentication → Users.

---

## 8. Deploy

**Vercel (recommended for Next.js):**
1. Import the repo, set **Root Directory = `web`**.
2. Framework: Next.js. Build: `next build`. Add the two environment variables if you change projects.
3. Deploy. `/admin` works on the same domain.

**GitHub Pages** cannot run Next.js server rendering. The old `index.html` still
works there. Keep it until the Next.js site is live on Vercel, then remove it.

---

## 9. Known gaps

- Occasion filters and the promo countdown from the old page are not ported (the database has no occasion column).
- The size-guide table exists in `config.js` but has no screen yet.
- The order delivery-slip print uses a pop-up window; some mobile browsers block pop-ups.
- No tests yet. The check is `bun run build` plus a manual pass on the shop and `/admin`.
