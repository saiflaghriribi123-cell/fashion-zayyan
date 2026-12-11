import "./globals.css";

export const metadata = {
  title: "Fashion Zayyan — جلابات تقليدية وعصرية | Jellabas & Kaftans au Maroc",
  description:
    "Fashion Zayyan — دار أزياء مغربية: جلابات تقليدية وعصرية، قفاطين ومخمليات للنساء والبنات. توصيل لجميع مدن المغرب والدفع عند الاستلام. اطلبي عبر واتساب.",
  metadataBase: new URL("https://fashionzayyan.com"),
  openGraph: {
    type: "website",
    siteName: "Fashion Zayyan",
    title: "Fashion Zayyan — Jellabas traditionnelles et modernes",
    description:
      "Maison de couture marocaine. Jellabas, kaftans et velours pour femmes et fillettes. Livraison partout au Maroc, paiement à la livraison.",
    locale: "ar_MA",
    images: ["https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1200&q=80"],
  },
  icons: {
    icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Ccircle cx='32' cy='32' r='32' fill='%230F3D2E'/%3E%3Cpath d='M20 20h24l-16 24h16' fill='none' stroke='%23C9A24D' stroke-width='4' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E",
  },
};

export const viewport = {
  themeColor: "#0F3D2E",
  width: "device-width",
  initialScale: 1,
};

const FONTS =
  "https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;600;700&family=Poppins:wght@300;400;500;600&family=Amiri:wght@400;700&family=Cairo:wght@300;400;600;700&display=swap";

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href={FONTS} />
      </head>
      <body>{children}</body>
    </html>
  );
}
