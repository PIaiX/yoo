"use client";

import HomeScreen from "@/templates/shared/HomeScreen";
import sharedWidgets from "@/templates/shared/widgets";
import Hero from "./Hero";

/**
 * Композиция partial override: берём общий набор и заменяем один виджет.
 * Такой шаблон не копирует default и не знает про его внутренности.
 */
const widgets = { ...sharedWidgets, hello: Hero };

export default function DemoOverrideHome(props) {
  return <HomeScreen {...props} widgets={widgets} />;
}
