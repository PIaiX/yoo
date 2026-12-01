"use client";

import { Link } from "react-router-dom";
import { IMG, FEATURES, HALAL_TEXT, HALAL_LEAD } from "../lib";
import Venues from "../sections/Venues";
import { Breadcrumbs, AccentTitle } from "../ui";

/** Страница «О проекте» (/info): история бренда, принципы, цифры. */
export default function AboutScreen() {
  return (
    <div className="it-page">
      <div className="it-container">
        <Breadcrumbs items={[{ title: "о проекте" }]} />
        <AccentTitle as="h1" first="ИТЛЕ" second="— стейк-кафе для всей семьи" className="it-h--lg" />

        <div className="it-about">
          <div className="it-about__text">
            <p className="it-about__lead">{HALAL_LEAD}</p>
            {HALAL_TEXT.map((text) => (
              <p key={text.slice(0, 20)}>{text}</p>
            ))}
            <div className="it-halal__actions">
              <Link className="it-btn it-btn--red" to="/categories">
                Смотреть меню
              </Link>
              <Link className="it-btn it-btn--outline" to="/venues">
                Наши адреса
              </Link>
            </div>
          </div>
          <figure className="it-about__media">
            <img src={IMG.heroFood} alt="" />
          </figure>
        </div>

        <ul className="it-features it-features--about">
          {FEATURES.map((item) => (
            <li key={item.title}>
              <img src={item.icon} alt="" />
              <span>
                <b>{item.title}</b>
                {item.text && <i>{item.text}</i>}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <Venues />
    </div>
  );
}
