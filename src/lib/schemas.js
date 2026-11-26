import { z } from "zod";

/**
 * Схемы собраны по фактическим ответам бэкенда, которые использует SPA
 * (см. src/services/* и src/screens/*). Все объекты — `passthrough`:
 * бэкенд отдаёт больше полей, чем использует фронтенд, и мы не хотим
 * терять данные при нормализации. Задача схем — отсечь мусор и дать
 * предсказуемый fallback, если конфиг не пришёл.
 */

const looseObject = z.object({}).passthrough();
const optionalString = z.string().nullish();
const idLike = z.union([z.string(), z.number()]);

export const optionsSchema = z
  .object({
    options: looseObject.nullish(),
    token: z.string().nullish(),
    cities: z.array(looseObject).nullish(),
    zones: z.array(looseObject).nullish(),
    statuses: z.array(looseObject).nullish(),
  })
  .passthrough();

/** Блок главной страницы: ключ рендера — `value`. */
export const widgetSchema = z
  .object({
    value: z.string(),
    title: optionalString,
    desc: optionalString,
    media: z.any().nullish(),
    medias: z.any().nullish(),
    items: z.array(looseObject).nullish(),
    btnText: optionalString,
    btnLink: optionalString,
    size: optionalString,
    type: optionalString,
    autoScroll: z.boolean().nullish(),
    autoScrollSpeed: z.union([z.string(), z.number()]).nullish(),
  })
  .passthrough();

export const homeSchema = z
  .object({
    widgets: z.array(widgetSchema).nullish(),
    categories: z.array(looseObject).nullish(),
  })
  .passthrough();

export const categoriesListSchema = z.array(looseObject);

export const categorySchema = z
  .object({
    id: idLike,
    title: optionalString,
    description: optionalString,
    media: z.any().nullish(),
    products: z.any().nullish(),
  })
  .passthrough();

export const productSchema = z
  .object({
    id: idLike,
    title: optionalString,
    description: optionalString,
    price: z.union([z.string(), z.number()]).nullish(),
    medias: z.any().nullish(),
  })
  .passthrough();

export const productsSchema = z
  .object({
    items: z.array(looseObject).nullish(),
    pagination: looseObject.nullish(),
  })
  .passthrough();

export const salesSchema = z
  .object({ items: z.array(looseObject).nullish() })
  .passthrough();

export const saleSchema = z
  .object({
    id: idLike,
    title: optionalString,
    desc: optionalString,
    medias: z.any().nullish(),
  })
  .passthrough();

export const blogsSchema = z
  .object({ items: z.array(looseObject).nullish() })
  .passthrough();

export const blogSchema = z
  .object({
    id: idLike,
    title: optionalString,
    content: optionalString,
    media: z.any().nullish(),
  })
  .passthrough();

export const documentsSchema = z
  .object({
    documents: z
      .object({
        items: z.array(looseObject).nullish(),
        pagination: looseObject.nullish(),
      })
      .passthrough()
      .nullish(),
  })
  .passthrough();

export const documentSchema = z
  .object({
    content: optionalString,
    title: optionalString,
    data: z
      .object({ content: optionalString, title: optionalString })
      .passthrough()
      .nullish(),
  })
  .passthrough();

/** Текст документа: /document/one отдаёт контент как {content} либо {data:{content}}. */
export const getDocumentContent = (payload) =>
  payload?.data?.content ?? payload?.content ?? null;

/**
 * Мягкая валидация: при несовпадении схемы возвращаем исходные данные,
 * чтобы не потерять контент из-за необязательного поля.
 */
export const parseSafe = (schema, data, label = "payload") => {
  if (data === null || data === undefined) return null;
  const result = schema.safeParse(data);
  if (result.success) return result.data;

  if (process.env.NODE_ENV !== "production") {
    console.warn(
      `[config] ${label}: ответ бэкенда не совпал со схемой, использую как есть`,
      result.error?.issues?.slice(0, 5)
    );
  }
  return data;
};
