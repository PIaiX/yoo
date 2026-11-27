import Documents from "@/screens/Documents";
import JsonLd from "@/components/seo/JsonLd";
import PageHeading from "@/components/seo/PageHeading";
import { breadcrumbJsonLd } from "@/lib/jsonld";
import { getDocuments } from "@/lib/server/content";
import { pageMetadata, resolveHeading } from "@/lib/server/page-meta";
import { getSiteContext } from "@/lib/server/site";
import { resolvePageSeo } from "@/lib/seo";

export async function generateMetadata() {
  return pageMetadata("document", {
    path: "/documents",
    title: "Правовая информация",
    entity: { title: "Правовая информация" },
  });
}

export default async function DocumentsPage() {
  const [context, documents] = await Promise.all([
    getSiteContext(),
    getDocuments(),
  ]);
  const heading = resolveHeading(
    context.options,
    "document",
    resolvePageSeo("document", { ...context, entity: { title: "Правовая информация" } })
  );

  return (
    <>
      <JsonLd
        data={await breadcrumbJsonLd([
          { name: "Главная", url: "/" },
          { name: "Правовая информация", url: "/documents" },
        ])}
      />
      <PageHeading text={heading} />
      <Documents
        initial={
          documents
            ? {
                documents: {
                  items: documents.items ?? [],
                  pagination: documents.pagination ?? {},
                },
              }
            : null
        }
      />
    </>
  );
}