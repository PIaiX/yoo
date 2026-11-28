import { notFound } from "next/navigation";
import JsonLd from "@/components/seo/JsonLd";
import TemplatePage from "@/components/app/TemplatePage";
import { getImageURL } from "@/helpers/all";
import { productJsonLd } from "@/lib/jsonld";
import { getHome, getProductById, NOT_FOUND } from "@/lib/server/content";
import { pageMetadata } from "@/lib/server/page-meta";
import { getSiteContext } from "@/lib/server/site";
import { getActiveTemplate } from "@/lib/server/template";

/**
 * /product/:id в SPA открывал модалку поверх главной (Catalog читает
 * params.productId). Сохраняем UX 1:1, но добавляем товару собственные
 * метаданные и schema.org Product.
 *
 * Главную рендерит активный шаблон: его Home сам открывает модалку товара
 * (default — через Catalog, кастомные — через ProductRouteModal).
 */
export async function generateMetadata({ params }) {
  const { productId } = await params;
  const context = await getSiteContext();
  const product = await getProductById({
    productId,
    affiliateId: context.affiliate?.id,
    multiBrand: context.options?.multiBrand,
  });

  if (product === NOT_FOUND) {
    return { title: "Товар не найден", robots: { index: false } };
  }

  return pageMetadata("product", {
    path: `/product/${productId}`,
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
  const { productId } = await params;
  const context = await getSiteContext();

  const [product, catalog] = await Promise.all([
    getProductById({
      productId,
      affiliateId: context.affiliate?.id,
      multiBrand: context.options?.multiBrand,
    }),
    getHome({
      affiliateId: context.affiliate?.id,
      multiBrand: context.options?.multiBrand,
    }),
  ]);

  if (product === NOT_FOUND) notFound();

  const jsonLd = await productJsonLd({
    product,
    options: context.options,
    affiliate: context.affiliate,
  });

  const activeTemplate = await getActiveTemplate();

  return (
    <>
      <JsonLd data={jsonLd} />
      <TemplatePage
        templateId={activeTemplate.id}
        initial={catalog ? { catalog } : null}
      />
    </>
  );
}
