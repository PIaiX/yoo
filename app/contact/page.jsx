import Contact from "@/screens/Contact";
import TemplateScreen from "@/components/app/TemplateScreen";
import PageHeading from "@/components/seo/PageHeading";
import { getSiteContext } from "@/lib/server/site";
import { pageMetadata, resolveHeading } from "@/lib/server/page-meta";
import { resolvePageSeo } from "@/lib/seo";
import { getImageURL } from "@/helpers/all";
import { getActiveTemplate, hasTemplateScreen } from "@/lib/server/template";

export async function generateMetadata() {
  const context = await getSiteContext();
  return pageMetadata("contact", {
    path: "/contact",
    image: context.affiliate?.media
      ? getImageURL({ path: context.affiliate.media, type: "affiliate", size: "full" })
      : null,
  });
}

export default async function ContactPage() {
  const [context, activeTemplate] = await Promise.all([
    getSiteContext(),
    getActiveTemplate(),
  ]);
  const heading = resolveHeading(
    context.options,
    "contact",
    resolvePageSeo("contact", context)
  );

  if (hasTemplateScreen(activeTemplate, "contact")) {
    return (
      <TemplateScreen
        templateId={activeTemplate.id}
        name="contact"
        heading={heading}
      />
    );
  }

  return (
    <>
      <PageHeading text={heading} />
      <Contact />
    </>
  );
}
