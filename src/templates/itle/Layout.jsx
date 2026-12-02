"use client";

import ItleHeader from "./ItleHeader";
import ItleFooter from "./ItleFooter";
import ItleDock from "./ItleDock";
import ItleProductModalHost from "./ProductModalHost";

/**
 * Каркас шаблона ИТЛЕ: собственная шапка с мега-меню, контент, подвал
 * и мобильный док. AppBootstrap, метрика и cookie-баннер остаются
 * в корневом layout — они не часть дизайна тенанта.
 *
 * ItleProductModalHost даёт карточкам блюд открывать модалку без перехода
 * на /product/:id (URL и title меняются через history API).
 */
export default function ItleLayout({ children }) {
  return (
    <div className="it-shell">
      <ItleProductModalHost>
        <ItleHeader />
        <main className="it-main">{children}</main>
        <ItleFooter />
        <ItleDock />
      </ItleProductModalHost>
    </div>
  );
}
