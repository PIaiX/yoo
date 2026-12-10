"use client";

import { customPrice } from "@/helpers/all";
import ButtonCartProductMini from "@/components/ButtonCartProductMini";
import { dishImage, productWeight } from "./lib";
import { useItleProductModal } from "./ProductModalHost";

const BagIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 8h14l-1 12H6L5 8Z" />
    <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
  </svg>
);

/**
 * Карточка блюда по макету: прозрачное фото, красная кнопка добавления,
 * название, вес и цена. Клик по карточке открывает блюдо в модальном окне
 * без перехода на отдельную страницу (URL меняется через history API).
 */
export default function ProductCard({ product }) {
  const modal = useItleProductModal();
  const image = dishImage(product, null);
  const weight = productWeight(product);
  const price = customPrice(product?.price);
  const oldPrice =
    product?.discount > 0 && product?.discount < product?.price
      ? customPrice(product.price + product.discount)
      : null;

  const href = `/product/${product?.alias || product?.id}`;
  const openModal = (event) => {
    if (!modal || event.defaultPrevented) return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    modal.open(product.alias || product.id);
  };

  return (
    <article className="it-product">
      <div className={`it-product__media${image ? " has-image" : ""}`}>
        <a href={href} onClick={openModal} aria-label={product?.title}>
          {image ? (
            <img src={image} alt={product?.title || ""} loading="lazy" />
          ) : (
            <span className="it-product__noimg">
              <BagIcon />
            </span>
          )}
        </a>
        <div className="it-product__action">
          <ButtonCartProductMini product={product} className="it-product__add">
            <BagIcon />
          </ButtonCartProductMini>
        </div>
      </div>
      <h3 className="it-product__title">
        <a href={href} onClick={openModal}>{product?.title}</a>
      </h3>
      {weight && <p className="it-product__weight">{weight}</p>}
      <p className="it-product__price">
        {price}
        {oldPrice && <s>{oldPrice}</s>}
      </p>
    </article>
  );
}

/** Сетка блюд. */
export function ProductGrid({ category }) {
  const items = category?.products?.items ?? category?.products ?? [];
  if (!Array.isArray(items) || items.length === 0) return null;

  return (
    <div className="it-products">
      {items.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
