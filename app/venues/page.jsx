import { notFound } from "next/navigation";
import TemplateScreen from "@/components/app/TemplateScreen";
import { pageMetadata } from "@/lib/server/page-meta";
import { getActiveTemplate, hasTemplateScreen } from "@/lib/server/template";

export async function generateMetadata() {
  return pageMetadata("default", { path: "/venues", title: "Адреса стейк-кафе" });
}

/** Адреса заведений сети. Доступна, если шаблон объявил экран. */
export default async function VenuesPage() {
  const activeTemplate = await getActiveTemplate();
  if (!hasTemplateScreen(activeTemplate, "venues")) notFound();

  return <TemplateScreen templateId={activeTemplate.id} name="venues" />;
}
