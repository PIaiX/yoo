/**
 * Кэш «каркаса» главной: порядок, типы и размеры виджетов из админки.
 *
 * Нужен, чтобы при следующем заходе сразу отрисовать рамки блоков, пока
 * грузятся товары/цены, и не было скачков layout. Сам контент кэшируется
 * отдельно (Next fetch cache + теги revalidate).
 */
const globalKey = "__homeLayoutCache";
const store = (globalThis[globalKey] ||= new Map());

const cacheKey = (projectName, affiliateId) =>
  `${projectName || "default"}:${affiliateId ?? "all"}`;

export function saveHomeLayout({ projectName, affiliateId, widgets }) {
  if (!Array.isArray(widgets)) return;

  const layout = widgets
    .filter((widget) => widget?.status !== false && widget?.value)
    .map((widget) => ({
      id: widget.id ?? null,
      value: widget.value,
      size: widget.size ?? null,
      title: widget.title ?? null,
      order: widget.order ?? null,
    }));

  store.set(cacheKey(projectName, affiliateId), {
    layout,
    updatedAt: Date.now(),
  });
}

export function getHomeLayout({ projectName, affiliateId }) {
  return store.get(cacheKey(projectName, affiliateId))?.layout ?? null;
}
