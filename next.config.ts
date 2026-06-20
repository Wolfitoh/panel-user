import type { NextConfig } from "next";

const productionBasePath = (process.env.PANEL_BASE_PATH || "/anuncia/panel/usuario").replace(
  /\/$/,
  ""
);
const basePath = process.env.NODE_ENV === "production" ? productionBasePath : "";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true
  },
  basePath,
  assetPrefix: basePath || undefined
};

export default nextConfig;
