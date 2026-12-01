"use client";

import { Suspense } from "react";
import { TEMPLATE_SCREENS } from "./template-maps.generated";

/**
 * Клиентская карта переопределённых страниц шаблона (сгенерирована).
 *
 * Сервер решает, есть ли у активного шаблона своя страница (manifest.screens),
 * и рендерит этот компонент вместо default-экрана. lazy, как и в
 * TemplateShell/TemplatePage: грузится только чанк реально открытой страницы
 * своего шаблона.
 */
export default function TemplateScreen({ templateId, name, ...props }) {
  const Screen = TEMPLATE_SCREENS?.[templateId]?.[name];
  if (!Screen) return null;

  return (
    <Suspense fallback={null}>
      <Screen {...props} />
    </Suspense>
  );
}
