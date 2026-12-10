import { Suspense } from "react";
import JsonLd from "@/components/seo/JsonLd";
import TemplatePage from "@/components/app/TemplatePage";
import HomeFrameSkeleton from "@/components/app/HomeFrameSkeleton";
import { breadcrumbJsonLd } from "@/lib/jsonld";
import { getHome } from "@/lib/server/content";
import { getHomeLayout } from "@/lib/server/homeLayout";
import { getSiteContext } from "@/lib/server/site";
import { getActiveTemplate } from "@/lib/server/template";
import { buildMetadata, resolvePageSeo } from "@/lib/seo";
import { resolveHeading } from "@/lib/server/page-meta";

export async function generateMetadata() {
  const context = await getSiteContext();
  const seo = resolvePageSeo("home", context);
  return buildMetadata({ seo, path: "/", options: context.options, image: null });
}

/**
 * Контент главной вынесен в отдельный async-компонент: пока он тянет
 * каталог с бэкенда, Suspense успевает отрисовать каркас виджетов.
 */
async function HomeContent({ context, activeTemplate, heading, layout }) {
  const catalog = await getHome({
    affiliateId: context.affiliate?.id,
    multiBrand: context.options?.multiBrand,
  });

  return (
    <TemplatePage
      templateId={activeTemplate.id}
      initial={catalog ? { catalog } : null}
      heading={heading}
      fallback={<HomeFrameSkeleton layout={layout} />}
    />
  );
}

export default async function HomePage() {
  const context = await getSiteContext();
  const activeTemplate = await getActiveTemplate();

  const seo = resolvePageSeo("home", context);
  const heading = resolveHeading(context.options, "home", seo);
  const breadcrumb = await breadcrumbJsonLd([
    { name: "Главная", url: "/" },
  ]);

  // Структура виджетов из прошлого успешного ответа. Если она уже есть,
  // сразу показываем рамки блоков, пока грузится контент.
  const layout = getHomeLayout({
    projectName: context.projectName,
    affiliateId: context.affiliate?.id,
  });

  return (
    <>
      <JsonLd data={breadcrumb} />
      <Suspense fallback={<HomeFrameSkeleton layout={layout} />}>
        <HomeContent
          context={context}
          activeTemplate={activeTemplate}
          heading={heading}
          layout={layout}
        />
      </Suspense>
    </>
  );
}
