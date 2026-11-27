import { buildMetadata, resolvePageSeo } from "@/lib/seo";
import { getSiteContext } from "./site";

/**
 * Общий билдер metadata: конфиг тенанта + SEO-поля страницы из options.seo.*.
 * Используется всеми серверными страницами.
 */
export async function pageMetadata(
  page,
  { path = "/", entity = null, image = null, noindex = false, type, title, description } = {}
) {
  const context = await getSiteContext();
  const seo = resolvePageSeo(page, { ...context, entity });
  return await buildMetadata({
    seo: {
      ...seo,
      ...(title ? { title } : {}),
      ...(description ? { description } : {}),
    },
    path,
    options: context.options,
    image: image ?? seo.image ?? null,
    noindex: noindex ?? seo.noindex ?? false,
    type: type ?? (page === "blog" ? "article" : "website"),
    lang: "ru",
  });
}

/**
 * Текст h1 для страниц, где в дизайне заголовка нет:
 * сначала options.seo.<page>.h1 из конфига, затем вычисленный title.
 */
export const resolveHeading = (options, page, seo) => {
  const fromConfig = options?.seo?.[page]?.h1;
  if (typeof fromConfig === "string" && fromConfig.trim()) return fromConfig.trim();
  return seo?.title ?? null;
};