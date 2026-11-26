import Contact from "@/screens/Contact";
import PageHeading from "@/components/seo/PageHeading";
import { getSiteContext } from "@/lib/server/site";
import { pageMetadata, resolveHeading } from "@/lib/server/page-meta";
import { resolvePageSeo } from "@/lib/seo";
import { getImageURL } from "@/helpers/all";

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
  const context = await getSiteContext();
  const heading = resolveHeading(
    context.options,
    "contact",
    resolvePageSeo("contact", context)
  );

  return (
    <>
      <PageHeading text={heading} />
      <Contact />
    </>
  );
}