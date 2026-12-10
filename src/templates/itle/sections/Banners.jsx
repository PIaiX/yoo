import { Link } from "react-router-dom";
import { mediaUrl, IMG } from "../lib";

/** Два промо-баннера из виджета banners/sales. */
export default function Banners({ items = [], title }) {
  const list = (Array.isArray(items) ? items : []).slice(0, 2);
  if (list.length === 0) return null;

  return (
    <section className="it-promo" aria-label="Акции">
      <div className="it-container it-promo__grid">
        {list.map((item, index) => {
          const image =
            mediaUrl(item?.medias, "sale") ||
            (index === 0 ? IMG.menuClassic || IMG.halal360 : IMG.halalFood);
          const to = item?.options?.link || (item?.id ? `/promo/${item.alias || item.id}` : "/promo");
          return (
            <Link className="it-promo__card" to={to} key={item?.id ?? index}>
              <img src={image} alt={item?.title || title || "Акция"} loading="lazy" />
              <span className="it-promo__overlay" />
              <span className="it-promo__body">
                <b>{item?.title || "Скидка 20% на первый заказ в стейк-кафе"}</b>
                {item?.desc && <i>{item.desc}</i>}
                <span className="it-promo__btn">Подробнее</span>
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
