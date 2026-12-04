"use client";

/**
 * Общие (shared) реализации виджетов — то, что переиспользуют 80% шаблонов.
 *
 * Это единственный «дефолтный набор»: шаблон с `extends: "default"` может
 * импортировать его и переопределить 1–2 виджета, не копируя остальные.
 * Новые клиентские виджеты кладутся в папку шаблона, а не сюда; сюда попадает
 * только то, что реально общее для нескольких тенантов.
 */
import Catalog from "@/components/Catalog";
import WidgetAbout from "@/components/widget/WidgetAbout";
import WidgetBanners from "@/components/widget/WidgetBanners";
import WidgetBlogs from "@/components/widget/WidgetBlogs";
import WidgetCategories from "@/components/widget/WidgetCategories";
import MenuCalendarWidget from "@/components/widget/MenuCalendarWidget";
import WidgetHello from "@/components/widget/WidgetHello";
import WidgetPopular from "@/components/widget/WidgetPopular";
import WidgetProjects from "@/components/widget/WidgetProjects";
import WidgetSales from "@/components/widget/WidgetSales";
import WidgetServices from "@/components/widget/WidgetServices";
import WidgetStories from "@/components/widget/WidgetStories";
import WidgetText from "@/components/widget/WidgetText";

/**
 * `menu` в конфиге — это категории с товарами, а Catalog ждёт `data`.
 * Остальные виджеты принимают конфиг как есть (`{...widget}`).
 */
const MenuWidget = ({ items }) => <Catalog data={items} />;

/** @type {Record<string, import("react").ComponentType<any>>} */
const sharedWidgets = {
  services: WidgetServices,
  hello: WidgetHello,
  text: WidgetText,
  stories: WidgetStories,
  menu: MenuWidget,
  projects: WidgetProjects,
  about: WidgetAbout,
  popular: WidgetPopular,
  blogs: WidgetBlogs,
  banners: WidgetBanners,
  sales: WidgetSales,
  categories: WidgetCategories,
  menuCalendar: MenuCalendarWidget,
  calendar: MenuCalendarWidget,
  menu_calendar: MenuCalendarWidget,
};

export default sharedWidgets;
