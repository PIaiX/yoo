"use client";

/**
 * AUTO-GENERATED FILE — не редактировать вручную.
 * Источник истины: src/lib/templates/registry.js + наличие Layout.jsx/Home.jsx.
 * Пересобрать: npm run templates:maps (или predev/prebuild).
 *
 * Каждый шаблон — отдельный lazy-чанк: тенант грузит только свой.
 * Карта живёт в клиентском модуле специально: если импортировать шаблоны
 * в серверный layout, Next склеит код всех клиентов в общий чанк.
 */
import { lazy } from "react";

export const TEMPLATE_LAYOUTS = {
  "default": lazy(() => import(/* webpackChunkName: "tpl-default" */ "@/templates/default/Layout")),
  "itle": lazy(() => import(/* webpackChunkName: "tpl-itle" */ "@/templates/itle/Layout")),
};

export const TEMPLATE_HOMES = {
  "default": lazy(() => import(/* webpackChunkName: "tpl-default" */ "@/templates/default/Home")),
  "demo-override": lazy(() => import(/* webpackChunkName: "tpl-demo-override" */ "@/templates/demo-override/Home")),
  "itle": lazy(() => import(/* webpackChunkName: "tpl-itle" */ "@/templates/itle/Home")),
};
