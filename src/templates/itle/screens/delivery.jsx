"use client";

import { Link } from "react-router-dom";
import { DELIVERY_CARDS } from "../lib";
import Venues from "../sections/Venues";
import { Breadcrumbs, AccentTitle } from "../ui";

/** Доставка и оплата: условия из макета + документ из админки, если он задан. */
export default function DeliveryScreen({ initial = null } = {}) {
  const document = initial?.document ?? null;
  const content = document?.content || null;

  return (
    <div className="it-page">
      <div className="it-container">
        <Breadcrumbs items={[{ title: "доставка и оплата" }]} />
        <AccentTitle as="h1" first="Доставка" second="и оплата" className="it-h--xl" />

        <div className="it-delivery__grid">
          {DELIVERY_CARDS.map((card) => (
            <article className="it-delivery-card" key={card.title}>
              <img src={card.icon} alt="" />
              <h3>{card.title}</h3>
              <p>{card.text}</p>
            </article>
          ))}
        </div>

        {content && (
          <div
            className="it-article__body it-doc"
            dangerouslySetInnerHTML={{ __html: content }}
          />
        )}

        <div className="it-contact-links">
          <Link className="it-btn it-btn--red" to="/categories">
            Перейти в меню
          </Link>
          <Link className="it-btn it-btn--outline" to="/venues">
            Адреса самовывоза
          </Link>
        </div>
      </div>

      <Venues />
    </div>
  );
}
