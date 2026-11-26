"use client";

import { useEffect } from "react";

/**
 * error.tsx соответствует HTTP 5xx: рендерится на клиенте, сохраняя
 * привычный для пользователя сценарий «очистить кеш» из CRA-версии.
 */
export default function GlobalError({ error, reset }) {
  useEffect(() => {
    console.error("[app error]", error);
  }, [error]);

  const onClear = () => {
    try {
      localStorage.removeItem("persist:root");
    } catch (e) {
      // ignore
    }
    window.location.reload();
  };

  return (
    <main className="empty d-flex flex-column align-items-center justify-content-center">
      <div>
        <p className="text-center h4">Произошла ошибка</p>
        <p className="text-center text-muted">
          У вас старая версия сайта. Очистите кеш чтобы обновить данные.
        </p>

        {error?.message && (
          <div className="text-center text-danger mt-3">
            <strong>Ошибка:</strong> {error.message}
          </div>
        )}

        <div className="d-flex justify-content-center mt-4 gap-2">
          <button draggable={false} type="button" onClick={() => reset()}>
            Повторить
          </button>
          <button draggable={false} type="button" onClick={onClear}>
            Очистить кеш
          </button>
        </div>
      </div>
    </main>
  );
}
