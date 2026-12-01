"use client";

import { Link } from "react-router-dom";
import { IMG, HALAL_LEAD, HALAL_TEXT } from "../lib";

/** Две чередующиеся секции «HALAL ЕДА — это осознанный выбор» / «Халяль 360°». */
export default function HalalFood() {
  return (
    <section className="it-halalfood">
      <div className="it-container">
        <div className="it-halalfood__row">
          <figure className="it-diamond it-diamond--food">
            <img src={IMG.halalFood} alt="" />
          </figure>
          <div className="it-halalfood__body">
            <h2 className="it-h it-h--lg">
              <span className="it-red">HALAL ЕДА</span> — это осознанный выбор
            </h2>
            <p>{HALAL_LEAD}</p>
            {HALAL_TEXT.map((text) => (
              <p key={text.slice(0, 20)}>{text}</p>
            ))}
            <div className="it-halalfood__actions">
              <Link className="it-btn it-btn--red" to="/categories">
                Заказать доставку
              </Link>
              <a className="it-btn it-btn--outline" href="tel:+78432023320">
                Забронировать стол
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
