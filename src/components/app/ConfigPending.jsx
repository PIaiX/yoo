"use client";

import { useEffect, useState } from "react";
import Loader from "@/components/utils/Loader";

/**
 * Пока конфиг тенанта не получен, показываем индикатор загрузки вместо
 * «На сайте ведутся работы». Конфиг догружается в AppBootstrap, после чего
 * вызывается router.refresh() и серверный layout отрисует сайт.
 */
export default function ConfigPending() {
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 10000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="config-pending">
      <Loader full />
      {slow && (
        <p className="text-center text-muted fs-08 px-3">
          Загружаем настройки сайта. Если это длится долго — проверьте соединение.
        </p>
      )}
    </div>
  );
}
