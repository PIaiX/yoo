import { BASE_URL } from "@/config/api";

/**
 * Серверный HTTP-клиент для публичного контента.
 *
 * Стратегия кэша:
 *  - options (конфиг тенанта) меняется в админке редко → revalidate 300 c + tag "options";
 *  - каталог/категории/акции зависят от цен и стоп-листов → revalidate 180 c + теги по сущностям;
 *  - сброс по требованию — POST /api/revalidate (revalidateTag).
 */
export const DEFAULT_REVALIDATE = Number(process.env.REVALIDATE_SECONDS || 180);
const REQUEST_TIMEOUT = Number(process.env.API_TIMEOUT_MS || 7000);

const SERVER_DEVICE = {
  brand: "Next",
  osName: "Server",
  osVersion: "0",
  language: "ru",
  lang: "ru",
  brandId: null,
};

export class ApiError extends Error {
  constructor(status, path, body) {
    super(`API ${status} ${path}`);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

const buildUrl = (path, params) => {
  const url = new URL(path.startsWith("http") ? path : BASE_URL + path);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value === undefined || value === null || value === "") return;
      url.searchParams.set(key, String(value));
    });
  }
  return url;
};

/**
 * @returns {Promise<{ok: boolean, status: number, data: any, error?: Error}>}
 * Не бросает исключение: страница должна отрендериться даже если конфиг
 * не пришёл (см. обработку в screens/Home.jsx).
 */
export async function apiGet(
  path,
  { params, revalidate = DEFAULT_REVALIDATE, tags = [], method = "GET", body } = {}
) {
  const url = buildUrl(path, params);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

  try {
    const response = await fetch(url, {
      method,
      headers: {
        accept: "application/json",
        versionapi: "v2",
        device: JSON.stringify(SERVER_DEVICE),
        ...(body ? { "content-type": "application/json" } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
      ...(revalidate > 0
        ? { next: { revalidate, tags } }
        : { cache: "no-store" }),
    });

    const text = await response.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch (parseError) {
      data = null;
    }

    if (!response.ok) {
      return {
        ok: false,
        status: response.status,
        data,
        error: new ApiError(response.status, path, data),
      };
    }

    return { ok: true, status: response.status, data };
  } catch (error) {
    console.warn(`[api] ${path}: ${error?.name || "Error"} ${error?.message || error}`);
    if (error?.cause) console.warn(`[api] ${path}: cause ${error.cause}`);

    return { ok: false, status: 0, data: null, error };
  } finally {
    clearTimeout(timer);
  }
}
