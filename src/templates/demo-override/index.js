import Home from "./Home";

export { default as manifest } from "./manifest.mjs";

/**
 * Layout не переопределён → берётся default (SiteFrame).
 * Виджеты, которых нет в Home, берутся из shared.
 */
export const pages = { home: Home };
