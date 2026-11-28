"use client";

import CookieAccept from "@/components/CookieAccept";
import Holiday from "@/components/Holiday";
import YandexMetrika from "@/components/YandexMetrika";

/**
 * Глобальные клиентские эффекты, не относящиеся к дизайну тенанта:
 * сезонные украшения, метрика и cookie-баннер.
 *
 * Одна клиентская граница нужна, потому что корневой layout — серверный,
 * а эти компоненты используют хуки. Раньше они попадали в клиентский граф
 * через SiteFrame; теперь SiteFrame — только каркас default-шаблона.
 */
export default function GlobalEffects() {
  return (
    <>
      <Holiday />
      <YandexMetrika />
      <CookieAccept />
    </>
  );
}
