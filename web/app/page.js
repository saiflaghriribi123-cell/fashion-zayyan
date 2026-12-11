import Providers from "@/components/Providers";
import Site from "@/components/Site";
import { getProducts, getSettings } from "@/lib/db";

/* Products and settings come from Supabase on every request, so a change in
   the admin panel shows on the shop straight away. */
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [products, settings] = await Promise.all([getProducts(), getSettings()]);
  const visible = products.filter((p) => p.available);

  return (
    <Providers settings={settings}>
      <Site products={visible} />
    </Providers>
  );
}
