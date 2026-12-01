import { notFound } from "next/navigation";
import TemplateScreen from "@/components/app/TemplateScreen";
import { pageMetadata } from "@/lib/server/page-meta";
import { getActiveTemplate, hasTemplateScreen } from "@/lib/server/template";

export async function generateMetadata() {
  return pageMetadata("default", { path: "/bonuses", title: "Бонусная программа" });
}

/** Бонусная программа — новая страница шаблона. */
export default async function BonusesPage() {
  const activeTemplate = await getActiveTemplate();
  if (!hasTemplateScreen(activeTemplate, "bonuses")) notFound();

  return <TemplateScreen templateId={activeTemplate.id} name="bonuses" />;
}
