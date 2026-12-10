"use client";

import { Link } from "react-router-dom";
import { eventDate, mediaUrl, IMG } from "../lib";
import { Breadcrumbs, AccentTitle, EmptyState } from "../ui";

const FALLBACK = [IMG.events[0], IMG.events[1], IMG.events[2]];

/** Акции и скидки: карточки с фоном, заголовком и промокодом. */
export default function PromoScreen({ initial = null } = {}) {
  const sales = initial?.sales ?? [];

  return (
    <div className="it-page">
      <div className="it-container">
        <Breadcrumbs items={[{ title: "акции" }]} />
        <AccentTitle as="h1" first="Акции" second="и скидки" className="it-h--xl" />

        {sales.length === 0 ? (
          <EmptyState
            title="Акций пока нет"
            text="Но это ненадолго: следите за обновлениями, скоро появятся новые предложения."
            action={
              <Link to="/categories" className="it-btn it-btn--red">
                Перейти в меню
              </Link>
            }
          />
        ) : (
          <div className="it-sales__grid">
            {sales.map((sale, index) => {
              const image =
                mediaUrl(sale.medias ?? sale.media, "sale", "full") ||
                FALLBACK[index % FALLBACK.length];
              return (
                <Link className="it-sale-card" key={sale.id} to={`/promo/${sale.alias || sale.id}`}>
                  <img src={image} alt={sale.title} loading="lazy" />
                  <span className="it-sale-card__shade" />
                  <div className="it-sale-card__body">
                    <h3>{sale.title}</h3>
                    {(sale.promoCode || sale.code) && (
                      <span className="it-promo-code">
                        Промокод <b>{sale.promoCode || sale.code}</b>
                      </span>
                    )}
                    {sale.dateEnd && <span className="it-sale-card__date">до {eventDate(sale.dateEnd)}</span>}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
