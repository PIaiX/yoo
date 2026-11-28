"use client";

import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useLocation, useParams } from "react-router-dom";
import ProductModalHost from "@/components/product/ProductModalHost";

/**
 * Маршрутная модалка товара: открывается по /product/:id или по #id
 * (историческое поведение SPA). Нужна шаблонам с собственной главной,
 * которые не рендерят стандартный Catalog.
 */
export default function ProductRouteModal() {
  const params = useParams();
  const { hash } = useLocation();
  const city = useSelector((state) => state.affiliate.city);
  const [mounted, setMounted] = useState(false);

  const [product, setProduct] = useState({
    show: false,
    loading: true,
    data: false,
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const fromHash = Boolean(hash) && Boolean(city);
    const fromRoute = Boolean(params?.productId);

    setProduct({
      show: fromHash || fromRoute,
      loading: true,
      data: fromHash
        ? { id: hash.slice(1) }
        : fromRoute
          ? { id: params.productId }
          : false,
    });
  }, [params?.productId, hash, city]);

  if (!mounted) return null;

  return <ProductModalHost product={product} setProduct={setProduct} />;
}
