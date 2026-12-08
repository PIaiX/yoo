"use client";

import { Suspense, lazy, useCallback, useEffect } from "react";
import { Modal } from "react-bootstrap";
import ButtonClose from "@/components/utils/ButtonClose";
import Loader from "@/components/utils/Loader";
import { trackProduct } from "@/lib/analytics/client";

const ProductModal = lazy(() => import("@/components/ProductModal"));

/**
 * Хост модалки товара. Вынесен из Catalog, чтобы его могли переиспользовать
 * шаблоны (например, Itle открывает карточку блюда поверх своего меню),
 * не копируя логику закрытия/URL.
 *
 * product: { show, loading, data } — состояние открытия.
 * setProduct: стандартный setState из родителя.
 */
export default function ProductModalHost({
  product,
  setProduct,
  className = "product-modal",
}) {
  const handleClose = useCallback(() => {
    if (typeof window !== "undefined") {
      window.history.replaceState(null, null, window.location.origin);
    }
    setProduct((prev) => ({
      ...prev,
      show: false,
      loading: true,
      data: false,
    }));
  }, [setProduct]);

  useEffect(() => {
    if (product?.show && product?.data?.id) {
      trackProduct(product.data);
    }
  }, [product?.show, product?.data?.id]);

  if (!product?.show) return null;

  return (
    <Modal
      fullscreen="sm-down"
      className={className}
      show={product.show}
      onHide={handleClose}
      centered
      size="xl"
      scrollable
    >
      <ButtonClose onClick={handleClose} />
      <Modal.Body className="scroll-hide">
        {product?.data?.id ? (
          <Suspense fallback={<Loader full />}>
            <ProductModal
              {...product.data}
              onLoad={(e) => {
                setProduct((prev) => ({
                  ...prev,
                  show: true,
                  loading: false,
                  data: e,
                }));
              }}
              onExit={handleClose}
            />
          </Suspense>
        ) : (
          <Loader full />
        )}
      </Modal.Body>
    </Modal>
  );
}
