"use client";

import { useRef } from "react";
import { Provider } from "react-redux";
import { NotificationContainer } from "react-notifications";
import { makeStore, setActiveStore } from "@/store";
import NotificationBoundary from "@/components/app/NotificationBoundary";
import "@/helpers/moment-setup";
import "@/helpers/i18n";

/**
 * Один store на рендер: на сервере — изолированный (preloadedState с конфигом
 * и данными страницы), в браузере — тот же экземпляр после гидрации.
 */
export default function Providers({ initialState, children }) {
  const storeRef = useRef(null);

  if (!storeRef.current) {
    storeRef.current = makeStore(initialState);
  }
  // Легаси-модули (axios-интерсепторы) обращаются к активному store через прокси.
  setActiveStore(storeRef.current);

  return (
    <Provider store={storeRef.current}>
      {children}
      <NotificationBoundary>
        <NotificationContainer />
      </NotificationBoundary>
    </Provider>
  );
}
