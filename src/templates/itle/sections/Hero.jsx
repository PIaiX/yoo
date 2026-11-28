import { useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { mediaUrl, phoneHref, IMG, ICON } from "../lib";

/**
 * Hero по макету: крупное фото справа, заголовок капсом слева,
 * красная кнопка брони и outline-кнопка доставки.
 * Бейджи и стрелка — DOM, а не часть фотографии.
 */
export default function Hero({ title, desc, media, btnText, btnLink }) {
  const affiliate = useSelector((state) => state.affiliate.active);
  const image = mediaUrl(media, "all/web/hello") || IMG.hero;
  const tel = phoneHref(affiliate?.phone);
  const slides = [image, IMG.menuClassic, IMG.atmosphere[0], IMG.atmosphere[1]];
  const [slide, setSlide] = useState(0);
  const nextSlide = () => setSlide((current) => (current + 1) % slides.length);

  return (
    <section className="it-hero">
      <div className="it-hero__media">
        <img src={slides[slide]} alt={title || "ИТЛЕ — стейк-кафе"} />
      </div>
      <div className="it-hero__shade" aria-hidden="true" />

      <div className="it-container it-hero__inner">
        <div className="it-hero__content">
          <p className="it-hero__eyebrow">
            <span />
            Халяль 360°
          </p>
          <h1 className="it-hero__title">
            {title ||
              "Сочные стейки и бургеры, приготовленные на угольном гриле"}
          </h1>
          {desc && <p className="it-hero__desc">{desc}</p>}

          <div className="it-hero__actions">
            <a className="it-btn it-btn--red" href={tel || "/contact"}>
              {btnText || "Забронировать стол"}
            </a>
            <Link className="it-btn it-btn--ghost" to={btnLink || "/categories"}>
              Заказать доставку
            </Link>
          </div>
        </div>

        <div className="it-hero__badges">
          <div className="it-hero__badge">
            <span className="it-hero__badge-icon">
              <img src={ICON.diamondHalal} alt="" />
            </span>
            <span>
              Халяль
              <br />
              кухня
            </span>
          </div>
          <div className="it-hero__badge">
            <span className="it-hero__badge-icon">
              <img src={ICON.fire} alt="" />
            </span>
            <span>
              Готовим
              <br />
              на открытом огне
            </span>
          </div>
          <div className="it-hero__badge">
            <span className="it-hero__badge-icon">
              <img src={ICON.fork} alt="" />
            </span>
            <span>
              Бизнес-ланч
              <br />
              от 550 ₽
            </span>
          </div>
        </div>

        <button
          type="button"
          className="it-hero__arrow"
          aria-label="Следующий слайд"
          onClick={nextSlide}
        >
          →
        </button>
      </div>

      <div className="it-hero__dots" aria-label="Слайды">
        {slides.map((_, index) => (
          <button
            type="button"
            key={index}
            className={index === slide ? "is-active" : ""}
            aria-label={`Слайд ${index + 1}`}
            aria-current={index === slide}
            onClick={() => setSlide(index)}
          />
        ))}
      </div>
    </section>
  );
}
