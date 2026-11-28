import { convertColor } from "@/helpers/all";

/**
 * Тема и палитра из конфига — вычисляются на сервере и накладываются на <html>
 * до первой отрисовки. Иначе клиент получает светлую тему из CSS, а затем
 * JS перекрашивает её в тёмную (вспышка + рассинхрон гидрации).
 *
 * Два уровня кастомизации:
 *   1. Тема (config-driven) — `options.*` с бэкенда, меняется без деплоя.
 *   2. Шаблон (code-driven) — `manifest.theme` задаёт значения по умолчанию
 *      для своего дизайна и собственные CSS-переменные (`tokens`).
 *
 * Приоритет: значения бэкенда ВСЕГДА важнее дефолтов шаблона. Иначе клиент
 * не сможет поменять цвет кнопки через админку, не трогая код.
 */

const FONT_CLASSES = [
  ["theme-font", "themeFont"],
  ["theme-font-size", "themeFontSize"],
  ["theme-font-align", "themeFontAlign"],
  ["theme-font-title", "themeFontTitle"],
  ["theme-font-size-title", "themeFontTitleSize"],
  ["theme-font-align-title", "themeFontTitleAlign"],
];

/**
 * @param {Record<string, any>|null|undefined} options Конфиг тенанта.
 * @param {import("@/lib/templates/contract").TemplateManifest|null} [manifest]
 */
export function resolveTheme(options, manifest = null) {
  const defaults = manifest?.theme ?? {};
  const pick = (key) => options?.[key] ?? defaults?.[key];

  const themeType = pick("themeType") === "dark" ? "dark" : "light";
  const style = {};

  // Сначала произвольные токены шаблона, затем стандартные поля:
  // если бэкенд задал --main-color, он перетирает дефолт шаблона.
  if (defaults.tokens && typeof defaults.tokens === "object") {
    for (const [name, value] of Object.entries(defaults.tokens)) {
      if (typeof value === "string" && name.startsWith("--") && value) {
        style[name] = value;
      }
    }
  }

  const colorMain = pick("colorMain");
  if (colorMain) {
    style["--main-color"] = colorMain;
    style["--main-color-outline"] = convertColor(colorMain, 0.1);
  }
  if (pick("colorBtn")) style["--main-color-btn"] = pick("colorBtn");
  if (pick("colorText")) style["--main-color-text"] = pick("colorText");
  if (pick("colorTextTitle")) {
    style["--main-color-text-title"] = pick("colorTextTitle");
  }
  if (pick("colorTextSubtitle")) {
    style["--main-color-text-subtitle"] = pick("colorTextSubtitle");
  }

  const className = FONT_CLASSES.filter(([, key]) => Boolean(options?.[key]))
    .map(([name, key]) => `${name}-${options[key]}`)
    .join(" ");

  return { theme: themeType, style, className };
}
