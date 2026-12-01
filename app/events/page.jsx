import TemplateScreen from "@/components/app/TemplateScreen";
import TemplatePage from "@/components/app/TemplatePage";
import { getBlogs } from "@/lib/server/content";
import { pageMetadata } from "@/lib/server/page-meta";
import { getActiveTemplate, hasTemplateScreen } from "@/lib/server/template";

export async function generateMetadata() {
  return pageMetadata("blogs", { path: "/events", title: "События" });
}

/**
 * «События» — тот же контент, что и блоги конструктора, но отдельный адрес
 * навигации шаблона. Если шаблон не объявил экран, отдаём блоги как есть.
 */
export default async function EventsPage() {
  const [blogs, activeTemplate] = await Promise.all([
    getBlogs({ size: 24 }),
    getActiveTemplate(),
  ]);
  const initial = blogs ? { blogs } : null;

  if (hasTemplateScreen(activeTemplate, "blogs")) {
    return (
      <TemplateScreen
        templateId={activeTemplate.id}
        name="blogs"
        initial={initial}
      />
    );
  }

  return <TemplatePage templateId={activeTemplate.id} initial={initial} />;
}
