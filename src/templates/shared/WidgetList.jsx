"use client";

import React, { memo } from "react";
import { KNOWN_WIDGETS } from "@/lib/templates/contract.js";
import { reportMissingWidget } from "@/lib/templates/telemetry.js";
import sharedWidgets from "./widgets";
import WidgetBoundary from "./WidgetBoundary";

const KNOWN = new Set(KNOWN_WIDGETS);

/**
 * Рендер виджетов главной по порядку из бэкенд-конфига.
 *
 * Порядок поиска реализации:
 *   1. карта самого шаблона (`widgets` проп);
 *   2. shared/default реализации;
 *   3. если нигде нет — блок пропускается.
 *
 * В dev печатается предупреждение, в проде — тихо (страница важнее).
 * Шаблон не обязан реализовывать все виджеты: неизвестный просто не покажется.
 */
const WidgetList = memo(({ data = [], widgets }) => {
  if (!Array.isArray(data) || data.length === 0) return null;

  return data.map((widget, index) => {
    const value = widget?.value;
    if (!value) return null;

    const Component = widgets?.[value] ?? sharedWidgets[value];

    if (!Component) {
      reportMissingWidget({
        widget: value,
        template: widgets?.__templateId ?? undefined,
        known: KNOWN.has(value),
        index,
      });
      return null;
    }

    return (
      <WidgetBoundary key={`${value}-${widget?.id ?? index}`} name={value}>
        <Component {...widget} />
      </WidgetBoundary>
    );
  });
});

WidgetList.displayName = "WidgetList";

export default WidgetList;
