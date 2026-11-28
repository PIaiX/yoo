"use client";

import ItleHeader from "./ItleHeader";
import ItleFooter from "./ItleFooter";
import ItleDock from "./ItleDock";

/**
 * Собственный каркас клиента: шапка, контент, подвал и мобильный док.
 * AppBootstrap, метрика и cookie-баннер остаются в корневом layout.
 */
export default function ItleLayout({ children }) {
  return (
    <div className="itle-shell">
      <ItleHeader />
      <main className="itle-main">{children}</main>
      <ItleFooter />
      <ItleDock />
    </div>
  );
}
