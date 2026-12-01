import Delivery from "@/screens/Delivery";
import TemplateScreen from "@/components/app/TemplateScreen";
import PageHeading from "@/components/seo/PageHeading";
import { getDocumentByLink } from "@/lib/server/content";
import { pageMetadata, resolveHeading } from "@/lib/server/page-meta";
import { getSiteContext } from "@/lib/server/site";
import { resolvePageSeo } from "@/lib/seo";
import { getActiveTemplate, hasTemplateScreen } from "@/lib/server/template";

export async function generateMetadata() {
  return pageMetadata("document", {
    path: "/delivery",
    title: "Доставка и оплата",
    entity: { title: "Доставка и оплата" },
  });
}

export default async function DeliveryPage() {
  const [context, document, activeTemplate] = await Promise.all([
    getSiteContext(),
    getDocumentByLink("delivery"),
    getActiveTemplate(),
  ]);
  const heading =
    resolveHeading(
      context.options,
      "document",
      resolvePageSeo("document", { ...context, entity: { title: "Доставка и оплата" } })
    ) ?? "Доставка и оплата";

  const initial =
    document && typeof document === "object" ? { document } : null;

  if (hasTemplateScreen(activeTemplate, "delivery")) {
    return (
      <TemplateScreen
        templateId={activeTemplate.id}
        name="delivery"
        initial={initial}
        heading={heading}
      />
    );
  }

  return (
    <>
      <PageHeading text={heading} />
      <Delivery initial={initial} />
    </>
  );
}
