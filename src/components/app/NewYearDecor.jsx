"use client";

import { useEffect } from "react";

/** Новогодний сезон: декабрь, январь, февраль. */
export const isNewYearSeason = (date = new Date()) =>
  [11, 0, 1].includes(date.getMonth());

/**
 * Минимальная сезонная метка для точечных украшений (шапка Деда Мороза,
 * морозный край на фото товара). Никакого общего зимнего оформления.
 */
export default function NewYearDecor() {
  useEffect(() => {
    const active = isNewYearSeason();
    document.documentElement.classList.toggle("is-ny", active);
    return () => document.documentElement.classList.remove("is-ny");
  }, []);

  return null;
}
