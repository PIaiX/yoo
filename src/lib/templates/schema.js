/**
 * Runtime-валидация контракта (Zod).
 *
 * Один и тот же валидатор используется:
 *   - сервером при резолве шаблона (битый манифест не должен ронять сайт);
 *   - CI-скриптом tools/check-templates.mjs (до сборки).
 *
 * Важное правило: при ошибке — не бросаем, а возвращаем issues и уходим
 * на default. Иначе опечатка в манифесте одного клиента положит билд/рантайм.
 */
import { z } from "zod";
import {
  CONTRACT_VERSION,
  TEMPLATE_ID_PATTERN,
} from "./contract.js";

const hexColor = z
  .string()
  .regex(/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i, "ожидается hex-цвет");

export const templateThemeSchema = z
  .object({
    themeType: z.enum(["light", "dark"]).optional(),
    colorMain: hexColor.optional(),
    colorBtn: hexColor.optional(),
    colorText: hexColor.optional(),
    colorTextTitle: hexColor.optional(),
    colorTextSubtitle: hexColor.optional(),
    tokens: z.record(z.string()).optional(),
  })
  .strict();

export const templateManifestSchema = z
  .object({
    id: z
      .string()
      .regex(TEMPLATE_ID_PATTERN, "id: латиница/цифры/дефис, начинается с буквы"),
    name: z.string().min(1).max(120),
    version: z
      .string()
      .regex(/^\d+\.\d+\.\d+$/, "version: ожидается semver, например 1.0.0"),
    contractVersion: z
      .number()
      .int()
      .min(1)
      .max(CONTRACT_VERSION, `контракт новее, чем поддерживает движок (${CONTRACT_VERSION})`),
    extends: z.union([z.literal("default"), z.null()]).optional(),
    status: z.enum(["active", "draft", "example", "deprecated"]).optional(),
    owner: z.string().max(200).optional(),
    description: z.string().max(600).optional(),
    theme: templateThemeSchema.optional(),
    /**
     * Стили шаблона отдаются отдельным CSS-файлом через /api/template-style/<id>,
     * а не импортом в JS: иначе Next собирает ВСЕ шаблоны в один layout.css
     * и посетитель грузит стили 50 клиентов.
     */
    styles: z
      .string()
      .regex(/^[a-z0-9/_-]+\.css$/, "styles: путь к .css внутри папки шаблона")
      .optional(),
    /**
     * Имена страниц, которые шаблон переопределяет (файлы screens/<name>.jsx).
     * Движок читает этот список в манифесте на сервере и решает, рендерить
     * свою страницу шаблона или default-экран. Компоненты по-прежнему
     * подключаются только клиентской lazy-картой (TemplateScreen).
     */
    screens: z
      .array(z.string().regex(/^[a-z][a-zA-Z0-9]{1,31}$/))
      .max(60)
      .optional(),
    previewHosts: z.array(z.string().min(1)).max(20).optional(),
  })
  .strict();

/**
 * @param {unknown} raw
 * @returns {{ok: boolean, manifest: import("./contract").TemplateManifest|null, issues: string[]}}
 */
export function validateManifest(raw) {
  const result = templateManifestSchema.safeParse(raw);

  if (!result.success) {
    return {
      ok: false,
      manifest: null,
      issues: result.error.issues.map(
        (issue) => `${issue.path.join(".") || "manifest"}: ${issue.message}`
      ),
    };
  }

  return { ok: true, manifest: result.data, issues: [] };
}

/**
 * Структурная проверка модуля. Компоненты в RSC-границе — не «обычные функции»,
 * поэтому проверяем только наличие и тип-объект, а не сигнатуру пропсов
 * (её гарантирует контракт + ревью; см. docs/templates/README.md).
 *
 * @param {any} module
 * @param {{expectedId?: string}} [options]
 * @returns {{ok: boolean, manifest: import("./contract").TemplateManifest|null, issues: string[]}}
 */
export function validateTemplateModule(module, { expectedId } = {}) {
  const issues = [];
  const manifestResult = validateManifest(module?.manifest);
  issues.push(...manifestResult.issues);

  if (manifestResult.ok && expectedId && manifestResult.manifest.id !== expectedId) {
    issues.push(
      `manifest.id "${manifestResult.manifest.id}" не совпадает с id реестра "${expectedId}"`
    );
  }

  if (module?.Layout != null && typeof module.Layout === "undefined") {
    issues.push("Layout экспортирован, но пуст");
  }

  if (module?.pages != null) {
    if (typeof module.pages !== "object") {
      issues.push("pages должен быть объектом { [route]: Component }");
    } else {
      for (const [name, component] of Object.entries(module.pages)) {
        if (!component) issues.push(`pages.${name}: пустой компонент`);
      }
    }
  }

  if (module?.widgets != null && typeof module.widgets !== "object") {
    issues.push("widgets должен быть объектом { [value]: Component }");
  }

  return {
    ok: issues.length === 0,
    manifest: manifestResult.manifest,
    issues,
  };
}
