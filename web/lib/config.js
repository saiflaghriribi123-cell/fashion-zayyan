/* Shop settings that are not in the database.
   Delivery fee, free-delivery amount, WhatsApp numbers and the open/closed
   switch are read from the fz_settings table; these are the fallbacks. */

export const CONFIG = {
  WHATSAPP_MAIN: "212780856864",
  WHATSAPP_SECOND: "212772640646",
  INSTAGRAM: "https://instagram.com/fashion_zayyan",
  INSTAGRAM_HANDLE: "@fashion_zayyan",

  DELIVERY_FEE: 35,
  FREE_DELIVERY_THRESHOLD: 600,

  SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL || "https://bhqawihxuognhokfqekj.supabase.co",
  SUPABASE_KEY: process.env.NEXT_PUBLIC_SUPABASE_KEY || "sb_publishable_IhL_WK-JSN9gU0lohGP66w_y72P-GIT",

  DEFAULT_LANG: "ar",
  CURRENCY: { ar: "د.م", fr: "MAD", en: "MAD" },
  SHOP: "Fashion Zayyan",

  /* Shown in the best sellers row when no product has the "Best" badge. */
  BEST_SELLERS: ["kaftan", "velvetWomen", "mkhzania", "modern"],

  /* Size guide (chest, waist, length, shoulder in cm). */
  SIZE_GUIDE: [
    { size: "S", chest: 90, waist: 76, length: 140, shoulder: 38 },
    { size: "M", chest: 96, waist: 82, length: 142, shoulder: 40 },
    { size: "L", chest: 102, waist: 88, length: 144, shoulder: 42 },
    { size: "XL", chest: 108, waist: 94, length: 146, shoulder: 44 },
    { size: "XXL", chest: 114, waist: 100, length: 148, shoulder: 46 },
    { size: "38", chest: 86, waist: 70, length: 138, shoulder: 37 },
    { size: "40", chest: 90, waist: 74, length: 140, shoulder: 38 },
    { size: "42", chest: 94, waist: 78, length: 142, shoulder: 39 },
    { size: "44", chest: 98, waist: 82, length: 144, shoulder: 40 },
    { size: "46", chest: 102, waist: 86, length: 146, shoulder: 41 },
    { size: "48", chest: 106, waist: 90, length: 148, shoulder: 42 },
  ],

  DEFAULT_DELIVERY: { ar: "2-4 أيام عمل", fr: "2-4 jours ouvrés", en: "2-4 working days" },
};
