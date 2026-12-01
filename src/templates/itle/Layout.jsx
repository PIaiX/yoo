"use client";

import ItleHeader from "./ItleHeader";
import ItleFooter from "./ItleFooter";
import ItleDock from "./ItleDock";

/**
 * Каркас шаблона ИТЛЕ: собственная шапка с мега-меню, контент, подвал
 * и мобильный док. AppBootstrap, метрика и cookie-баннер остаются
 * в корневом layout — они не часть дизайна тенанта.
 */
export default function ItleLayout({ children }) {
  return (
    <div className="it-shell">
      <ItleHeader />
      <main className="it-main">{children}</main>
      <ItleFooter />
      <ItleDock />
    </div>
  );
}
