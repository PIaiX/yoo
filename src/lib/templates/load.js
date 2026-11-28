/**
 * Загрузка ТОЛЬКО манифеста шаблона (без компонентов).
 *
 * Это принципиально для код-сплиттинга: если серверный layout импортирует
 * index.js шаблона (с React-компонентами), Next включает клиентские
 * компоненты ВСЕХ веток реестра в layout-чанк, и тенант грузит чужой дизайн.
 * Манифест — чистые данные (.mjs), клиентских ссылок не создаёт.
 *
 * Компоненты грузятся на клиенте ленивыми картами
 * (src/components/app/TemplateShell.jsx, TemplatePage.jsx) — по активному id.
 */
import { cache } from "react";
import { DEFAULT_TEMPLATE_ID, TEMPLATE_ID_PATTERN } from "./contract.js";
import { TEMPLATES } from "./registry.js";
import { validateManifest } from "./schema.js";
import { reportTemplateLoadError } from "./telemetry.js";

/**
 * @typedef {Object} LoadedManifest
 * @property {boolean} ok
 * @property {string} id
 * @property {import("./contract").TemplateManifest|null} manifest
 * @property {string[]} issues
 * @property {Error|null} error
 */

/**
 * @param {string} id
 * @returns {Promise<LoadedManifest>}
 */
export const loadTemplateManifest = cache(async (id) => {
  const safeId = TEMPLATE_ID_PATTERN.test(String(id ?? ""))
    ? String(id)
    : DEFAULT_TEMPLATE_ID;
  const entry = TEMPLATES[safeId];

  if (!entry) {
    return {
      ok: false,
      id: safeId,
      manifest: null,
      issues: [`шаблон "${safeId}" не зарегистрирован в registry.js`],
      error: new Error(`unknown template: ${safeId}`),
    };
  }

  let raw = null;
  try {
    raw = (await entry.manifest()).default;
  } catch (error) {
    reportTemplateLoadError({
      id: safeId,
      phase: "manifest",
      message: String(error?.message || error),
    });
    return {
      ok: false,
      id: safeId,
      manifest: null,
      issues: [`не удалось прочитать manifest.mjs: ${error?.message || error}`],
      error: error instanceof Error ? error : new Error(String(error)),
    };
  }

  const validation = validateManifest(raw);

  if (!validation.ok) {
    reportTemplateLoadError({
      id: safeId,
      phase: "validate",
      issues: validation.issues,
    });
    return {
      ok: false,
      id: safeId,
      manifest: null,
      issues: validation.issues,
      error: new Error(`invalid manifest: ${validation.issues.join("; ")}`),
    };
  }

  if (validation.manifest.id !== safeId) {
    const issues = [
      `manifest.id "${validation.manifest.id}" не совпадает с id реестра "${safeId}"`,
    ];
    reportTemplateLoadError({ id: safeId, phase: "validate", issues });
    return {
      ok: false,
      id: safeId,
      manifest: null,
      issues,
      error: new Error(issues[0]),
    };
  }

  return {
    ok: true,
    id: safeId,
    manifest: validation.manifest,
    issues: [],
    error: null,
  };
});
