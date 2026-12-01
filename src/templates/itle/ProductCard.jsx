"use client";

import { Link } from "react-router-dom";
import { customPrice, customWeight } from "@/helpers/all";
import ButtonCartProductMini from "@/components/ButtonCartProductMini";
import { dishImage, productsOf } from "./lib";

const BagIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 8h14l-1 12H6L5 8Z" />
    <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
  </svg>
);

/** Вес/порция из карточки товара бэкенда. */
const weightLabel = (product) => {
  const weight = product?.energy?.weight;
  if (!weight) return null;
  return customWeight({ value: weight, type: product?.energy?.weightType });
};

/**
 * Карточка блюда по макету: прозрачное фото, красная кнопка добавления,
 * название, вес и цена. Кнопка переиспользует логику корзины ядра
 * (ButtonCartProductMini): товары с модификаторами открывают карточку блюда.
 */
export default function ProductCard({ product }) {
  const image = dishImage(product, null);
  const weight = weightLabel(product);
  const price = customPrice(product?.price);
  const oldPrice =
    product?.discount > 0 && product?.discount < product?.price
      ? customPrice(product.price + product.discount)
      : null;

  return (
    <article className="it-product">
      <div className="it-product__media">
        <Link to={`/product/${product?.id}`} aria-label={product?.title}>
          {image ? (
            <img src={image} alt={product?.title || ""} loading="lazy" />
          ) : (
            <span className="it-product__noimg">
              <BagIcon />
            </span>
          )}
        </Link>
        <ButtonCartProductMini product={product} className="it-product__add">
          <BagIcon />
        </ButtonCartProductMini>
      </div>
      <h3 className="it-product__title">
        <Link to={`/product/${product?.id}`}>{product?.title}</Link>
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
  const items = productsOf(category);
  if (!Array.isArray(items) || items.length === 0) return null;

  return (
    <div className="it-products">
      {items.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
