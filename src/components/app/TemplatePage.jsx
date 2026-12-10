"use client";

import { Suspense } from "react";
import DefaultHome from "@/templates/default/Home";
import { TEMPLATE_HOMES } from "./template-maps.generated";

/**
 * Клиентская карта главных (сгенерирована).
 *
 * default-шаблон подключён напрямую: его каркас и виджеты должны попадать
 * в SSR, чтобы при обновлении не было пустого экрана. Остальные шаблоны
 * остаются lazy и грузят только свой чанк, показывая fallback-каркас.
 */
export default function TemplatePage({
  templateId,
  initial,
  heading,
  fallback = null,
}) {
  const Home =
    templateId === "default"
      ? DefaultHome
      : TEMPLATE_HOMES[templateId] || DefaultHome;

  return (
    <Suspense fallback={fallback}>
      <Home initial={initial} heading={heading} />
    </Suspense>
  );
}