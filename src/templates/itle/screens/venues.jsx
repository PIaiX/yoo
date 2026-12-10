"use client";

import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  ICON,
  IMG,
  affiliateAddress,
  affiliateCity,
  affiliateWork,
  phoneHref,
  toPhoneText,
  weekHours,
} from "../lib";
import { Breadcrumbs, AccentTitle } from "../ui";

const PhoneIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M6.6 3.5h3l1.5 4-2 1.4a12.8 12.8 0 0 0 6 6l1.4-2 4 1.5v3a1.6 1.6 0 0 1-1.8 1.6C11.6 18.3 5.7 12.4 5 5.3a1.6 1.6 0 0 1 1.6-1.8Z" />
  </svg>
);

/** Адреса заведений: карточки с картой, телефоном, режимом работы филиала. */
export default function VenuesScreen() {
  const items = useSelector((state) => state.affiliate.items ?? []);
  const city = useSelector((state) => state.affiliate.city);
  const [today, setToday] = useState(-1);

  useEffect(() => {
    setToday((new Date().getDay() + 6) % 7);
  }, []);

  const list = (items ?? []).filter(Boolean);

  return (
    <div className="it-page">
      <div className="it-container">
        <Breadcrumbs items={[{ title: "адреса" }]} />
        <AccentTitle as="h1" first="Наши" second="стейк-кафе" className="it-h--xl" />

        <div className="it-addresses">
          {(list.length > 0 ? list : [null]).map((affiliate, index) => {
            const schedule = affiliateWork(affiliate);
            const tel = phoneHref(affiliate?.phone);
            const coords = affiliate?.options?.coordinates;
            const lon = coords?.lon ?? coords?.lng ?? null;
            const lat = coords?.lat ?? null;
            const mapSrc =
              lat && lon
                ? `https://yandex.ru/map-widget/v1/?ll=${lon}%2C${lat}&z=16&theme=dark&scroll=false`
                : null;
            return (
              <article className="it-address-card" key={affiliate?.id ?? index}>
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
                <div className="it-address-card__body">
                  <a
                    className="it-address-card__phone"
                    href={tel || "tel:+78432023320"}
                  >
                    <PhoneIcon />
                    {toPhoneText(affiliate?.phone) || "+7 (843) 202-33-20"}
                  </a>
                  <h2 className="it-address-card__title">
                    {affiliateAddress(affiliate) || "Меридианная, дом 1"}
                  </h2>
                  <p className="it-muted">
                    {[affiliateCity(affiliate) || city?.title || "Казань", weekHours(affiliate?.options?.work)]
                      .filter(Boolean)
                      .join(" · ") || "Казань · ежедневно с 11:00 до 00:00"}
                  </p>

                  {schedule.length > 0 && (
                    <div className="it-week">
                      {schedule.map((day, dayIndex) => (
                        <span key={day.label} className={dayIndex === today ? "is-today" : ""}>
                          <b>{day.label}</b>
                          {day.closed ? "—" : `${day.start}\n${day.end}`}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="it-address-card__actions">
                    <a
                      className="it-btn it-btn--red"
                      href={tel || "tel:+78432023320"}
                    >
                      Забронировать стол
                    </a>
                    <Link
                      className="it-btn it-btn--outline"
                      to={affiliate?.id ? `/venues/${affiliate.alias || affiliate.id}` : "/venues"}
                    >
                      Смотреть интерьер
                    </Link>
                    <a
                      className="it-btn it-btn--outline"
                      href={`https://yandex.ru/maps/?text=${encodeURIComponent(
                        `${affiliateCity(affiliate) || "Казань"} ${affiliateAddress(affiliate) || ""}`
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Продолжить маршрут на карте
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
