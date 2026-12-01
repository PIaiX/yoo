"use client";

import { useState } from "react";
import { Link } from "react-router-dom";
import { IMG, ATMOSPHERE_TEXT, ICON } from "../lib";
import { ArrowButton, AccentTitle } from "../ui";

const SLIDES = [IMG.interior[0], IMG.interior[1], IMG.interior[2], IMG.interior[3]];

export default function Atmosphere() {
  const [index, setIndex] = useState(0);

  return (
    <section className="it-atmosphere">
      <div className="it-container">
        <div className="it-atmosphere__head">
          <AccentTitle first="Атмосфера" second={"уюта\nи комфорта"} />
          <p>{ATMOSPHERE_TEXT}</p>
          <div className="it-atmosphere__arrows">
            <ArrowButton
              direction="prev"
              onClick={() => setIndex((value) => (value + SLIDES.length - 1) % SLIDES.length)}
            />
            <ArrowButton
              direction="next"
              onClick={() => setIndex((value) => (value + 1) % SLIDES.length)}
            />
          </div>
        </div>

        <div className="it-atmosphere__grid">
          <figure className="it-atmosphere__photo it-atmosphere__photo--main">
            <img src={SLIDES[index]} alt="" />
          </figure>
          <figure className="it-atmosphere__photo">
            <img src={IMG.interior[1]} alt="" />
          </figure>
          <div className="it-atmosphere__card it-atmosphere__card--red">
            <img src={ICON.diamondFork} alt="" />
            <p>Уютное время-препровождение в кругу семьи</p>
          </div>
          <div className="it-atmosphere__card it-atmosphere__card--red it-atmosphere__card--second">
            <img src={ICON.fork} alt="" />
            <p>Тёплый интерьер — идеален для ваших деловых и семейных встреч</p>
            <Link to="/interior" className="it-atmosphere__link">
              Подробнее ›
            </Link>
          </div>
          <figure className="it-atmosphere__photo">
            <img src={IMG.interior[3]} alt="" />
          </figure>
        </div>
      </div>
    </section>
  );
}
