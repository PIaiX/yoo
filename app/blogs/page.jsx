import Blogs from "@/screens/Blogs";
import TemplateScreen from "@/components/app/TemplateScreen";
import JsonLd from "@/components/seo/JsonLd";
import { breadcrumbJsonLd } from "@/lib/jsonld";
import { getBlogs } from "@/lib/server/content";
import { pageMetadata } from "@/lib/server/page-meta";
import { getActiveTemplate, hasTemplateScreen } from "@/lib/server/template";

export async function generateMetadata() {
  return pageMetadata("blogs", { path: "/blogs" });
}

export default async function BlogsPage() {
  const [blogs, activeTemplate] = await Promise.all([
    getBlogs({ size: 5 }),
    getActiveTemplate(),
  ]);

  const initial = blogs ? { blogs } : null;

  return (
    <>
      <JsonLd
        data={await breadcrumbJsonLd([
          { name: "Главная", url: "/" },
          { name: "Новости", url: "/blogs" },
        ])}
      />
      {hasTemplateScreen(activeTemplate, "blogs") ? (
        <TemplateScreen
          templateId={activeTemplate.id}
          name="blogs"
          initial={initial}
        />
      ) : (
        <Blogs initial={initial} />
      )}
    </>
  );
}
