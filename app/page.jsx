import JsonLd from "@/components/seo/JsonLd";
import TemplatePage from "@/components/app/TemplatePage";
import { breadcrumbJsonLd } from "@/lib/jsonld";
import { getHome } from "@/lib/server/content";
import { getSiteContext } from "@/lib/server/site";
import { getActiveTemplate } from "@/lib/server/template";
import { buildMetadata, resolvePageSeo } from "@/lib/seo";
import { resolveHeading } from "@/lib/server/page-meta";

export async function generateMetadata() {
  const context = await getSiteContext();
  const seo = resolvePageSeo("home", context);
  return buildMetadata({ seo, path: "/", options: context.options, image: null });
}

export default async function HomePage() {
  const context = await getSiteContext();
  const [catalog] = await Promise.all([
    getHome({
      affiliateId: context.affiliate?.id,
      multiBrand: context.options?.multiBrand,
    }),
  ]);

  // Единственное место, где главная узнаёт про шаблон. Клиентская карта
  // TemplatePage сама лениво загрузит чанк только этого шаблона.
  const activeTemplate = await getActiveTemplate();

  const seo = resolvePageSeo("home", context);
  const heading = resolveHeading(context.options, "home", seo);

  return (
    <>
      <JsonLd data={await breadcrumbJsonLd([{ name: "Главная", url: "/" }])} />
      <TemplatePage
        templateId={activeTemplate.id}
        initial={catalog ? { catalog } : null}
        heading={heading}
      />
    </>
  );
}
