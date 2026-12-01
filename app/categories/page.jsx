import Categories from "@/screens/Categories";
import TemplateScreen from "@/components/app/TemplateScreen";
import JsonLd from "@/components/seo/JsonLd";
import { breadcrumbJsonLd } from "@/lib/jsonld";
import { getCategoriesList } from "@/lib/server/content";
import { pageMetadata } from "@/lib/server/page-meta";
import { getActiveTemplate, hasTemplateScreen } from "@/lib/server/template";

export async function generateMetadata() {
  return pageMetadata("categories", { path: "/categories" });
}

export default async function CategoriesPage() {
  const [categories, activeTemplate] = await Promise.all([
    getCategoriesList(),
    getActiveTemplate(),
  ]);
  const initial = categories ? { categories } : null;

  return (
    <>
      <JsonLd
        data={await breadcrumbJsonLd([
          { name: "Главная", url: "/" },
          { name: "Каталог", url: "/categories" },
        ])}
      />
      {hasTemplateScreen(activeTemplate, "categories") ? (
        <TemplateScreen
          templateId={activeTemplate.id}
          name="categories"
          initial={initial}
        />
      ) : (
        <Categories initial={initial} />
      )}
    </>
  );
}
