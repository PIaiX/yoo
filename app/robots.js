import { getBaseUrl } from "@/lib/seo";

export default async function robots() {
  const baseUrl = await getBaseUrl();

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/account/",
          "/cart",
          "/checkout",
          "/search",
          "/login",
          "/recovery",
          "/activate",
          "/activate-email/",
          "/activate-telegram",
          "/activate-whatsapp",
          "/activate-fast-call",
          "/redirect/",
          "/api/",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
