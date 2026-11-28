/**
 * Theme-only шаблон: ни Layout, ни Home, ни виджетов.
 * Движок возьмёт default-каркас и default-страницу, а styles.css подключится
 * отдельным <link> только этому тенанту (см. /api/template-style).
 */
export { default as manifest } from "./manifest.mjs";
