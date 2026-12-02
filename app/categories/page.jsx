import Categories from "@/screens/Categories";
import TemplateScreen from "@/components/app/TemplateScreen";
import JsonLd from "@/components/seo/JsonLd";
import { breadcrumbJsonLd } from "@/lib/jsonld";
import { getCategoriesList, getMenuCategories } from "@/lib/server/content";
import { pageMetadata } from "@/lib/server/page-meta";
import { getActiveTemplate, hasTemplateScreen } from "@/lib/server/template";
import { getSiteContext } from "@/lib/server/site";

export async function generateMetadata() {
  return pageMetadata("categories", { path: "/categories" });
}

export default async function CategoriesPage() {
  const [categories, activeTemplate] = await Promise.all([
    getCategoriesList(),
    getActiveTemplate(),
  ]);

  const custom = hasTemplateScreen(activeTemplate, "categories");

  // Шаблоны с собственным меню получают категории вместе с блюдами
  // (страница-меню с навигацией по разделам). Остальным — как раньше.
  let menu = null;
  if (custom) {
    const context = await getSiteContext();
    menu = await getMenuCategories({
      affiliateId: context.affiliate?.id,
      multiBrand: context.options?.multiBrand,
    });
  }

  const initial = categories || menu ? { categories: categories ?? [], menu } : null;

  return (
    <>
      <JsonLd
        data={await breadcrumbJsonLd([
          { name: "Главная", url: "/" },
          { name: "Каталог", url: "/categories" },
        ])}
      />
      {custom ? (
        <TemplateScreen
          templateId={activeTemplate.id}
          name="categories"
          initial={initial}
        />
      ) : (
        <Categories initial={categories ? { categories } : null} />
      )}
    </>
  );
}
