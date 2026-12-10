import { apiRoutes } from "@/config/api";
import {
  blogSchema,
  blogsSchema,
  categoriesListSchema,
  categorySchema,
  documentSchema,
  documentsSchema,
  getDocumentContent,
  homeSchema,
  parseSafe,
  productSchema,
  productsSchema,
  saleSchema,
  salesSchema,
} from "@/lib/schemas";
import { apiGet, DEFAULT_REVALIDATE } from "./api";
import { getProjectName } from "./site";
import { saveHomeLayout } from "./homeLayout";

/**
 * Маркер «бэкенд ответил 404»: страница превращает его в HTTP 404 через notFound(),
 * сетевую ошибку (status 0) — в мягкий Empty с кодом 200, как в SPA.
 */
export const NOT_FOUND = Symbol.for("yoo:not-found");

/**
 * Загрузчики публичного контента для Server Components.
 * Каждый возвращает данные, null или NOT_FOUND — решение о 404/пустом
 * состоянии принимает страница (файлы в каталоге app).
 *
 * Все запросы идут с projectName: у каждого сайта-конструктора свой каталог.
 */

const projectScoped = async (tags = []) => {
  const projectName = await getProjectName();
  return {
    projectName,
    params: projectName ? { projectName } : {},
    tags: projectName ? [...tags, `project:${projectName}`] : tags,
  };
};

export async function getHome({ affiliateId, multiBrand } = {}) {
  const scope = await projectScoped([
    "catalog",
    `catalog:${affiliateId ?? "all"}`,
  ]);

  const response = await apiGet(apiRoutes.HOME, {
    params: {
      ...scope.params,
      affiliateId: affiliateId ?? false,
      multiBrand: multiBrand ?? false,
      type: "site",
    },
    tags: scope.tags,
    // Каркас главной должен обновляться вслед за админкой, но не чаще,
    // чем нужно для быстрой первой отрисовки.
    revalidate: Number(process.env.HOME_REVALIDATE_SECONDS || 60),
  });

  if (response.status === 404) return null;
  if (!response.ok || !response.data) return null;

  const data = parseSafe(homeSchema, response.data, "home");
  const widgets = (data?.widgets ?? []).filter(
    (widget) => widget?.status !== false
  );

  // Запоминаем структуру виджетов — при следующем запросе сразу рисуем
  // рамки блоков, пока грузятся товары и цены.
  saveHomeLayout({
    projectName: scope.projectName,
    affiliateId,
    widgets,
  });

  return {
    widgets,
    categories: data?.categories ?? [],
  };
}

export async function getCategoriesList() {
  const scope = await projectScoped(["categories"]);

  const response = await apiGet(apiRoutes.CATEGORIES_LIST, {
    params: { ...scope.params, size: 50, parent: false },
    tags: scope.tags,
    revalidate: DEFAULT_REVALIDATE,
  });

  if (!response.ok) return null;
  const data = parseSafe(categoriesListSchema, response.data, "categoryList");
  return Array.isArray(data) ? data.filter((item) => item?.status !== 0) : null;
}

export async function getCategoryById({
  categoryId,
  affiliateId,
  multiBrand,
  allowGlobalFallback = true,
} = {}) {
  const scope = await projectScoped(["categories", `category:${categoryId}`]);

  const load = async (affiliate) => {
    const response = await apiGet(apiRoutes.CATEGORY_ONE, {
      params: {
        ...scope.params,
        id: categoryId,
        affiliateId: affiliate ?? false,
        multiBrand: multiBrand ?? false,
        required: true,
        viewCategories: false,
        type: "site",
      },
      tags: scope.tags,
      revalidate: DEFAULT_REVALIDATE,
    });

    if (response.status === 404 || response.status === 400) return NOT_FOUND;
    if (!response.ok || !response.data) return null;

    const data = parseSafe(categorySchema, response.data, "category");
    return data?.id ? data : NOT_FOUND;
  };

  const data = await load(affiliateId);

  // У части тенантов ассортимент не привязан к филиалу: фильтр по affiliateId
  // возвращает пустой список блюд. Тогда повторяем запрос без филиала — иначе
  // страница категории и меню остаются без товаров.
  if (
    allowGlobalFallback &&
    affiliateId &&
    data &&
    data !== NOT_FOUND &&
    !categoryProducts(data).length
  ) {
    const global = await load(false);
    if (global && global !== NOT_FOUND && categoryProducts(global).length) {
      return global;
    }
  }

  return data;
}

/** Товары категории: API отдаёт либо { items: [...] }, либо массив. */
function categoryProducts(category) {
  const products = category?.products;
  if (Array.isArray(products)) return products;
  if (Array.isArray(products?.items)) return products.items;
  return [];
}

/**
 * Категории для страницы-меню: список категорий + товары каждой.
 * Пустые категории не отдаём — в меню попадают только разделы с блюдами.
 */
export async function getMenuCategories({ affiliateId, multiBrand } = {}) {
  const list = await getCategoriesList();
  if (!Array.isArray(list) || list.length === 0) return [];

  const loaded = await Promise.all(
    list.map(async (item) => {
      try {
        const category = await getCategoryById({
          categoryId: item.id,
          affiliateId,
          multiBrand,
        });
        if (!category || category === NOT_FOUND) return null;
        return categoryProducts(category).length > 0 ? category : null;
      } catch {
        return null;
      }
    })
  );

  return loaded.filter(Boolean);
}

export async function getProductById({ productId, affiliateId, multiBrand } = {}) {
  const scope = await projectScoped(["products", `product:${productId}`]);

  const response = await apiGet(apiRoutes.PRODUCT, {
    params: {
      ...scope.params,
      id: productId,
      affiliateId: affiliateId ?? false,
      required: true,
      multiBrand: multiBrand ?? false,
      type: "site",
    },
    tags: scope.tags,
    revalidate: DEFAULT_REVALIDATE,
  });

  if (response.status === 404 || response.status === 400) return NOT_FOUND;
  if (!response.ok || !response.data) return null;

  const data = parseSafe(productSchema, response.data, "product");
  return data?.id ? data : NOT_FOUND;
}

export async function getProductsPage(params = {}) {
  const scope = await projectScoped(["products"]);

  const response = await apiGet(apiRoutes.PRODUCTS, {
    params: { ...scope.params, ...params },
    tags: scope.tags,
    revalidate: DEFAULT_REVALIDATE,
  });

  if (!response.ok || !response.data) return null;
  return parseSafe(productsSchema, response.data, "products");
}

export async function getSales({ affiliateId, multiBrand } = {}) {
  const scope = await projectScoped(["sales"]);

  const response = await apiGet(apiRoutes.SALES_GET, {
    params: {
      ...scope.params,
      affiliateId: affiliateId ?? false,
      multiBrand: multiBrand ?? false,
      type: "site",
    },
    tags: scope.tags,
    revalidate: DEFAULT_REVALIDATE,
  });

  if (!response.ok || !response.data) return null;
  const data = parseSafe(salesSchema, response.data, "sales");
  return data?.items ?? [];
}

export async function getSaleById(saleId) {
  const scope = await projectScoped(["sales", `sale:${saleId}`]);

  const response = await apiGet(apiRoutes.SALE_GET, {
    params: { ...scope.params, id: saleId },
    tags: scope.tags,
    revalidate: DEFAULT_REVALIDATE,
  });

  if (response.status === 404 || response.status === 400) return NOT_FOUND;
  if (!response.ok || !response.data) return null;

  const data = parseSafe(saleSchema, response.data, "sale");
  return data?.id ? data : NOT_FOUND;
}

export async function getBlogs({ size = 5 } = {}) {
  const scope = await projectScoped(["blogs"]);

  const response = await apiGet(apiRoutes.BLOGS, {
    params: { ...scope.params, size },
    tags: scope.tags,
    revalidate: DEFAULT_REVALIDATE,
  });

  if (!response.ok || !response.data) return null;
  const data = parseSafe(blogsSchema, response.data, "blogs");
  return data?.items ?? null;
}

export async function getBlogById(blogId) {
  const scope = await projectScoped(["blogs", `blog:${blogId}`]);

  const response = await apiGet(apiRoutes.BLOG, {
    params: { ...scope.params, id: blogId },
    tags: scope.tags,
    revalidate: DEFAULT_REVALIDATE,
  });

  if (response.status === 404 || response.status === 400) return NOT_FOUND;
  if (!response.ok || !response.data) return null;

  const data = parseSafe(blogSchema, response.data, "blog");
  return data?.id ? data : NOT_FOUND;
}

export async function getDocuments() {
  const scope = await projectScoped(["documents"]);

  const response = await apiGet(apiRoutes.DOCUMENTS, {
    params: scope.params,
    tags: scope.tags,
    revalidate: Number(process.env.DOCS_REVALIDATE_SECONDS || 600),
  });

  if (!response.ok || !response.data) return null;
  const data = parseSafe(documentsSchema, response.data, "documents");
  return {
    items: data?.documents?.items ?? [],
    pagination: data?.documents?.pagination ?? {},
  };
}

export async function getDocumentByLink(link) {
  const scope = await projectScoped(["documents", `document:${link}`]);

  const response = await apiGet(apiRoutes.DOCUMENT, {
    params: { ...scope.params, link },
    tags: scope.tags,
    revalidate: Number(process.env.DOCS_REVALIDATE_SECONDS || 600),
  });

  if (response.status === 404 || response.status === 400) return NOT_FOUND;
  if (!response.ok || !response.data) return null;

  const data = parseSafe(documentSchema, response.data, "document");
  return getDocumentContent(data) ? data : NOT_FOUND;
}
