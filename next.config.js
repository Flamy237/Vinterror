/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config, { isServer, dev }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        canvas: false,
        fs: false,
        // ✅ encoding est une dépendance optionnelle de node-fetch
        // inutile dans le browser, on l'ignore
        encoding: false,
      };
    }
    return config;
  },
};

module.exports = nextConfig;