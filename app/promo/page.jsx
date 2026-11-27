import Promo from "@/screens/Promo";
import JsonLd from "@/components/seo/JsonLd";
import PageHeading from "@/components/seo/PageHeading";
import { breadcrumbJsonLd } from "@/lib/jsonld";
import { getSales } from "@/lib/server/content";
import { pageMetadata, resolveHeading } from "@/lib/server/page-meta";
import { getSiteContext } from "@/lib/server/site";
import { resolvePageSeo } from "@/lib/seo";

export async function generateMetadata() {
  return pageMetadata("sales", { path: "/promo" });
}

export default async function PromoPage() {
  const context = await getSiteContext();
  const sales = await getSales({
    affiliateId: context.affiliate?.id,
    multiBrand: context.options?.multiBrand,
  });
  const heading = resolveHeading(
    context.options,
    "sales",
    resolvePageSeo("sales", context)
  );

  return (
    <>
      <JsonLd
        data={await breadcrumbJsonLd([
          { name: "Главная", url: "/" },
          { name: "Акции", url: "/promo" },
        ])}
      />
      <PageHeading text={heading} />
      <Promo initial={sales ? { sales } : null} />
    </>
  );
}