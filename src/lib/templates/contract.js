/**
 * Контракт шаблона (версия 1).
 *
 * Шаблон — это код конкретного клиента, а не рантайм-опция UI. Реестр шаблонов
 * лениво грузит ровно один модуль по `templateId`, который пришёл с бэкенда
 * (`options.template`). Всё, что ниже — единственный публичный интерфейс,
 * на который может рассчитывать движок, и единственное, что обязан отдать
 * шаблон.
 *
 * Типы продублированы JSDoc-ом (проект на JSX, TypeScript сюда не добавлялся —
 * см. README). TypeScript-версия контракта для нового TS-проекта/миграции
 * лежит в docs/templates/README.md, раздел «Контракт».
 *
 * @typedef {"default"} TemplateParent
 *
 * @typedef {Object} TemplateTheme
 * @property {"light"|"dark"} [themeType] Базовая тема Bootstrap-переменных.
 * @property {string} [colorMain] Акцент (CSS var --main-color).
 * @property {string} [colorBtn] Главная кнопка (--main-color-btn).
 * @property {string} [colorText]
 * @property {string} [colorTextTitle]
 * @property {string} [colorTextSubtitle]
 * @property {Record<string, string>} [tokens] Произвольные CSS-переменные.
 *
 * @typedef {Object} TemplateManifest
 * @property {string} id Уникальный id; совпадает с папкой src/templates/<id>.
 * @property {string} name Человеческое имя (для логов и админки).
 * @property {string} version Semver шаблона.
 * @property {1} contractVersion Версия контракта, под которую написан шаблон.
 * @property {TemplateParent|null} [extends] "default" — частичный override.
 * @property {"active"|"draft"|"example"|"deprecated"} [status]
 * @property {string} [owner] Команда/дизайнер, ответственный за шаблон.
 * @property {string} [description]
 * @property {string[]} [screens] Имена переопределённых страниц (screens/<name>.jsx).
 * @property {TemplateTheme} [theme] Значения темы по умолчанию (бэкенд важнее).
 * @property {string[]} [previewHosts] Домены для превью/ревью (не активация).
 *
 * @typedef {Object} WidgetProps
 * @property {string} value Имя виджета (ключ из конфига главной).
 * @property {string} [title]
 * @property {string} [desc]
 * @property {any} [media]
 * @property {any} [medias]
 * @property {any[]} [items]
 * @property {string} [btnText]
 * @property {string} [btnLink]
 *
 * @typedef {Object} TemplateModule
 * @property {TemplateManifest} manifest
 * @property {import("react").ComponentType<any>} [Layout] Каркас (header/footer/shell).
 * @property {Record<string, import("react").ComponentType<any>>} [pages]
 *   Полные страницы; сейчас движок читает `pages.home`.
 * @property {Record<string, import("react").ComponentType<any>>} [screens]
 *   Переопределения экранов маршрутов (screens/<name>.jsx).
 * @property {Record<string, import("react").ComponentType<WidgetProps>>} [widgets]
 *   Виджеты шаблона (композиция выполняется в его Home).
 */

export const CONTRACT_VERSION = 1;

/** Шаблон, который обязан существовать всегда: обратная совместимость. */
export const DEFAULT_TEMPLATE_ID = "default";

/** Допустимый id: латиница, цифры, дефис. Используется и для cookie/env. */
export const TEMPLATE_ID_PATTERN = /^[a-z][a-z0-9-]{1,39}$/;

/**
 * Известные движку имена виджетов (реестр `src/components/Widgets.jsx`).
 * Шаблон может добавить своё имя — тогда оно должно прийти с бэкенда.
 */
export const KNOWN_WIDGETS = Object.freeze([
  "services",
  "hello",
  "text",
  "stories",
  "menu",
  "projects",
  "about",
  "popular",
  "blogs",
  "banners",
  "sales",
  "categories",
  "menuCalendar",
]);

/**
 * Бэкенд может отдать шаблон строкой или объектом.
 * Поддерживаем оба варианта, чтобы не навязывать формат бэкенду.
 *
 * @param {unknown} value
 * @returns {string|null}
 */
export function normalizeTemplateId(value) {
  const raw =
    typeof value === "string"
      ? value
      : value && typeof value === "object" && "id" in value
        ? value.id
        : null;

  if (typeof raw !== "string") return null;
  const id = raw.trim().toLowerCase();
  return TEMPLATE_ID_PATTERN.test(id) ? id : null;
}

/**
 * Поле шаблона в конфиге тенанта.
 * Основное — `options.template`; `templateId` оставлен для совместимости
 * с возможными названиями в админке.
 *
 * @param {Record<string, any>|null|undefined} options
 * @returns {string|null}
 */
export function readTemplateFromOptions(options) {
  if (!options) return null;
  return (
    normalizeTemplateId(options.template) ??
    normalizeTemplateId(options.templateId) ??
    normalizeTemplateId(options.design?.template) ??
    null
  );
}
