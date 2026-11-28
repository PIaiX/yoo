/**
 * Наблюдаемость шаблонов.
 *
 * Никакого внешнего SDK: структурированные строки в stdout/stderr — их
 * подхватывает любой лог-коллектор (Docker/systemd/Vercel). События:
 *   - template.fallback  — неизвестный/пустой шаблон, ушли в default;
 *   - template.load-error — модуль не загрузился или не прошёл валидацию;
 *   - template.widget-missing — виджет из конфига не реализован (dev).
 *
 * Формат: [template] {"event":"...","level":"warn",...}
 */

const isProd = process.env.NODE_ENV === "production";

/**
 * @param {"info"|"warn"|"error"} level
 * @param {string} event
 * @param {Record<string, any>} [fields]
 */
export function templateLog(level, event, fields = {}) {
  const payload = {
    event,
    level,
    at: new Date().toISOString(),
    ...fields,
  };

  try {
    const line = `[template] ${JSON.stringify(payload)}`;
    if (level === "error") console.error(line);
    else if (level === "warn") console.warn(line);
    else console.info(line);
  } catch (error) {
    // Логи не должны ломать рендер ни при каких обстоятельствах.
  }
}

/**
 * Фолбэк на default: в проде это warn (видно в логах), в dev — с подсказкой.
 */
export function reportTemplateFallback(fields) {
  templateLog(isProd ? "warn" : "warn", "template.fallback", fields);
}

export function reportTemplateLoadError(fields) {
  templateLog("error", "template.load-error", fields);
}

export function reportMissingWidget(fields) {
  if (isProd) return; // в проде молча пропускаем: страница важнее диагностики
  templateLog("warn", "template.widget-missing", fields);
}
