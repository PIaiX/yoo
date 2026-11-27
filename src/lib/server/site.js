import { cache } from "react";
import { cookies } from "next/headers";
import { apiRoutes } from "@/config/api";
import { optionsSchema, parseSafe } from "@/lib/schemas";
import { apiGet } from "./api";
import { getRequestProjectCandidates } from "./tenant";
import { settingsInitialState } from "@/store/reducers/settingsSlice";
import { affiliateInitialState } from "@/store/reducers/affiliateSlice";
import { statusInitialState } from "@/store/reducers/statusSlice";

export const CITY_COOKIE = "city";
export const AFFILIATE_COOKIE = "affiliate";

const sortMain = (items = []) =>
  [...items].sort((a, b) => {
    if (a.main === b.main) return 0;
    return a.main ? -1 : 1;
  });

/**
 * Конфиг тенанта: GET /catalog/options?projectName=<домен>.
 *
 * projectName определяется по домену запроса (в dev — из env). Если модуль
 * зарегистрирован на другом написании домена (www vs apex), пробуем кандидатов
 * по очереди: бэкенд отвечает 400 «Данный модуль не подключен».
 *
 * Кэш на 300 секунд + теги "options" и "options:<домен>": админка обновляет
 * конфиг редко, а вебхук /api/revalidate сбрасывает его мгновенно.
 */
export const getSiteConfig = cache(async () => {
  const candidates = await getRequestProjectCandidates();

  if (candidates.length === 0) {
    // Нет ни домена, ни env — рендерим дефолты. На этапе сборки запроса нет,
    // поэтому предупреждаем только в рантайме.
    if (process.env.NODE_ENV !== "production") {
      console.warn("[config] не удалось определить projectName (домен/env пусты)");
    }
    return null;
  }

  for (const projectName of candidates) {
    const response = await apiGet(apiRoutes.OPTIONS, {
      params: { projectName },
      revalidate: Number(process.env.OPTIONS_REVALIDATE_SECONDS || 300),
      tags: ["options", "site", `options:${projectName}`],
    });

    if (response.ok && response.data?.options) {
      const parsed = parseSafe(optionsSchema, response.data, `options:${projectName}`);
      return { ...parsed, projectName };
    }

    if (response.status !== 400 && response.status !== 404) {
      // Сетевая ошибка или 5xx: дальше пробовать бессмысленно, но и падать нельзя.
      break;
    }
  }

  return null;
});

/** Действующий projectName (для запросов контента и sitemap). */
export const getProjectName = async () => {
  const config = await getSiteConfig();
  if (config?.projectName) return config.projectName;
  const candidates = await getRequestProjectCandidates();
  return candidates[0] ?? null;
};

/** Как в App.jsx: cities[].relationCities → affiliates, главный филиал первым. */
export const normalizeCities = (cities = []) =>
  cities.map((city) => ({
    ...city,
    affiliates: sortMain(
      (city.relationCities ?? [])
        .map((relation) => relation.affiliate)
        .filter(Boolean)
    ),
  }));

export const normalizeStatuses = (statuses = []) => {
  const byOrder = (a, b) => a.order - b.order;
  return {
    mainYes: statuses.filter((item) => item.main).sort(byOrder),
    mainNo: statuses.filter((item) => !item.main).sort(byOrder),
  };
};

/**
 * Город/филиал берутся из cookie (их выставляет выбор города в шапке).
 * Без cookie — первый город из конфига: SSR всегда детерминирован,
 * поэтому страницы можно кэшировать per-city.
 */
export async function resolveCity(cities) {
  const cookieStore = await cookies();
  const cityCookie = cookieStore.get(CITY_COOKIE)?.value;
  const affiliateCookie = cookieStore.get(AFFILIATE_COOKIE)?.value;

  const matched =
    (cityCookie && cities.find((city) => String(city.id) === String(cityCookie))) ||
    null;
  const city = matched ?? cities[0] ?? null;
  const affiliates = city?.affiliates ?? [];
  const affiliate =
    (affiliateCookie &&
      affiliates.find((item) => String(item.id) === String(affiliateCookie))) ||
    affiliates.find((item) => item.main) ||
    affiliates[0] ||
    null;

  return { city, affiliates, affiliate };
}

/**
 * Полный контекст тенанта для SSR: конфиг + город + филиал.
 * Никогда не бросает: при недоступном API возвращает дефолты,
 * чтобы страница отрендерилась с корректным HTTP-статусом.
 */
export async function getSiteContext() {
  const config = await getSiteConfig();
  const options = config?.options ?? settingsInitialState.options;
  const cities = normalizeCities(config?.cities ?? []);
  const { city, affiliates, affiliate } = await resolveCity(cities);

  return {
    projectName: config?.projectName ?? null,
    options,
    token: config?.token ?? false,
    cities,
    // Поле polygon дублирует массив data (десятки килобайт) и нигде не
    // используется — вырезаем, чтобы не раздувать HTML и RSC-payload.
    zones: (config?.zones ?? []).map(({ polygon, ...zone }) => zone),
    statuses: normalizeStatuses(config?.statuses ?? []),
    city,
    affiliates,
    affiliate,
    // Конфиг реально пришёл с бэкенда (а не дефолт из initialState).
    configured: Boolean(config?.options),
  };
}

/** preloadedState для Redux: сервер отдаёт готовое состояние в Providers. */
export function buildInitialState(context) {
  const { options, token, cities, zones, statuses, city, affiliates, affiliate } =
    context;

  return {
    settings: {
      ...settingsInitialState,
      options,
      token,
      themeType: options?.themeType || "light",
      ...(city?.title ? { city: city.title } : {}),
    },
    affiliate: {
      ...affiliateInitialState,
      cities,
      zones,
      city: city ?? false,
      items: affiliates,
      active: affiliate ?? false,
    },
    status: { ...statusInitialState, items: statuses },
  };
}
