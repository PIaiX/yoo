import Info from "@/screens/Info";
import PageHeading from "@/components/seo/PageHeading";
import { pageMetadata, resolveHeading } from "@/lib/server/page-meta";
import { getSiteContext } from "@/lib/server/site";
import { resolvePageSeo } from "@/lib/seo";

export async function generateMetadata() {
  return pageMetadata("info", { path: "/info" });
}

export default async function InfoPage() {
  const context = await getSiteContext();
  const heading = resolveHeading(
    context.options,
    "info",
    resolvePageSeo("info", context)
  );

  return (
    <>
      <PageHeading text={heading} />
      <Info />
    </>
  );
}