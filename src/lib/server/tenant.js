import { headers, cookies } from "next/headers";
import { getProjectCandidates, isLocalHost } from "@/lib/project";

export const TENANT_COOKIE = "__tenant";

/**
 * Переопределение тенанта для локального превью (?__tenant=домен → cookie).
 *
 * Разрешено:
 *  - в dev-режиме;
 *  - на localhost/приватных адресах (даже на production-сборке);
 *  - в production на реальном домене — только при ALLOW_TENANT_OVERRIDE=true.
 */
export function getTenantOverride(host) {
  try {
    const value = cookies().get(TENANT_COOKIE)?.value;
    if (!value) return null;

    const allowed =
      process.env.NODE_ENV !== "production" ||
      process.env.ALLOW_TENANT_OVERRIDE === "true" ||
      isLocalHost(host);

    return allowed ? value : null;
  } catch (error) {
    return null;
  }
}

/**
 * Домен текущего запроса → список projectName, которые нужно попробовать.
 * Заголовки читаются один раз за запрос.
 */
export function getRequestProjectCandidates() {
  let host = "";

  try {
    const headerList = headers();
    host =
      headerList.get("x-forwarded-host") ||
      headerList.get("x-original-host") ||
      headerList.get("host") ||
      "";
  } catch (error) {
    // headers() недоступны (например, при генерации статики вне запроса)
  }

  const override = getTenantOverride(host);
  if (override) {
    // Явный выбор в dev имеет приоритет над хостом и env.
    return [override];
  }

  return getProjectCandidates(host);
}

export function getRequestHost() {
  try {
    const headerList = headers();
    return (
      headerList.get("x-forwarded-host") ||
      headerList.get("host") ||
      ""
    ).split(",")[0].trim();
  } catch (error) {
    return "";
  }
}
