"use client";

/**
 * Заглушка react-helmet: метаданные в App Router формируются на сервере
 * через generateMetadata (см. src/lib/seo.js). Компонент сохранён, чтобы
 * не переписывать легаси-импорты.
 */
export const Helmet = () => null;
export const HelmetProvider = ({ children }) => children ?? null;
export const HelmetData = null;

export default { Helmet, HelmetProvider };
