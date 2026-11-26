import { convertColor } from "@/helpers/all";

/**
 * Тема и палитра из конфига — вычисляются на сервере и накладываются на <html>
 * до первой отрисовки. Иначе клиент получает светлую тему из CSS, а затем
 * JS перекрашивает её в тёмную (вспышка + рассинхрон гидрации).
 */

const FONT_CLASSES = [
  ["theme-font", "themeFont"],
  ["theme-font-size", "themeFontSize"],
  ["theme-font-align", "themeFontAlign"],
  ["theme-font-title", "themeFontTitle"],
  ["theme-font-size-title", "themeFontTitleSize"],
  ["theme-font-align-title", "themeFontTitleAlign"],
];

export function resolveTheme(options) {
  const theme = options?.themeType === "dark" ? "dark" : "light";
  const style = {};

  if (options?.colorMain) {
    style["--main-color"] = options.colorMain;
    style["--main-color-outline"] = convertColor(options.colorMain, 0.1);
  }
  if (options?.colorBtn) style["--main-color-btn"] = options.colorBtn;
  if (options?.colorText) style["--main-color-text"] = options.colorText;
  if (options?.colorTextTitle) {
    style["--main-color-text-title"] = options.colorTextTitle;
  }
  if (options?.colorTextSubtitle) {
    style["--main-color-text-subtitle"] = options.colorTextSubtitle;
  }

  const className = FONT_CLASSES.filter(([, key]) => Boolean(options?.[key]))
    .map(([name, key]) => `${name}-${options[key]}`)
    .join(" ");

  return { theme, style, className };
}
