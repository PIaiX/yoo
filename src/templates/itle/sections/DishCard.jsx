import { customPrice, customWeight } from "@/helpers/all";
import { Link } from "react-router-dom";
import ButtonCartProductMini from "@/components/ButtonCartProductMini";
import { dishImage } from "../lib";

/** Карточка блюда как в макете: фото, красная кнопка корзины, вес и цена. */
export default function DishCard({ data }) {
  if (!data?.id) return null;

  const weight =
    data?.energy?.weight > 0
      ? customWeight({
          value: data.energy.weight,
          type: data.energy?.weightType,
        })
      : null;

  return (
    <article className="it-dish">
      <Link className="it-dish__media" to={`/product/${data.alias || data.id}`}>
        <img src={dishImage(data)} alt={data.title || ""} loading="lazy" />
      </Link>

      <div className="it-dish__foot">
        <ButtonCartProductMini product={data} className="it-dish__add" />
        <div className="it-dish__text">
          <h4>
            <Link to={`/product/${data.alias || data.id}`}>{data.title}</Link>
          </h4>
          {weight && <span>{weight}</span>}
        </div>
        {data?.price > 0 && <b className="it-dish__price">{customPrice(data.price)}</b>}
      </div>
    </article>
  );
}
