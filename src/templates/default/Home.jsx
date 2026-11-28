"use client";

import HomeScreen from "@/templates/shared/HomeScreen";
import sharedWidgets from "@/templates/shared/widgets";

/**
 * Главная default-шаблона: тот же экран, что был до появления шаблонов,
 * но виджеты приходят из shared-реестра (а не из жёсткого switch).
 * DOM/поведение сохранены 1:1.
 */
export default function DefaultHome(props) {
  return <HomeScreen {...props} widgets={sharedWidgets} />;
}
