import type { NextConfig } from "next";

// Vercel Hobby: tudo estático (output: 'export'), sem otimização de imagem da Vercel.
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;
