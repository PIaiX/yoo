import { FaStar } from "react-icons/fa";
import { RATINGS } from "../lib";

/** Рейтинг от гостей: карточки площадок (статичный блок бренда). */
export default function Ratings() {
  return (
    <section className="it-ratings" id="reviews">
      <div className="it-container">
        <h2 className="it-h2">
          Рейтинг <span className="it-red">от гостей</span>
        </h2>

        <div className="it-ratings__rail">
          {RATINGS.map((item) => (
            <article className="it-rating" key={item.brand}>
              <div className="it-rating__brand">{item.brand}</div>
              <div className="it-rating__stars" aria-label="5 из 5">
                {Array.from({ length: 5 }).map((_, index) => (
                  <FaStar key={index} />
                ))}
              </div>
              <b>{item.value}</b>
              <span>{item.caption}</span>
              <a href="#reviews">Читать отзывы →</a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
