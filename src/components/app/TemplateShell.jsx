"use client";

import { Suspense } from "react";
import { TEMPLATE_LAYOUTS } from "./template-maps.generated";
import ScrollToTopOnNavigate from "./ScrollToTopOnNavigate";
import AnalyticsTracker from "./AnalyticsTracker";
import NewYearDecor from "./NewYearDecor";

/**
 * Клиентская карта каркасов (сгенерирована).
 *
 * lazy, а не next/dynamic: next/dynamic с SSR-режимом заставляет Next
 * прелоадить чанки ВСЕХ записей карты, и тенант грузит JS чужих шаблонов.
 * lazy загружает только реально отрендеренный компонент (проверено
 * сетевым логом: у ИТЛЕ запрашивается только tpl-itle).
 */
export default function TemplateShell({ templateId, children }) {
  const Layout = TEMPLATE_LAYOUTS[templateId] || TEMPLATE_LAYOUTS.default;
  return (
    <Suspense fallback={null}>
      <ScrollToTopOnNavigate />
      <AnalyticsTracker />
      <NewYearDecor />
      <Layout>{children}</Layout>
    </Suspense>
  );
}
