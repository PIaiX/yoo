import Home from "@/screens/Home";
import JsonLd from "@/components/seo/JsonLd";
import { breadcrumbJsonLd } from "@/lib/jsonld";
import { getHome } from "@/lib/server/content";
import { getSiteContext } from "@/lib/server/site";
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

  const seo = resolvePageSeo("home", context);
  const heading = resolveHeading(context.options, "home", seo);

  return (
    <>
      <JsonLd data={await breadcrumbJsonLd([{ name: "Главная", url: "/" }])} />
      <Home initial={catalog ? { catalog } : null} heading={heading} />
    </>
  );
}