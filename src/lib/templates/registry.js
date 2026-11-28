/**
 * Реестр шаблонов — единственное место, где движок знает о существовании
 * клиентских шаблонов.
 *
 * Здесь только манифесты (чистые данные). Модули шаблонов (React-компоненты)
 * сервер НЕ импортирует: иначе Next регистрирует клиентские компоненты всех
 * шаблонов в клиентском манифесте и тенант грузит чужой JS. Компоненты
 * подключаются ленивыми картами на клиенте:
 *   src/components/app/TemplateShell.jsx  — Layout
 *   src/components/app/TemplatePage.jsx   — pages.home
 *
 * check:templates проверяет, что id в реестре и в картах совпадают.
 */
import { DEFAULT_TEMPLATE_ID } from "./contract.js";

/**
 * @type {Record<string, { manifest: () => Promise<any> }>}
 */
export const TEMPLATES = {
  [DEFAULT_TEMPLATE_ID]: {
    manifest: () => import("@/templates/default/manifest.mjs"),
  },
  itle: {
    manifest: () => import("@/templates/itle/manifest.mjs"),
  },
  "demo-theme": {
    manifest: () => import("@/templates/demo-theme/manifest.mjs"),
  },
  "demo-override": {
    manifest: () => import("@/templates/demo-override/manifest.mjs"),
  },
};

export const TEMPLATE_IDS = Object.keys(TEMPLATES);
