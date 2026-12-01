"use client";

import { Link } from "react-router-dom";
import { mediaUrl, eventDate } from "../lib";
import { Breadcrumbs, AccentTitle, EmptyState } from "../ui";

/** Детальная страница акции. */
export default function SaleScreen({ initial = null } = {}) {
  const sale = initial?.sale ?? null;

  if (!sale) {
    return (
      <div className="it-page">
        <div className="it-container">
          <Breadcrumbs items={[{ title: "акции", to: "/promo" }, { title: "акция" }]} />
          <EmptyState
            title="Акция не найдена"
            action={
              <Link to="/promo" className="it-btn it-btn--red">
                Все акции
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  const image = mediaUrl(sale.medias ?? sale.media, "sale", "full");

  return (
    <div className="it-page">
      <div className="it-container">
        <Breadcrumbs items={[{ title: "акции", to: "/promo" }, { title: sale.title }]} />
        <AccentTitle as="h1" first={sale.title} className="it-h--xl" />

        <div className="it-sale-view">
          {image && (
            <figure className="it-sale-view__media">
              <img src={image} alt={sale.title} />
            </figure>
          )}
          <div className="it-sale-view__body">
            {(sale.dateStart || sale.dateEnd) && (
              <p className="it-sale-view__date">
                {sale.dateStart ? eventDate(sale.dateStart) : ""}
                {sale.dateEnd ? ` — ${eventDate(sale.dateEnd)}` : ""}
              </p>
            )}
            {sale.description && <p>{sale.description}</p>}
            {sale.content ? (
              <div
                className="it-article__body"
                dangerouslySetInnerHTML={{ __html: sale.content }}
              />
            ) : (
              sale.desc && <div className="it-article__body">{sale.desc}</div>
            )}
            {(sale.promoCode || sale.code) && (
              <p className="it-promo-code">
                Промокод <b>{sale.promoCode || sale.code}</b>
              </p>
            )}
            <Link className="it-btn it-btn--red" to="/categories">
              Заказать со скидкой
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
