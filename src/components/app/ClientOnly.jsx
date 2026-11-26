"use client";

import useMounted from "@/hooks/useMounted";

/**
 * Локальная клиентская граница: на сервере и при гидрации рендерит fallback,
 * после монтирования — children.
 *
 * Нужна для блоков, зависящих от браузерных данных (userAgent, device,
 * localStorage). В отличие от `useMounted` внутри страницы, перерисовывается
 * только этот участок, а не всё дерево со слайдерами и меню.
 */
export default function ClientOnly({ children, fallback = null }) {
  const mounted = useMounted();
  return mounted ? children : fallback;
}
