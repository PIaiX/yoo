import { notFound } from "next/navigation";
import TemplateScreen from "@/components/app/TemplateScreen";
import { pageMetadata } from "@/lib/server/page-meta";
import { getActiveTemplate, hasTemplateScreen } from "@/lib/server/template";

export async function generateMetadata() {
  return pageMetadata("default", { path: "/reviews", title: "Отзывы гостей" });
}

/** Отзывы гостей — новая страница шаблона. */
export default async function ReviewsPage() {
  const activeTemplate = await getActiveTemplate();
  if (!hasTemplateScreen(activeTemplate, "reviews")) notFound();

  return <TemplateScreen templateId={activeTemplate.id} name="reviews" />;
}
