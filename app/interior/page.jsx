import { notFound } from "next/navigation";
import TemplateScreen from "@/components/app/TemplateScreen";
import { pageMetadata } from "@/lib/server/page-meta";
import { getSiteContext } from "@/lib/server/site";
import { getActiveTemplate, hasTemplateScreen } from "@/lib/server/template";

export async function generateMetadata() {
  return pageMetadata("default", { path: "/interior", title: "Интерьер" });
}

/** Уникальная страница «Интерьер» — только для шаблонов, которые её объявили. */
export default async function InteriorPage() {
  const activeTemplate = await getActiveTemplate();
  if (!hasTemplateScreen(activeTemplate, "interior")) notFound();

  return <TemplateScreen templateId={activeTemplate.id} name="interior" />;
}
