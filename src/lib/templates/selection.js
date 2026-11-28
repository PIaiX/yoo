/**
 * Чистая функция выбора шаблона (без next/headers, без React).
 * Покрывается проверками в tools/check-templates.mjs и легко тестируется.
 *
 * Приоритет источников:
 *   1. Явный override (cookie `__template` в dev / TEMPLATE_OVERRIDE) — превью.
 *   2. `options.template` из конфига тенанта — единственный способ активации
 *      в продакшене (без деплоя кода).
 *   3. default.
 *
 * Неизвестный/пустой id никогда не ломает рендер: возвращается default,
 * а вызывающая сторона пишет структурированный лог (observability).
 */
import {
  DEFAULT_TEMPLATE_ID,
  normalizeTemplateId,
  TEMPLATE_ID_PATTERN,
} from "./contract.js";

/**
 * @param {Object} input
 * @param {unknown} input.backendValue Значение options.template.
 * @param {unknown} input.overrideValue Значение cookie/env.
 * @param {Iterable<string>} input.knownIds id, зарегистрированные в реестре.
 * @param {string} [input.defaultId]
 * @returns {{
 *   id: string,
 *   requestedId: string|null,
 *   source: "backend"|"override"|"default",
 *   fallback: boolean,
 *   reason: "ok"|"not-configured"|"unknown-id"|"invalid-id"|"empty-override",
 *   invalidOverride: boolean
 * }}
 */
export function resolveTemplateSelection({
  backendValue,
  overrideValue,
  knownIds,
  defaultId = DEFAULT_TEMPLATE_ID,
}) {
  const known = new Set(knownIds);
  const hasOverrideValue =
    overrideValue !== undefined && overrideValue !== null && overrideValue !== "";

  const backendId = normalizeTemplateId(backendValue);
  const overrideId = normalizeTemplateId(overrideValue);
  // Override считается «непринятым», если он задан, но не разрешён:
  // пустой/битый формат ИЛИ шаблона нет в реестре.
  const invalidOverride = hasOverrideValue && (!overrideId || !known.has(overrideId));

  // Явный override имеет смысл только если он существует в реестре.
  if (overrideId && known.has(overrideId)) {
    return {
      id: overrideId,
      requestedId: overrideId,
      source: "override",
      fallback: false,
      reason: "ok",
      invalidOverride: false,
    };
  }

  // Пустой шаблон в конфиге — штатная ситуация для старых тенантов.
  if (!backendId) {
    return {
      id: defaultId,
      requestedId: null,
      source: "default",
      fallback: true,
      reason: "not-configured",
      invalidOverride,
    };
  }

  // Неизвестный id (опечатка в админке, удалённый шаблон) → default + лог.
  if (!known.has(backendId)) {
    return {
      id: defaultId,
      requestedId: backendId,
      source: "backend",
      fallback: true,
      reason: "unknown-id",
      invalidOverride,
    };
  }

  return {
    id: backendId,
    requestedId: backendId,
    source: "backend",
    fallback: false,
    reason: "ok",
    invalidOverride,
  };
}

/**
 * Проверка значения override до постановки cookie (middleware).
 * @param {unknown} value
 * @returns {boolean}
 */
export function isValidTemplateOverride(value) {
  return typeof value === "string" && TEMPLATE_ID_PATTERN.test(value);
}
