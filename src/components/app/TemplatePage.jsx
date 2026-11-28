"use client";

import { Suspense } from "react";
import { TEMPLATE_HOMES } from "./template-maps.generated";

/**
 * Клиентская карта главных (сгенерирована).
 * Нет своей Home — используется default (theme-only / partial без страницы).
 */
export default function TemplatePage({ templateId, initial, heading }) {
  const Home = TEMPLATE_HOMES[templateId] || TEMPLATE_HOMES.default;
  return (
    <Suspense fallback={null}>
      <Home initial={initial} heading={heading} />
    </Suspense>
  );
}
