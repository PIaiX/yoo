import Delivery from "@/screens/Delivery";
import PageHeading from "@/components/seo/PageHeading";
import { getDocumentByLink } from "@/lib/server/content";
import { pageMetadata, resolveHeading } from "@/lib/server/page-meta";
import { getSiteContext } from "@/lib/server/site";
import { resolvePageSeo } from "@/lib/seo";

export async function generateMetadata() {
  return pageMetadata("document", {
    path: "/delivery",
    title: "Доставка и оплата",
    entity: { title: "Доставка и оплата" },
  });
}

export default async function DeliveryPage() {
  const [context, document] = await Promise.all([
    getSiteContext(),
    getDocumentByLink("delivery"),
  ]);
  const heading =
    resolveHeading(
      context.options,
      "document",
      resolvePageSeo("document", { ...context, entity: { title: "Доставка и оплата" } })
    ) ?? "Доставка и оплата";

  return (
    <>
      <PageHeading text={heading} />
      <Delivery initial={document ? { document } : null} />
    </>
  );
}