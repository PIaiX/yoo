import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const API_BASE_URL = process.env.API_BASE_URL || "https://api.yooapp.ru";
// Домен проекта по умолчанию: нужен на localhost и как fallback в проде.
const PROJECT_NAME = process.env.PROJECT_NAME || process.env.NEXT_PUBLIC_PROJECT_NAME || "";
const FILE_BASE_URL = process.env.FILE_BASE_URL || `${API_BASE_URL}/file`;

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,

  // Проект переносится 1:1 из CRA: правило eslint в CRA-стиле не настроено,
  // поэтому линт не должен валить production-сборку.
  eslint: { ignoreDuringBuilds: true },

  images: {
    // Файлы отдаёт бэкенд: <FILE_BASE_URL>/<type>/<size>/<media>
    remotePatterns: [
      { protocol: "https", hostname: "api.yooapp.ru", pathname: "/file/**" },
      { protocol: "https", hostname: "**.yooapp.ru" },
      { protocol: "https", hostname: "**.yooapp.app" },
    ],
    formats: ["image/avif", "image/webp"],
    deviceSizes: [360, 420, 640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },

  env: {
    API_BASE_URL,
    FILE_BASE_URL,
    NEXT_PUBLIC_PROJECT_NAME: PROJECT_NAME,
  },

  webpack(config) {
    // Сохраняем исходный код 1:1: react-router-dom в компонентах заменяется
    // на совместимый адаптер поверх next/link + next/navigation.
    config.resolve.alias = {
      ...config.resolve.alias,
      "react-router-dom$": path.resolve(__dirname, "src/compat/react-router-dom.jsx"),
      "react-helmet$": path.resolve(__dirname, "src/compat/react-helmet.jsx"),
      "react-lazy-load-image-component$": path.resolve(__dirname, "src/compat/lazy-image.jsx"),
    };
    return config;
  },

  async rewrites() {
    return [
      // Изображения и файлы бэкенда проксируются через тот же хост,
      // как это было в SPA (FILE_URL = https://<host>/file).
      { source: "/file/:path*", destination: `${FILE_BASE_URL}/:path*` },
    ];
  },

  async redirects() {
    return [
      // Легаси-ссылки из конфигов бэкенда (блоки services/projects ссылались
      // на несуществующие в SPA разделы) — чтобы не отдавать 404.
      { source: "/services", destination: "/categories", permanent: false },
      { source: "/projects", destination: "/", permanent: false },
      { source: "/services/:id", destination: "/categories", permanent: false },
      { source: "/service/:id", destination: "/categories", permanent: false },
      { source: "/project/:id", destination: "/", permanent: false },
      { source: "/portfolio", destination: "/", permanent: false },
      { source: "/about", destination: "/info", permanent: false },
      { source: "/offer", destination: "/promo", permanent: false },
      { source: "/sale", destination: "/promo", permanent: false },
      { source: "/sales", destination: "/promo", permanent: false },
      { source: "/blog", destination: "/blogs", permanent: false },
      { source: "/policy/privacy", destination: "/policy", permanent: false },
    ];
  },

  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
