"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import ItleProductModal from "./ItleProductModal";
import { BRAND } from "./lib";
import { trackProduct } from "@/lib/analytics/client";

const ProductModalContext = createContext(null);

/** Хук для карточек: открыть блюдо в модалке, не уходя со страницы. */
export const useItleProductModal = () => useContext(ProductModalContext);

/**
 * Провайдер модалки товара для шаблона ИТЛЕ.
 *
 * Клик по карточке открывает окно блюда и меняет URL/title через history API
 * (pushState), поэтому страница меню остаётся под модалкой и её позиция
 * скролла не теряется. При закрытии URL и заголовок возвращаются назад.
 * Прямой заход/обновление на /product/:id по-прежнему рендерит страницу
 * товара (там модалку открывает ProductRouteModal).
 */
export default function ItleProductModalHost({ children }) {
  const [productId, setProductId] = useState(null);
  const baseRef = useRef(null);
  const titleRef = useRef("");

  const open = useCallback((id) => {
    if (typeof window === "undefined" || !id) return;
    if (!baseRef.current) {
      baseRef.current = window.location.pathname + window.location.search;
      titleRef.current = document.title;
    }
    setProductId(id);
    window.history.pushState({ itleProduct: id }, "", `/product/${id}`);
  }, []);

  const close = useCallback(() => {
    setProductId(null);
    if (typeof window === "undefined") return;
    const base = baseRef.current || "/categories";
    baseRef.current = null;
    window.history.replaceState(null, "", base);
    if (titleRef.current) document.title = titleRef.current;
  }, []);

  // Кнопка «назад» в браузере закрывает модалку и оставляет страницу как была.
  useEffect(() => {
    const onPop = () => {
      setProductId(null);
      baseRef.current = null;
      if (titleRef.current) document.title = titleRef.current;
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const onLoaded = useCallback((product) => {
    if (typeof document !== "undefined" && product?.title) {
      document.title = `${product.title} — ${BRAND}`;
    }
    trackProduct(product);
  }, []);

  return (
    <ProductModalContext.Provider value={{ open, close }}>
      {children}
      {productId ? (
        <ItleProductModal productId={productId} onClose={close} onLoaded={onLoaded} />
      ) : null}
    </ProductModalContext.Provider>
  );
}
