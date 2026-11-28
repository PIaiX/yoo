import Layout from "./Layout";
import Home from "./Home";

/**
 * Default-шаблон = текущий дизайн сайта.
 *
 * Клиентские карты (TemplateShell/TemplatePage) грузят Layout/Home напрямую,
 * чтобы сохранить код-сплиттинг. index.js остаётся контрактом модуля
 * (манифест + страницы) и используется local-утилитами/CI.
 */
export { default as manifest } from "./manifest.mjs";

export { Layout };

export const pages = { home: Home };
