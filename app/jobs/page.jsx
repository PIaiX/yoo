import { notFound } from "next/navigation";
import TemplateScreen from "@/components/app/TemplateScreen";
import { pageMetadata } from "@/lib/server/page-meta";
import { getActiveTemplate, hasTemplateScreen } from "@/lib/server/template";

export async function generateMetadata() {
  return pageMetadata("default", { path: "/jobs", title: "Вакансии" });
}

/** Вакансии — новая страница шаблона. */
export default async function JobsPage() {
  const activeTemplate = await getActiveTemplate();
  if (!hasTemplateScreen(activeTemplate, "jobs")) notFound();

  return <TemplateScreen templateId={activeTemplate.id} name="jobs" />;
}
