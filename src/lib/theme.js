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

/** #rgb/#rrggbb -> "r, g, b" для Bootstrap-переменных. */
const hexToRgb = (value) => {
  const hex = String(value || "").trim().replace(/^#/, "");
  if (!/^([0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex)) return null;
  const full =
    hex.length === 3
      ? hex.split("").map((char) => char + char).join("")
      : hex;
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ].join(", ");
};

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

    // Bootstrap-компоненты (ссылки, form-control, nav и т.п.) тоже должны
    // подхватывать цвет бренда, а не оставаться стандартно-синими.
    style["--bs-primary"] = colorMain;
    style["--bs-link-color"] = colorMain;
    style["--bs-link-hover-color"] = colorMain;
    const rgb = hexToRgb(colorMain);
    if (rgb) {
      style["--bs-primary-rgb"] = rgb;
      style["--bs-link-color-rgb"] = rgb;
      style["--bs-link-hover-color-rgb"] = rgb;
    }
  }
  // Если отдельный цвет кнопок не задан — кнопки берут основной цвет бренда.
  const colorBtn = pick("colorBtn") || colorMain;
  if (colorBtn) style["--main-color-btn"] = colorBtn;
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
