import React, { memo } from "react";
import { LazyLoadImage } from "react-lazy-load-image-component";
import { Link } from "react-router-dom";
import {
  customPrice,
  customWeight,
  getImageURL,
  sortMain,
} from "../helpers/all";
import ButtonCartProductMini from "./ButtonCartProductMini";

const ProductCardMini = memo(({ data }) => {
  const modifiersData =
    data?.modifiers?.length > 0
      ? [...data.modifiers]
          .sort((a, b) => a?.price - b?.price)
          .reduce((acc, item) => {
            const categoryId = item.categoryId ?? 0;
            if (!acc[categoryId]) {
              acc[categoryId] = [];
            }
            acc[categoryId].push(item);
            return acc;
          }, [])
      : [];

  var modifiers = [];

  if (modifiersData?.length > 0) {
    modifiersData.forEach((e1) => {
      let is = e1.find((e2) => e2?.main);
      if (is) {
        modifiers.push(is);
      }
    });
  }

  const price =
    modifiers?.length > 0
      ? data?.options?.modifierPriceSum
        ? modifiers.reduce((sum, item) => sum + item.price, 0) + data.price
        : modifiers.reduce((sum, item) => sum + item.price, 0)
      : data.price;

  // const discount =
  //   modifiers?.length > 0
  //     ? data.options.modifierPriceSum
  //       ? modifiers.reduce((sum, item) => sum + item.discount, 0) +
  //         data.discount
  //       : modifiers.reduce((sum, item) => sum + item.discount, 0)
  //     : data.discount;

  const image = getImageURL({
    path:
      Array.isArray(data.medias) && data.medias?.length > 0
        ? sortMain(data.medias)[0]?.media
        : data.medias,
    type: "product",
  });

  return (
    <figure className="product-card-mini">
      <Link to={"/product/" + (data?.alias || data?.id)} className={data?.medias?.length ? "has-image" : undefined}>
        <LazyLoadImage src={image} alt={data.title} loading="lazy" />
      </Link>
      <figcaption>
        <div>
          <h6 className="mb-2">
            <Link to={"/product/" + (data?.alias || data?.id)} className={data?.medias?.length ? "has-image" : undefined}>{data.title}</Link>
          </h6>
          {data?.energy?.weight > 0 && (
            <p className="text-muted d-none d-lg-block">
              2
              {customWeight({
                value: data.energy.weight,
                type: data.energy?.weightType,
              })}
            </p>
          )}
        </div>
        <div className="d-flex justify-content-md-between justify-content-center align-items-center">
          <p className="d-none d-lg-block fw-6">
            {modifiers?.length > 0 && Array.isArray(modifiers)
              ? "от " + customPrice(price > 0 ? price : data.price)
              : customPrice(data.price)}
          </p>
          <ButtonCartProductMini product={data} />
        </div>
      </figcaption>
    </figure>
  );
});

export default ProductCardMini;
