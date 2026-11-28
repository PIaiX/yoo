"use client";

import { useSelector } from "react-redux";
import PageHeading from "@/components/seo/PageHeading";
import ProductRouteModal from "@/components/product/ProductRouteModal";
import { reportMissingWidget } from "@/lib/templates/telemetry.js";
import Banners from "./sections/Banners";
import Empty from "./sections/Empty";
import Halal from "./sections/Halal";
import Hero from "./sections/Hero";
import Journal from "./sections/Journal";
import Menu from "./sections/Menu";
import Ratings from "./sections/Ratings";
import TextBlock from "./sections/TextBlock";

/**
 * Главная ИТЛЕ по макету. Порядок блоков задаёт бэкенд; шаблон реализует
 * отображение. `categories`/`popular` в этой версии не дублируем — меню
 * уже показано, а страница меню живёт на /categories.
 */
const SECTIONS = {
  hello: Hero,
  about: Halal,
  menu: Menu,
  banners: Banners,
  sales: Banners,
  text: TextBlock,
  blogs: Journal,
};

const SKIPPED = new Set(["categories", "popular", "services", "projects", "stories"]);

export default function ItleHome({ initial = null, heading = null }) {
  const storeCatalog = useSelector((state) => state.catalog);
  const catalog = initial?.catalog ?? storeCatalog;
  const widgets = Array.isArray(catalog?.widgets) ? catalog.widgets : [];
  const hasHero = widgets.some((widget) => widget?.value === "hello");

  return (
    <>
      {!hasHero && <PageHeading text={heading} />}

      {widgets.length > 0 ? (
        widgets.map((widget, index) => {
          if (SKIPPED.has(widget?.value)) return null;

          const Section = SECTIONS[widget?.value];
          if (!Section) {
            reportMissingWidget({ widget: widget?.value, template: "itle", index });
            return null;
          }

          return (
            <Section key={`${widget.value}-${widget.id ?? index}`} {...widget} />
          );
        })
      ) : (
        <Empty />
      )}

      <Ratings />
      <ProductRouteModal />
    </>
  );
}
