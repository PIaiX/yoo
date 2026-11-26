/**
 * Определение проекта (тенанта) по домену.
 *
 * Бэкенд требует `projectName` во всех запросах конфига. Правило:
 *  - production: берём домен, на котором открыт сайт (без порта и www);
 *  - локальная разработка: домен из NEXT_PUBLIC_PROJECT_NAME.
 *
 * Модуль изоморфный: используется и на сервере (headers), и в браузере
 * (window.location.hostname).
 */

const PRIVATE_HOST =
  /^(localhost|127(\.\d{1,3}){3}|0\.0\.0\.0|10(\.\d{1,3}){3}|192\.168(\.\d{1,3}){2}|172\.(1[6-9]|2\d|3[01])(\.\d{1,3}){2}|\[::1\])$/i;

/** Локальные адреса и «голые» IP — среда разработки. */
export const isLocalHost = (host) => {
  if (!host) return true;
  const normalized = String(host).split(":")[0].toLowerCase();
  if (PRIVATE_HOST.test(normalized)) return true;
  if (normalized.endsWith(".local") || normalized.endsWith(".localhost")) return true;
  // любой IP без точки-домена считаем локальным
  return /^\d{1,3}(\.\d{1,3}){3}$/.test(normalized);
};

export const normalizeHost = (host) =>
  String(host || "")
    .split(",")[0]
    .trim()
    .replace(/:\d+$/, "")
    .toLowerCase();

export const stripWww = (host) =>
  host.startsWith("www.") ? host.slice(4) : host;

/** Дефолтный домен из env — для dev и как fallback. */
export const getEnvProjectName = () => {
  const value =
    process.env.PROJECT_NAME ||
    process.env.NEXT_PUBLIC_PROJECT_NAME ||
    process.env.NEXT_PUBLIC_DOMAIN ||
    "";
  return normalizeHost(value);
};

/**
 * Кандидаты в порядке приоритета.
 * Production: только реальный домен (с www и без) — подставлять чужой конфиг
 * при неизвестном домене нельзя, это разные тенанты.
 * Разработка (localhost/IP): домен из env.
 */
export const getProjectCandidates = (host) => {
  const normalized = normalizeHost(host);
  const envName = getEnvProjectName();
  const local = isLocalHost(normalized);
  const list = [];

  if (!local && normalized) {
    list.push(normalized);
    if (normalized.startsWith("www.")) list.push(stripWww(normalized));
  }

  if (local && envName) {
    list.push(envName);
    if (envName.startsWith("www.")) list.push(stripWww(envName));
  }

  return [...new Set(list.filter(Boolean))];
};

/** projectName для браузера (клиентские запросы конфига). */
export const resolveClientProjectName = () => {
  if (typeof window !== "undefined") {
    // dev-превью другого тенанта: cookie, которую ставит middleware
    const override = document.cookie
      .split(";")
      .map((part) => part.trim())
      .find((part) => part.startsWith("__tenant="));
    if (override) {
      const value = decodeURIComponent(override.split("=")[1] || "");
      if (value) return value;
    }

    const candidates = getProjectCandidates(window.location.hostname);
    if (candidates.length > 0) return candidates[0];
  }
  return getEnvProjectName() || null;
};
