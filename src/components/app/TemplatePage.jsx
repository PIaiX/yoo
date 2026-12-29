"use client";

import DefaultHome from "@/templates/default/Home";
import ItleHome from "@/templates/itle/Home";
import DemoOverrideHome from "@/templates/demo-override/Home";

/**
 * Карта главных. Все шаблоны подключены напрямую: это убирает
 * промежуточные загрузчики и скачки при обновлении страницы.
 */
const HOMES = {
  default: DefaultHome,
  "demo-override": DemoOverrideHome,
  itle: ItleHome,
};

export default function TemplatePage({ templateId, initial, heading }) {
  const Home = HOMES[templateId] || DefaultHome;

  return <Home initial={initial} heading={heading} />;
}
