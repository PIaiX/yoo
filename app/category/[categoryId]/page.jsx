import { notFound } from "next/navigation";
import Category from "@/screens/Category";
import TemplateScreen from "@/components/app/TemplateScreen";
import PageHeading from "@/components/seo/PageHeading";
import JsonLd from "@/components/seo/JsonLd";
import { getImageURL } from "@/helpers/all";
import { breadcrumbJsonLd } from "@/lib/jsonld";
import { getCategoryById, NOT_FOUND } from "@/lib/server/content";
import { pageMetadata, resolveHeading } from "@/lib/server/page-meta";
import { resolvePageSeo } from "@/lib/seo";
import { getSiteContext } from "@/lib/server/site";
import { getActiveTemplate, hasTemplateScreen } from "@/lib/server/template";

export async function generateMetadata({ params }) {
  const { categoryId } = await params;
  const context = await getSiteContext();
  const category = await getCategoryById({
    categoryId,
    affiliateId: context.affiliate?.id,
    multiBrand: context.options?.multiBrand,
  });

  if (category === NOT_FOUND) {
    return { title: "Категория не найдена", robots: { index: false } };
  }

  const item = category ?? null;
  return pageMetadata("category", {
    path: `/category/${categoryId}`,
    entity: item
      ? {
          title: item.title,
          description: item.description,
          image: item.media
            ? getImageURL({ path: item.media, size: "full", type: "category" })
            : null,
        }
      : null,
  });
}

export default async function CategoryPage({ params }) {
  const { categoryId } = await params;
  const [context, activeTemplate] = await Promise.all([
    getSiteContext(),
    getActiveTemplate(),
  ]);
  const category = await getCategoryById({
    categoryId,
    affiliateId: context.affiliate?.id,
    multiBrand: context.options?.multiBrand,
  });

  // 404 от бэкенда → HTTP 404. Сетевая ошибка → Empty с кодом 200 (как в SPA).
  if (category === NOT_FOUND) notFound();

  const seo = resolvePageSeo("category", {
    ...context,
    entity: category
      ? { title: category.title, description: category.description }
      : null,
  });
  const heading = resolveHeading(context.options, "category", seo);

  const jsonLd = await breadcrumbJsonLd([
    { name: "Главная", url: "/" },
    { name: "Каталог", url: "/categories" },
    { name: category?.title ?? "Категория", url: `/category/${categoryId}` },
  ]);

  const initial = category ? { category } : null;
  const custom = hasTemplateScreen(activeTemplate, "category");

  return (
    <>
      {!custom && <PageHeading text={heading} />}
      <JsonLd data={jsonLd} />
      {custom ? (
        <TemplateScreen
          templateId={activeTemplate.id}
          name="category"
          initial={initial}
          categoryId={categoryId}
          heading={heading}
        />
      ) : (
        <Category initial={initial} />
      )}
    </>
  );
}
