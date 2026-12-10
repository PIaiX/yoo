import { getImageURL } from "@/helpers/all";
import { getBaseUrl } from "./seo";

const absolute = async (path) => {
  if (!path) return null;
  if (String(path).startsWith("http")) return String(path);
  const base = await getBaseUrl();
  return `${base}${path.startsWith("/") ? "" : "/"}${path}`;
};

const mediaUrl = async (path, type, size = "full") =>
  absolute(getImageURL({ path, type, size }));

const socialLinks = (options) =>
  [
    options?.info?.whatsapp?.value,
    options?.info?.telegram?.value,
    options?.info?.vk?.value,
    options?.info?.instagram?.value,
  ].filter(Boolean);

/**
 * schema.org разметка. Данные берутся из тех же полей конфига,
 * что и витрина (options.info / options.app / сущности бэкенда).
 * Функции асинхронные: базовый URL берётся из headers() (Next 15).
 */
export async function organizationJsonLd(options, affiliate) {
  const base = await getBaseUrl();
  const name = affiliate?.title || options?.title || "YooApp";
  const logo = (await mediaUrl(options?.logo, "all/web/logo")) ?? `${base}/logo.png`;

  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name,
    url: base,
    logo,
    image: logo,
    sameAs: socialLinks(options),
    ...(affiliate?.phone?.[0]
      ? { telephone: String(affiliate.phone[0]) }
      : options?.info?.phone?.value
      ? { telephone: String(options.info.phone.value) }
      : {}),
  };
}

export async function websiteJsonLd(options) {
  const base = await getBaseUrl();
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: options?.title || "YooApp",
    url: base,
    inLanguage: "ru",
    potentialAction: {
      "@type": "SearchAction",
      target: `${base}/search?text={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export async function productJsonLd({ product, options, affiliate }) {
  if (!product?.id) return null;
  const base = await getBaseUrl();
  const price = Number(product.price ?? 0);
  const image =
    (await mediaUrl(product.medias, "product")) ??
    `${base}/imgs/empty-product-image.png`;

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description || product?.options?.subtitle || product.title,
    image: [image],
    sku: String(product.id),
    brand: {
      "@type": "Brand",
      name: affiliate?.title || options?.title || "YooApp",
    },
    offers: {
      "@type": "Offer",
      url: `${base}/product/${product.alias || product.id}`,
      priceCurrency: "RUB",
      price: Number.isFinite(price) ? price.toFixed(2) : "0.00",
      availability:
        product?.status === false
          ? "https://schema.org/OutOfStock"
          : "https://schema.org/InStock",
    },
  };
}

export async function offerJsonLd({ sale }) {
  if (!sale?.id) return null;
  const base = await getBaseUrl();
  return {
    "@context": "https://schema.org",
    "@type": "Offer",
    name: sale.title,
    description: sale.desc || sale.title,
    url: `${base}/promo/${sale.alias || sale.id}`,
    image: await mediaUrl(sale.medias, "sale"),
    availability: "https://schema.org/InStock",
    priceCurrency: "RUB",
  };
}

export async function articleJsonLd({ blog, options, affiliate }) {
  if (!blog?.id) return null;
  const base = await getBaseUrl();
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: blog.title,
    description: String(blog.content || "")
      .replace(/<[^>]+>/g, " ")
      .slice(0, 300),
    image: await mediaUrl(blog.media, "blog"),
    url: `${base}/blog/${blog.alias || blog.id}`,
    mainEntityOfPage: { "@type": "WebPage", "@id": `${base}/blog/${blog.alias || blog.id}` },
    author: {
      "@type": "Organization",
      name: affiliate?.title || options?.title || "YooApp",
    },
    publisher: {
      "@type": "Organization",
      name: options?.title || "YooApp",
      logo: await mediaUrl(options?.logo, "all/web/logo"),
    },
  };
}

export async function breadcrumbJsonLd(items = []) {
  const base = await getBaseUrl();
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item:
        item.url?.startsWith("http") || !item.url
          ? item.url
          : `${base}${item.url}`,
    })),
  };
}
