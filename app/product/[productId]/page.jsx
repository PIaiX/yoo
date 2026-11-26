import { notFound } from "next/navigation";
import Home from "@/screens/Home";
import JsonLd from "@/components/seo/JsonLd";
import { getImageURL } from "@/helpers/all";
import { productJsonLd } from "@/lib/jsonld";
import { getHome, getProductById, NOT_FOUND } from "@/lib/server/content";
import { pageMetadata } from "@/lib/server/page-meta";
import { getSiteContext } from "@/lib/server/site";

/**
 * /product/:id в SPA открывал модалку поверх главной (Catalog читает
 * params.productId). Сохраняем UX 1:1, но добавляем товару собственные
 * метаданные и schema.org Product — их в SPA не было вовсе.
 */
export async function generateMetadata({ params }) {
  const context = await getSiteContext();
  const product = await getProductById({
    productId: params.productId,
    affiliateId: context.affiliate?.id,
    multiBrand: context.options?.multiBrand,
  });

  if (product === NOT_FOUND) {
    return { title: "Товар не найден", robots: { index: false } };
  }

  return pageMetadata("product", {
    path: `/product/${params.productId}`,
    entity: product
      ? {
          title: product.title,
          description: product.description,
          image: product.medias
            ? getImageURL({ path: product.medias, size: "full", type: "product" })
            : null,
        }
      : null,
  });
}

export default async function ProductPage({ params }) {
  const context = await getSiteContext();

  const [product, catalog] = await Promise.all([
    getProductById({
      productId: params.productId,
      affiliateId: context.affiliate?.id,
      multiBrand: context.options?.multiBrand,
    }),
    getHome({
      affiliateId: context.affiliate?.id,
      multiBrand: context.options?.multiBrand,
    }),
  ]);

  if (product === NOT_FOUND) notFound();

  return (
    <>
      <JsonLd
        data={productJsonLd({
          product,
          options: context.options,
          affiliate: context.affiliate,
        })}
      />
      <Home initial={catalog ? { catalog } : null} />
    </>
  );
}
