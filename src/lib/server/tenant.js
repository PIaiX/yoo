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
export async function getTenantOverride(host) {
  try {
    const cookieStore = await cookies();
    const value = cookieStore.get(TENANT_COOKIE)?.value;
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

/** Заголовки запроса (Next 15: асинхронные). */
export async function getRequestHost() {
  try {
    const headerList = await headers();
    return (
      headerList.get("x-forwarded-host") ||
      headerList.get("x-original-host") ||
      headerList.get("host") ||
      ""
    )
      .split(",")[0]
      .trim();
  } catch (error) {
    return "";
  }
}

/**
 * Домен текущего запроса → список projectName, которые нужно попробовать.
 */
export async function getRequestProjectCandidates() {
  const host = await getRequestHost();

  const override = await getTenantOverride(host);
  if (override) {
    // Явный выбор в dev имеет приоритет над хостом и env.
    return [override];
  }

  return getProjectCandidates(host);
}
