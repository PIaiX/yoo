"use client";

import { RATINGS } from "../lib";
import { Breadcrumbs, AccentTitle } from "../ui";

const Star = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="m12 3 2.7 5.9 6.3.7-4.7 4.3 1.3 6.3L12 17l-5.6 3.2 1.3-6.3L3 9.6l6.3-.7Z" />
  </svg>
);

const PLATFORMS = [
  { name: "Яндекс Карты", rating: "5,0", count: "4837 отзывов", href: "https://yandex.ru/maps" },
  { name: "2ГИС", rating: "3,6", count: "140 отзывов", href: "https://2gis.ru" },
  { name: "Google", rating: "4,8", count: "217 отзывов", href: "https://google.com/maps" },
];

/** Отзывы гостей: агрегаторы + рейтинги. Отзывы живут на внешних площадках. */
export default function ReviewsScreen() {
  return (
    <div className="it-page">
      <div className="it-container">
        <Breadcrumbs items={[{ title: "отзывы" }]} />
        <AccentTitle as="h1" first="Отзывы" second="гостей" className="it-h--xl" />

        <div className="it-reviews">
          <div className="it-review-box">
            <div className="it-review-box__head">
              <b>ИТЛЕ на картах</b>
              <span className="it-muted">Яндекс Карты</span>
            </div>
            <div className="it-review-box__score">
              <strong>5,0</strong>
              <span className="it-ratings__stars">
                {[0, 1, 2, 3, 4].map((star) => (
                  <Star key={star} />
                ))}
              </span>
            </div>
            <p className="it-muted">4837 отзывов · 11138 оценок</p>
            <div className="it-review-box__actions">
              <a className="it-btn it-btn--red" href="https://yandex.ru/maps" target="_blank" rel="noreferrer">
                Оставить отзыв
              </a>
              <a className="it-btn it-btn--outline" href="https://yandex.ru/maps" target="_blank" rel="noreferrer">
                Все отзывы
              </a>
            </div>
          </div>

          <div className="it-review-box">
            <div className="it-review-box__head">
              <b>Площадки</b>
            </div>
            <div className="it-review-list">
              {PLATFORMS.map((platform) => (
                <a
                  className="it-review it-review--link"
                  key={platform.name}
                  href={platform.href}
                  target="_blank"
                  rel="noreferrer"
                >
                  <b>{platform.name}</b>
                  <span className="it-review__stars">★★★★★</span>
                  <p>
                    {platform.rating} · {platform.count}
                  </p>
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="it-ratings">
          <ul className="it-ratings__grid">
            {RATINGS.map((item, index) => (
              <li key={item.brand} className={index === 2 ? "is-active" : ""}>
                <b className="it-ratings__brand">{item.brand}</b>
                <span className="it-ratings__stars">
                  {[0, 1, 2, 3, 4].map((star) => (
                    <Star key={star} />
                  ))}
                </span>
                <strong>{item.value}</strong>
                <i>положительных отзывов</i>
                <a href={item.href} target="_blank" rel="noreferrer">
                  Читать отзывы ›
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
