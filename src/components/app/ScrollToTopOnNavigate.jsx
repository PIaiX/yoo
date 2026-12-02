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

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (typeof window === "undefined") return;
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}
