"use client";

import { useSelector } from "react-redux";
import ProductRouteModal from "./ItleProductModal";
import Hero from "./sections/Hero";
import Halal from "./sections/Halal";
import Atmosphere from "./sections/Atmosphere";
import MenuBlock from "./sections/MenuBlock";
import HalalFood from "./sections/HalalFood";
import Events from "./sections/Events";
import Ratings from "./sections/Ratings";
import Venues from "./sections/Venues";
import MenuCalendarWidget from "@/components/widget/MenuCalendarWidget";

/**
 * Главная ИТЛЕ по макету Figma.
 *
 * Композиция — дизайн шаблона. Данные берутся из конструктора: баннеры/hero,
 * категории меню, блоги (события), филиалы. Виджеты с бэкенда только
 * наполняют блоки, порядок секций задан макетом.
 */
export default function ItleHome({ initial = null } = {}) {
  const storeCatalog = useSelector((state) => state.catalog);
  const catalog = initial?.catalog ?? storeCatalog ?? {};
  const widgets = (catalog?.widgets ?? []).filter((widget) => widget?.status !== false);

  const byValue = {};
  widgets.forEach((widget) => {
    if (widget?.value && !byValue[widget.value]) byValue[widget.value] = widget;
  });

  const hero = byValue.hello || byValue.banners;
  const about = byValue.about;
  const menu = byValue.menu || byValue.categories;
  const calendar = byValue.menuCalendar || byValue.calendar || byValue.menu_calendar;
  const blogs = byValue.blogs;

  return (
    <>
      <Hero
        items={hero?.items}
        title={hero?.title}
        desc={hero?.desc}
        media={hero?.media}
      />
      <Halal title={about?.title} desc={about?.desc} />
      <Atmosphere />
      {calendar ? (
        <MenuCalendarWidget title={calendar.title} />
      ) : (
        <MenuBlock items={menu?.items} categories={catalog?.categories} />
      )}
      <HalalFood />
      <Events items={blogs?.items} />
      <Ratings />
      <Venues />
      <ProductRouteModal />
    </>
  );
}
