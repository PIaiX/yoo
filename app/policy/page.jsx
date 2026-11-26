import Policy from "@/screens/Policy";
import PageHeading from "@/components/seo/PageHeading";
import { getDocumentByLink } from "@/lib/server/content";
import { pageMetadata, resolveHeading } from "@/lib/server/page-meta";
import { getSiteContext } from "@/lib/server/site";
import { resolvePageSeo } from "@/lib/seo";

export async function generateMetadata() {
  return pageMetadata("document", {
    path: "/policy",
    title: "Политика конфиденциальности",
    entity: { title: "Политика конфиденциальности" },
  });
}

export default async function PolicyPage() {
  const [context, document] = await Promise.all([
    getSiteContext(),
    getDocumentByLink("policy"),
  ]);
  const heading =
    resolveHeading(
      context.options,
      "document",
      resolvePageSeo("document", {
        ...context,
        entity: { title: "Политика конфиденциальности" },
      })
    ) ?? "Политика конфиденциальности";

  return (
    <>
      <PageHeading text={heading} />
      <Policy initial={document ? { document } : null} />
    </>
  );
}