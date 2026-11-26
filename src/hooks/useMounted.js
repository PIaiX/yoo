"use client";

import { useEffect, useState } from "react";

/**
 * true только после монтирования в браузере.
 * Нужен, чтобы серверный HTML и первый клиентский рендер совпадали
 * (userAgent / window / device-детект доступны лишь на клиенте).
 */
export const useMounted = () => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
};

export default useMounted;
