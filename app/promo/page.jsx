import Promo from "@/screens/Promo";
import TemplateScreen from "@/components/app/TemplateScreen";
import JsonLd from "@/components/seo/JsonLd";
import PageHeading from "@/components/seo/PageHeading";
import { breadcrumbJsonLd } from "@/lib/jsonld";
import { getSales } from "@/lib/server/content";
import { pageMetadata, resolveHeading } from "@/lib/server/page-meta";
import { getSiteContext } from "@/lib/server/site";
import { resolvePageSeo } from "@/lib/seo";
import { getActiveTemplate, hasTemplateScreen } from "@/lib/server/template";

export async function generateMetadata() {
  return pageMetadata("sales", { path: "/promo" });
}

export default async function PromoPage() {
  const [context, activeTemplate] = await Promise.all([
    getSiteContext(),
    getActiveTemplate(),
  ]);
  const sales = await getSales({
    affiliateId: context.affiliate?.id,
    multiBrand: context.options?.multiBrand,
  });
  const heading = resolveHeading(
    context.options,
    "sales",
    resolvePageSeo("sales", context)
  );

  const custom = hasTemplateScreen(activeTemplate, "promo");
  const initial = sales ? { sales } : null;

  return (
    <>
      <JsonLd
        data={await breadcrumbJsonLd([
          { name: "Главная", url: "/" },
          { name: "Акции", url: "/promo" },
        ])}
      />
      {!custom && <PageHeading text={heading} />}
      {custom ? (
        <TemplateScreen
          templateId={activeTemplate.id}
          name="promo"
          initial={initial}
          heading={heading}
        />
      ) : (
        <Promo initial={initial} />
      )}
    </>
  );
}
