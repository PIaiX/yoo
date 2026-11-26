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
    revalidate: DEFAULT_REVALIDATE,
  });

  if (response.status === 404) return null;
  if (!response.ok || !response.data) return null;

  const data = parseSafe(homeSchema, response.data, "home");
  return {
    widgets: (data?.widgets ?? []).filter((widget) => widget?.status !== false),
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
} = {}) {
  const scope = await projectScoped(["categories", `category:${categoryId}`]);

  const response = await apiGet(apiRoutes.CATEGORY_ONE, {
    params: {
      ...scope.params,
      id: categoryId,
      affiliateId: affiliateId ?? false,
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
