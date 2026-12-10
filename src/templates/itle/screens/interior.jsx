"use client";

import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { IMG, affiliateAddress, affiliateCity, phoneHref } from "../lib";
import { INTERIOR_GALLERY } from "../lib";
import Events from "../sections/Events";
import { Breadcrumbs, AccentTitle } from "../ui";

/** Уникальная страница «Интерьер»: атмосфера + заведения + галерея. */
export default function InteriorScreen() {
  const items = useSelector((state) => state.affiliate.items ?? []);
  const city = useSelector((state) => state.affiliate.city);
  const venues = (items ?? []).filter(Boolean).slice(0, 2);

  return (
    <div className="it-page">
      <div className="it-container">
        <Breadcrumbs items={[{ title: "интерьер" }]} />
        <AccentTitle
          as="h1"
          first="ИТЛЕ — это атмосфера"
          second="безопасности, спокойствия, тёплого семейного очага и уюта"
          className="it-h--lg"
        />
        <p className="it-interior__lead">Посмотрите наши заведения</p>

        <div className="it-interior__venues">
          {(venues.length > 0 ? venues : [null, null]).map((affiliate, index) => {
            const address = affiliateAddress(affiliate);
            return (
              <Link
                className="it-interior-card"
                key={affiliate?.id ?? index}
                to={affiliate?.id ? `/venues/${affiliate.alias || affiliate.id}` : "/venues"}
              >
                <img src={IMG.interior[index % IMG.interior.length]} alt="" />
                <span className="it-interior-card__shade" />
                <div className="it-interior-card__body">
                  <span>
                    {[affiliateCity(affiliate) || city?.title || "Казань", address || "Меридианная, дом 1"]
                      .filter(Boolean)
                      .join(", ")}
                  </span>
                  <h3>
                    Стейк-кафе
                    <i>
                      {index === 0
                        ? "на Меридианной"
                        : index === 1
                          ? "на Спартаковской"
                          : "на Московском"}
                    </i>
                  </h3>
                </div>
              </Link>
            );
          })}
        </div>

        <div className="it-gallery">
          {INTERIOR_GALLERY.map((src, index) => (
            <img key={`${src}-${index}`} src={src} alt="" loading="lazy" />
          ))}
        </div>

        <div className="it-contact-links">
          <a className="it-btn it-btn--red" href="tel:+78432023320">
            Забронировать стол
          </a>
          <a className="it-btn it-btn--outline" href={phoneHref(["+78432023320"])}>
            Позвонить
          </a>
        </div>
      </div>

      <Events />
    </div>
  );
}
