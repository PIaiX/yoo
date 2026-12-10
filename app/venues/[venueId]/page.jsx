import { notFound } from "next/navigation";
import TemplateScreen from "@/components/app/TemplateScreen";
import { pageMetadata } from "@/lib/server/page-meta";
import { getSiteContext } from "@/lib/server/site";
import { getActiveTemplate, hasTemplateScreen } from "@/lib/server/template";

export async function generateMetadata({ params }) {
  const { venueId } = await params;
  return pageMetadata("default", {
    path: `/venues/${venueId}`,
    title: "Наше стейк-кафе",
  });
}

/** Страница заведения (филиал из конфига тенанта). */
export default async function VenuePage({ params }) {
  const { venueId } = await params;
  const [activeTemplate, context] = await Promise.all([
    getActiveTemplate(),
    getSiteContext(),
  ]);

  if (!hasTemplateScreen(activeTemplate, "venue")) notFound();

  const venue =
    (context.affiliates ?? []).find(
      (item) =>
        String(item?.id) === String(venueId) ||
        (item?.alias && String(item.alias) === String(venueId))
    ) ?? null;

  if (!venue) notFound();

  return (
    <TemplateScreen
      templateId={activeTemplate.id}
      name="venue"
      venue={venue}
    />
  );
}
