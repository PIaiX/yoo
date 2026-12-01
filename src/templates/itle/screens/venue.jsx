"use client";

import { Link } from "react-router-dom";
import {
  IMG,
  affiliateAddress,
  affiliateCity,
  affiliateWork,
  phoneHref,
  toPhoneText,
  weekHours,
} from "../lib";
import { Breadcrumbs, AccentTitle } from "../ui";

const CartIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M3 4h2.2l2.1 10.2a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.6L20 7H6" />
    <circle cx="9.5" cy="20" r="1.4" />
    <circle cx="17.5" cy="20" r="1.4" />
  </svg>
);

/** Страница заведения: hero с фото, адрес/часы, интерьер, меню. */
export default function VenueScreen({ venue = null } = {}) {
  if (!venue) {
    return (
      <div className="it-page">
        <div className="it-container">
          <Breadcrumbs items={[{ title: "адреса", to: "/venues" }, { title: "заведение" }]} />
          <AccentTitle as="h1" first="Заведение" second="не найдено" />
          <Link className="it-btn it-btn--red" to="/venues">
            Все адреса
          </Link>
        </div>
      </div>
    );
  }

  const tel = phoneHref(venue?.phone);
  const schedule = affiliateWork(venue);
  const title = affiliateAddress(venue) || "Стейк-кафе";
  const coords = venue?.options?.coordinates;
  const lon = coords?.lon ?? coords?.lng ?? null;
  const lat = coords?.lat ?? null;
  const mapSrc =
    lat && lon
      ? `https://yandex.ru/map-widget/v1/?ll=${lon}%2C${lat}&z=16&theme=dark&scroll=false`
      : null;

  return (
    <div className="it-page">
      <div className="it-venue-page__hero">
        <img src={IMG.interior[0]} alt="" />
        <span className="it-venue-page__shade" />
        <div className="it-venue-page__body">
          <Breadcrumbs
            items={[
              { title: "интерьер", to: "/interior" },
              { title: `стейк-кафе ${title.toLowerCase()}` },
            ]}
          />
          <AccentTitle as="h1" first="Стейк-кафе" second={title} className="it-h--lg" />
          <p>
            {venue?.desc ||
              "Пространство ресторана разделено на два зала. Большие панорамные окна — яркий акцент обоих залов. Интерьер создаёт атмосферу спокойного отдыха и позволяет насладиться мясными хитами лучших кухонь мира."}
          </p>
          <div className="it-venue-page__actions">
            <a className="it-btn it-btn--red" href={tel || "tel:+78432023320"}>
              Забронировать стол
            </a>
            <Link className="it-btn it-btn--outline" to="/delivery">
              Доставка <CartIcon />
            </Link>
          </div>
        </div>
      </div>

      <div className="it-container">
        <div className="it-address-card it-venue-page__info">
          <div className="it-address-card__body">
            <a className="it-address-card__phone" href={tel || "tel:+78432023320"}>
              {toPhoneText(venue?.phone) || "+7 (843) 202-33-20"}
            </a>
            <h2 className="it-address-card__title">
              {[affiliateCity(venue) || "Казань", title].filter(Boolean).join(", ")}
            </h2>
            <p className="it-muted">{weekHours(venue?.options?.work) || "Ежедневно с 11:00 до 00:00"}</p>
            {schedule.length > 0 && (
              <div className="it-week">
                {schedule.map((day) => (
                  <span key={day.label}>
                    <b>{day.label}</b>
                    {day.closed ? "—" : `${day.start}\n${day.end}`}
                  </span>
                ))}
              </div>
            )}
          </div>
          <div className="it-address-card__map">
            {mapSrc && (
              <iframe
                className="it-address-card__map-frame"
                src={mapSrc}
                title="Карта заведения"
                loading="lazy"
              />
            )}
            <span className="it-address-card__pin" />
          </div>
        </div>
      </div>
    </div>
  );
}
