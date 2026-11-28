import Home from "./Home";

/**
 * Экспорт модуля шаблона. Контракт:
 *   manifest — обязателен (в нём же styles: "styles.css");
 *   Layout   — собственный каркас (здесь есть);
 *   pages    — собственные страницы (пока только home).
 *
 * CSS НЕ импортируется в JS: файл styles.css отдаётся отдельным роутом
 * /api/template-style/itle и подключается <link> только активному тенанту.
 * Иначе Next собрал бы стили всех шаблонов в общий layout.css.
 */
export { default as manifest } from "./manifest.mjs";
export { default as Layout } from "./Layout";

export const pages = { home: Home };
