"use client";

import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  IMG,
  affiliateAddress,
  affiliateCity,
  phoneHref,
  toPhoneText,
  weekHours,
} from "../lib";

const CartIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M3 4h2.2l2.1 10.2a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.6L20 7H6" />
    <circle cx="9.5" cy="20" r="1.4" />
    <circle cx="17.5" cy="20" r="1.4" />
  </svg>
);

/**
 * «Приходите в наши стейк-кафе» — филиалы из конструктора.
 * Используется на главной, контактах, доставке и 404.
 */
export default function Venues({ title = "Приходите в наши стейк-кафе", limit = 2 } = {}) {
  const items = useSelector((state) => state.affiliate.items ?? []);
  const city = useSelector((state) => state.affiliate.city);
  const list = (items ?? []).filter(Boolean).slice(0, limit);

  return (
    <section className="it-venues">
      <div className="it-container">
        <div className="it-venues__grid">
          <div className="it-venues__head">
            <h2 className="it-h it-h--lg">
              <span className="it-red">Приходите</span>
              <br />в наши
              <br />стейк-кафе
            </h2>
            <Link className="it-more" to="/venues">
              Все адреса <i>›</i>
            </Link>
          </div>

          <div className="it-venues__list">
            {(list.length > 0 ? list : [null, null]).map((affiliate, index) => {
              const tel = phoneHref(affiliate?.phone);
              const address = affiliateAddress(affiliate);
              const cityTitle = affiliateCity(affiliate) || city?.title || "Казань";
              return (
                <article className="it-venue" key={affiliate?.id ?? index}>
                  <figure className="it-venue__photo">
                    <img src={IMG.venues[index % IMG.venues.length]} alt="" />
                  </figure>
                  <div className="it-venue__body">
                    <a className="it-venue__phone" href={tel || "tel:+78432023320"}>
                      {toPhoneText(affiliate?.phone) || "+7 (843) 202-33-20"}
                    </a>
                    <p className="it-venue__address">
                      {cityTitle}
                      {address ? `, ${address}` : ", Меридианная, дом 1"}
                    </p>
                    <p className="it-venue__hours">
                      {weekHours(affiliate?.options?.work) || "Ежедневно с 11:00 до 00:00"}
                    </p>
                    <div className="it-venue__actions">
                      <a className="it-btn it-btn--red" href={tel || "tel:+78432023320"}>
                        Забронировать стол
                      </a>
                      <Link className="it-btn it-btn--outline" to="/delivery">
                        Доставка <CartIcon />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
