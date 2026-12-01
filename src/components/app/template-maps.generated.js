"use client";

/**
 * AUTO-GENERATED FILE — не редактировать вручную.
 * Источник истины: src/lib/templates/registry.js + наличие Layout.jsx/Home.jsx/screens/*.jsx.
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

export const TEMPLATE_SCREENS = {
  "itle": {
    "about": lazy(() => import(/* webpackChunkName: "tpl-itle-screen-about" */ "@/templates/itle/screens/about")),
    "blog": lazy(() => import(/* webpackChunkName: "tpl-itle-screen-blog" */ "@/templates/itle/screens/blog")),
    "blogs": lazy(() => import(/* webpackChunkName: "tpl-itle-screen-blogs" */ "@/templates/itle/screens/blogs")),
    "bonuses": lazy(() => import(/* webpackChunkName: "tpl-itle-screen-bonuses" */ "@/templates/itle/screens/bonuses")),
    "categories": lazy(() => import(/* webpackChunkName: "tpl-itle-screen-categories" */ "@/templates/itle/screens/categories")),
    "category": lazy(() => import(/* webpackChunkName: "tpl-itle-screen-category" */ "@/templates/itle/screens/category")),
    "contact": lazy(() => import(/* webpackChunkName: "tpl-itle-screen-contact" */ "@/templates/itle/screens/contact")),
    "delivery": lazy(() => import(/* webpackChunkName: "tpl-itle-screen-delivery" */ "@/templates/itle/screens/delivery")),
    "interior": lazy(() => import(/* webpackChunkName: "tpl-itle-screen-interior" */ "@/templates/itle/screens/interior")),
    "jobs": lazy(() => import(/* webpackChunkName: "tpl-itle-screen-jobs" */ "@/templates/itle/screens/jobs")),
    "notFound": lazy(() => import(/* webpackChunkName: "tpl-itle-screen-notFound" */ "@/templates/itle/screens/notFound")),
    "promo": lazy(() => import(/* webpackChunkName: "tpl-itle-screen-promo" */ "@/templates/itle/screens/promo")),
    "reviews": lazy(() => import(/* webpackChunkName: "tpl-itle-screen-reviews" */ "@/templates/itle/screens/reviews")),
    "sale": lazy(() => import(/* webpackChunkName: "tpl-itle-screen-sale" */ "@/templates/itle/screens/sale")),
    "venue": lazy(() => import(/* webpackChunkName: "tpl-itle-screen-venue" */ "@/templates/itle/screens/venue")),
    "venues": lazy(() => import(/* webpackChunkName: "tpl-itle-screen-venues" */ "@/templates/itle/screens/venues")),
  },
};
