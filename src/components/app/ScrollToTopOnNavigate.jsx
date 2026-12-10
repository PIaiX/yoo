"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * Сброс скролла при смене маршрута.
 *
 * Совместимый роутер (src/compat/react-router-dom) ходит через next/router,
 * но на части страниц прокрутка сохраняется — при переходе по ссылкам из
 * меню/подвала пользователь оставался в середине страницы. Возвращаем наверх
 * один раз на каждый новый pathname (pushState модалки товара pathname не меняет).
 */
export default function ScrollToTopOnNavigate() {
  const pathname = usePathname();
  const first = useRef(true);
  const previous = useRef(pathname);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      previous.current = pathname;
      return;
    }

    if (typeof window === "undefined") return;

    const from = previous.current;
    previous.current = pathname;

    // Открытие товара рисуется модалкой поверх страницы — не уводим наверх.
    if (pathname.startsWith("/product/")) return;
    // Закрытие товара возвращает URL на исходную страницу через history API;
    // это тоже не повод прыгать в начало страницы.
    if (from?.startsWith("/product/")) return;

    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}
