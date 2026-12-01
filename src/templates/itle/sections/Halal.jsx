"use client";

import { Link } from "react-router-dom";
import { IMG, ICON, HALAL_STATS, FEATURES, HALAL_PRINCIPLES } from "../lib";

export default function Halal({ desc } = {}) {
  const lead = desc || "В своей деятельности мы придерживаемся принципа Халаль 360° – принцип, сформированный на основе честности, справедливости и халяльных ценностей.";

  return (
    <section className="it-halal">
      <div className="it-container">
        <div className="it-halal__grid">
          <div className="it-halal__collage">
            <figure className="it-diamond it-diamond--1">
              <img src={IMG.halalCollage} alt="" />
            </figure>
            <figure className="it-diamond it-diamond--2">
              <img src={IMG.interior[1]} alt="" />
            </figure>
            <figure className="it-diamond it-diamond--3">
              <img src={IMG.halalFood} alt="" />
            </figure>
            <span className="it-halal__badge">
              <img src={ICON.diamondHalal} alt="Halal 360°" />
            </span>
          </div>

          <div className="it-halal__body">
            <h2 className="it-h it-h--lg">
              <span className="it-red">HALAL 360°,</span> на всех этапах
            </h2>
            <p className="it-halal__lead">{lead}</p>

            <ul className="it-halal__stats">
              {HALAL_STATS.map((item) => (
                <li key={item.label}>
                  <span>{item.label}</span>
                  <b className="it-h">{item.value}</b>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <ul className="it-features">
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

        <div className="it-halal__two">
          <div className="it-halal__text">
            <h2 className="it-h it-h--lg">
              <span className="it-red">Халяль 360°</span> На всех этапах
            </h2>
            {HALAL_PRINCIPLES.map((text) => (
              <p key={text.slice(0, 24)}>{text}</p>
            ))}
            <div className="it-halal__actions">
              <Link className="it-btn it-btn--red" to="/categories">
                Заказать доставку
              </Link>
              <a className="it-btn it-btn--outline" href="tel:+78432023320">
                Забронировать стол
              </a>
            </div>
          </div>
          <figure className="it-diamond it-diamond--big">
            <img src={IMG.halal360} alt="" />
          </figure>
        </div>
      </div>
    </section>
  );
}
