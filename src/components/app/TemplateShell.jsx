"use client";

import DefaultLayout from "@/templates/default/Layout";
import ItleLayout from "@/templates/itle/Layout";
import ScrollToTopOnNavigate from "./ScrollToTopOnNavigate";
import AnalyticsTracker from "./AnalyticsTracker";
import NewYearDecor from "./NewYearDecor";

/**
 * Карта каркасов. Все используемые каркасы подключены напрямую —
 * без Suspense-заглушек и пустого экрана при загрузке чанка.
 */
const LAYOUTS = {
  default: DefaultLayout,
  itle: ItleLayout,
};

export default function TemplateShell({ templateId, children }) {
  const Layout = LAYOUTS[templateId] || DefaultLayout;

  return (
    <>
      <ScrollToTopOnNavigate />
      <AnalyticsTracker />
      <NewYearDecor />
      <Layout>{children}</Layout>
    </>
  );
}
