import { getImageURL } from "@/helpers/all";
import { getBaseUrl } from "./seo";

const absolute = (path) => {
  if (!path) return null;
  if (String(path).startsWith("http")) return String(path);
  return `${getBaseUrl()}${path.startsWith("/") ? "" : "/"}${path}`;
};

const mediaUrl = (path, type, size = "full") =>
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
 */
export function organizationJsonLd(options, affiliate) {
  const base = getBaseUrl();
  const name = affiliate?.title || options?.title || "YooApp";

  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name,
    url: base,
    logo: mediaUrl(options?.logo, "all/web/logo") ?? `${base}/logo.png`,
    image: mediaUrl(options?.logo, "all/web/logo") ?? `${base}/logo.png`,
    sameAs: socialLinks(options),
    ...(affiliate?.phone?.[0]
      ? { telephone: String(affiliate.phone[0]) }
      : options?.info?.phone?.value
      ? { telephone: String(options.info.phone.value) }
      : {}),
  };
}

export function websiteJsonLd(options) {
  const base = getBaseUrl();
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

export function productJsonLd({ product, options, affiliate }) {
  if (!product?.id) return null;
  const base = getBaseUrl();
  const price = Number(product.price ?? 0);
  const image =
    mediaUrl(product.medias, "product") ?? `${base}/imgs/empty-product-image.png`;

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description:
      product.description ||
      product?.options?.subtitle ||
      product.title,
    image: [image],
    sku: String(product.id),
    brand: {
      "@type": "Brand",
      name: affiliate?.title || options?.title || "YooApp",
    },
    offers: {
      "@type": "Offer",
      url: `${base}/product/${product.id}`,
      priceCurrency: "RUB",
      price: Number.isFinite(price) ? price.toFixed(2) : "0.00",
      availability:
        product?.status === false
          ? "https://schema.org/OutOfStock"
          : "https://schema.org/InStock",
    },
  };
}

export function offerJsonLd({ sale }) {
  if (!sale?.id) return null;
  const base = getBaseUrl();
  return {
    "@context": "https://schema.org",
    "@type": "Offer",
    name: sale.title,
    description: sale.desc || sale.title,
    url: `${base}/promo/${sale.id}`,
    image: mediaUrl(sale.medias, "sale"),
    availability: "https://schema.org/InStock",
    priceCurrency: "RUB",
  };
}

export function articleJsonLd({ blog, options, affiliate }) {
  if (!blog?.id) return null;
  const base = getBaseUrl();
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: blog.title,
    description: String(blog.content || "").replace(/<[^>]+>/g, " ").slice(0, 300),
    image: mediaUrl(blog.media, "blog"),
    url: `${base}/blog/${blog.id}`,
    mainEntityOfPage: { "@type": "WebPage", "@id": `${base}/blog/${blog.id}` },
    author: {
      "@type": "Organization",
      name: affiliate?.title || options?.title || "YooApp",
    },
    publisher: {
      "@type": "Organization",
      name: options?.title || "YooApp",
      logo: mediaUrl(options?.logo, "all/web/logo"),
    },
  };
}

export function breadcrumbJsonLd(items = []) {
  const base = getBaseUrl();
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url?.startsWith("http") ? item.url : `${base}${item.url}`,
    })),
  };
}
