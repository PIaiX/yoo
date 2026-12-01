"use client";

import { RATINGS } from "../lib";
import { AccentTitle } from "../ui";

const Star = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="m12 3 2.7 5.9 6.3.7-4.7 4.3 1.3 6.3L12 17l-5.6 3.2 1.3-6.3L3 9.6l6.3-.7Z" />
  </svg>
);

/** Рейтинги с площадок: статичный соц-пруф из макета. */
export default function Ratings() {
  return (
    <section className="it-ratings">
      <div className="it-container">
        <AccentTitle first="Рейтинг" second="от гостей" />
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
    </section>
  );
}
