import Info from "@/screens/Info";
import TemplateScreen from "@/components/app/TemplateScreen";
import PageHeading from "@/components/seo/PageHeading";
import { pageMetadata, resolveHeading } from "@/lib/server/page-meta";
import { getSiteContext } from "@/lib/server/site";
import { resolvePageSeo } from "@/lib/seo";
import { getActiveTemplate, hasTemplateScreen } from "@/lib/server/template";

export async function generateMetadata() {
  return pageMetadata("info", { path: "/info" });
}

export default async function InfoPage() {
  const [context, activeTemplate] = await Promise.all([
    getSiteContext(),
    getActiveTemplate(),
  ]);
  const heading = resolveHeading(
    context.options,
    "info",
    resolvePageSeo("info", context)
  );

  if (hasTemplateScreen(activeTemplate, "about")) {
    return (
      <TemplateScreen
        templateId={activeTemplate.id}
        name="about"
        heading={heading}
      />
    );
  }

  return (
    <>
      <PageHeading text={heading} />
      <Info />
    </>
  );
}
