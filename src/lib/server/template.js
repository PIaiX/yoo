/**
 * Активный шаблон тенанта — серверный резолв.
 *
 * Порядок:
 *   1. cookie `__template` (dev / localhost / ALLOW_TEMPLATE_OVERRIDE) — превью;
 *   2. TEMPLATE_OVERRIDE из env — аварийный глобальный переключатель;
 *   3. `options.template` из бэкенд-конфига — штатная активация без деплоя;
 *   4. default.
 *
 * Вся логика выбора — в чистой selection.js. Здесь только I/O и фолбэки.
 * Сервер импортирует ТОЛЬКО манифест (данные), компоненты грузятся на клиенте.
 */
import { cache } from "react";
import { cookies } from "next/headers";
import { isLocalHost } from "@/lib/project";
import {
  DEFAULT_TEMPLATE_ID,
  readTemplateFromOptions,
} from "@/lib/templates/contract.js";
import { TEMPLATE_IDS } from "@/lib/templates/registry.js";
import { loadTemplateManifest } from "@/lib/templates/load.js";
import { resolveTemplateSelection } from "@/lib/templates/selection.js";
import {
  reportTemplateFallback,
  templateLog,
} from "@/lib/templates/telemetry.js";
import { getSiteContext } from "./site";
import { getRequestHost } from "./tenant";

export const TEMPLATE_COOKIE = "__template";

/**
 * Явный override для превью. В продакшене на реальном домене выключен,
 * как и `?__tenant`; включается ALLOW_TEMPLATE_OVERRIDE=true.
 */
async function getTemplateOverride(host) {
  let cookieValue = null;
  try {
    const cookieStore = await cookies();
    cookieValue = cookieStore.get(TEMPLATE_COOKIE)?.value ?? null;
  } catch (error) {
    cookieValue = null;
  }

  const allowed =
    process.env.NODE_ENV !== "production" ||
    process.env.ALLOW_TEMPLATE_OVERRIDE === "true" ||
    isLocalHost(host);

  if (allowed && cookieValue) {
    return { value: cookieValue, source: "cookie" };
  }

  const envValue = process.env.TEMPLATE_OVERRIDE;
  if (envValue) {
    return { value: envValue, source: "env" };
  }

  return { value: null, source: null };
}

/**
 * @returns {Promise<{
 *   id: string,
 *   requestedId: string|null,
 *   source: "backend"|"override"|"default",
 *   fallback: boolean,
 *   reason: string,
 *   manifest: import("@/lib/templates/contract").TemplateManifest,
 *   projectName: string|null,
 *   issues: string[],
 *   overrideSource: string|null
 * }>}
 */
export const getActiveTemplate = cache(async () => {
  const context = await getSiteContext();
  const host = await getRequestHost();
  const override = await getTemplateOverride(host);

  const selection = resolveTemplateSelection({
    backendValue: readTemplateFromOptions(context.options),
    overrideValue: override.value,
    knownIds: TEMPLATE_IDS,
  });

  let loaded = await loadTemplateManifest(selection.id);

  // Манифест не загрузился/не прошёл валидацию — пробуем default.
  if (!loaded.ok && selection.id !== DEFAULT_TEMPLATE_ID) {
    reportTemplateFallback({
      requested: selection.requestedId,
      active: DEFAULT_TEMPLATE_ID,
      reason: "manifest-failed",
      source: selection.source,
      projectName: context.projectName,
      issues: loaded.issues,
    });
    loaded = await loadTemplateManifest(DEFAULT_TEMPLATE_ID);
  }

  if (!loaded.ok) {
    // Даже default сломан. Сайт не роняем: layout отрендерит клиентский
    // fallback (TemplateShell берёт default-компонент), страница — пустое
    // состояние; тема останется базовой.
    reportTemplateFallback({
      requested: selection.requestedId,
      active: null,
      reason: "default-broken",
      projectName: context.projectName,
      issues: loaded.issues,
    });
    return {
      id: DEFAULT_TEMPLATE_ID,
      requestedId: selection.requestedId,
      source: selection.source,
      fallback: true,
      reason: "default-broken",
      manifest: null,
      projectName: context.projectName,
      issues: loaded.issues,
      overrideSource: override.source,
    };
  }

  if (selection.fallback && selection.reason !== "not-configured") {
    reportTemplateFallback({
      requested: selection.requestedId,
      active: loaded.id,
      reason: selection.reason,
      source: selection.source,
      overrideSource: override.source,
      projectName: context.projectName,
    });
  }

  if (selection.invalidOverride) {
    templateLog("warn", "template.invalid-override", {
      host,
      projectName: context.projectName,
      fallback: loaded.id,
    });
  }

  return {
    id: loaded.id,
    requestedId: selection.requestedId,
    source: selection.source,
    fallback: selection.fallback || loaded.id !== selection.id,
    reason: selection.reason,
    manifest: loaded.manifest,
    projectName: context.projectName,
    issues: loaded.issues,
    overrideSource: override.source,
  };
});

/**
 * URL CSS-файла шаблона. Стили НЕ импортируются в JS: Next складывает все
 * глобальные CSS-импорты в общий layout.css, и тенант получал бы стили всех
 * клиентов. Отдельный URL + version в query дают кэш на год и загрузку
 * только своего файла.
 *
 * @param {Awaited<ReturnType<typeof getActiveTemplate>>} active
 * @returns {string|null}
 */
export function getTemplateStyleHref(active) {
  const styles = active?.manifest?.styles;
  if (!styles || !active?.id) return null;
  return `/api/template-style/${active.id}?v=${encodeURIComponent(
    active.manifest.version || "0"
  )}`;
}

/**
 * Есть ли у активного шаблона своя страница для маршрута.
 * Список объявлен в манифесте (screens), компоненты грузит только
 * клиентская карта TemplateScreen — сервер их не импортирует.
 *
 * @param {Awaited<ReturnType<typeof getActiveTemplate>>} active
 * @param {string} name
 * @returns {boolean}
 */
export function hasTemplateScreen(active, name) {
  const screens = active?.manifest?.screens;
  return Array.isArray(screens) && screens.includes(name);
}

/** Диагностика для /api/template-health и логов деплоя. */
export async function getTemplateHealth() {
  const active = await getActiveTemplate();
  return {
    active: active.id,
    requested: active.requestedId,
    source: active.source,
    fallback: active.fallback,
    reason: active.reason,
    projectName: active.projectName,
    manifest: active.manifest
      ? {
          id: active.manifest.id,
          name: active.manifest.name,
          version: active.manifest.version,
          contractVersion: active.manifest.contractVersion,
          status: active.manifest.status ?? "active",
        }
      : null,
    registered: TEMPLATE_IDS,
  };
}
