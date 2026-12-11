/** @type {import('next').NextConfig} */
const nextConfig = {
  // Photos come from Supabase Storage and Unsplash, so plain <img> is used.
  images: { unoptimized: true },
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
