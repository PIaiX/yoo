import {
  getBlogs,
  getDocuments,
  getHome,
  getSales,
} from "@/lib/server/content";
import { getSiteContext } from "@/lib/server/site";
import { getBaseUrl } from "@/lib/seo";

export const revalidate = 3600;

const STATIC_ROUTES = [
  { path: "/", priority: 1, changeFrequency: "daily" },
  { path: "/categories", priority: 0.9, changeFrequency: "daily" },
  { path: "/promo", priority: 0.8, changeFrequency: "daily" },
  { path: "/blogs", priority: 0.6, changeFrequency: "weekly" },
  { path: "/documents", priority: 0.4, changeFrequency: "monthly" },
  { path: "/info", priority: 0.5, changeFrequency: "monthly" },
  { path: "/contact", priority: 0.5, changeFrequency: "monthly" },
  { path: "/delivery", priority: 0.4, changeFrequency: "monthly" },
  { path: "/policy", priority: 0.3, changeFrequency: "yearly" },
  { path: "/policy-cookie", priority: 0.3, changeFrequency: "yearly" },
];

/**
 * Sitemap строится под конкретный сайт (projectName определяется по домену):
 * у каждого тенанта свой набор категорий, товаров, акций и новостей.
 *
 * Категории и товары берём из /catalog/home — это единственный эндпоинт,
 * который отдаёт полное меню сайта (в блоке `menu`).
 */
export default async function sitemap() {
  const baseUrl = await getBaseUrl();
  const context = await getSiteContext();

  const [home, sales, blogs, documents] = await Promise.all([
    getHome({
      affiliateId: context.affiliate?.id,
      multiBrand: context.options?.multiBrand,
    }),
    getSales({
      affiliateId: context.affiliate?.id,
      multiBrand: context.options?.multiBrand,
    }),
    getBlogs({ size: 50 }),
    getDocuments(),
  ]);

  const now = new Date();

  const menuWidget = home?.widgets?.find((widget) => widget?.value === "menu");
  const categories =
    home?.categories?.length > 0 ? home.categories : menuWidget?.items ?? [];

  const products = categories.flatMap((category) => {
    const list = category?.products?.items ?? category?.products ?? [];
    return Array.isArray(list) ? list : [];
  });

  const entries = STATIC_ROUTES.map((route) => ({
    url: `${baseUrl}${route.path}`,
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  categories.forEach((category) => {
    if (!category?.id) return;
    entries.push({
      url: `${baseUrl}/category/${category.id}`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.8,
    });
  });

  products.forEach((product) => {
    if (!product?.id) return;
    entries.push({
      url: `${baseUrl}/product/${product.id}`,
      lastModified: product.updatedAt ? new Date(product.updatedAt) : now,
      changeFrequency: "daily",
      priority: 0.7,
    });
  });

  (Array.isArray(sales) ? sales : []).forEach((sale) => {
    if (!sale?.id) return;
    entries.push({
      url: `${baseUrl}/promo/${sale.id}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    });
  });

  (Array.isArray(blogs) ? blogs : []).forEach((blog) => {
    if (!blog?.id) return;
    entries.push({
      url: `${baseUrl}/blog/${blog.id}`,
      lastModified: blog?.date ? new Date(blog.date) : now,
      changeFrequency: "monthly",
      priority: 0.5,
    });
  });

  (documents?.items ?? []).forEach((document) => {
    const slug = document?.link ?? document?.id;
    if (!slug) return;
    entries.push({
      url: `${baseUrl}/document/${slug}`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    });
  });

  // защита от дублей (категория может прийти и в categories, и в menu)
  const seen = new Set();
  return entries.filter((entry) => {
    if (seen.has(entry.url)) return false;
    seen.add(entry.url);
    return true;
  });
}
