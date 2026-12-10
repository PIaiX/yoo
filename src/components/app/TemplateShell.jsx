"use client";

import { Suspense } from "react";
import DefaultLayout from "@/templates/default/Layout";
import { TEMPLATE_LAYOUTS } from "./template-maps.generated";
import ScrollToTopOnNavigate from "./ScrollToTopOnNavigate";
import AnalyticsTracker from "./AnalyticsTracker";
import NewYearDecor from "./NewYearDecor";

/**
 * Клиентская карта каркасов (сгенерирована).
 *
 * default-каркас подключён напрямую, чтобы шапка/подвал попадали в SSR.
 * Для остальных шаблонов lazy-чанк, а на время загрузки показываем
 * минимальный каркас, а не пустой экран.
 */
export default function TemplateShell({ templateId, children }) {
  const Layout =
    templateId === "default"
      ? DefaultLayout
      : TEMPLATE_LAYOUTS[templateId] || DefaultLayout;

  return (
    <Suspense
      fallback={
        <div className="shell-fallback">
          <div className="shell-fallback__header skeleton-shimmer" />
          <main className="shell-fallback__main">{children}</main>
        </div>
      }
    >
      <ScrollToTopOnNavigate />
      <AnalyticsTracker />
      <NewYearDecor />
      <Layout>{children}</Layout>
    </Suspense>
  );
}