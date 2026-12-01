"use client";

import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { mediaUrl, IMG, ICON } from "../lib";
import { ArrowButton } from "../ui";

const DEFAULT_SLIDES = [
  {
    tag: "Кухня",
    title: "Сочные стейки и бургеры, приготовленные на угольном гриле",
    text: "Идеальное место для людей, которые любят мясо, ценят вкус стейков и бургеров на настоящих углях",
    image: IMG.heroFood,
  },
  {
    tag: "Бар",
    title: "Авторские коктейли и лимонады к вашему стейку",
    text: "Барная карта на любой вкус: классика, авторские миксы и безалкогольные лимонады",
    image: IMG.interior[3],
  },
  {
    tag: "Банкеты",
    title: "Проведите праздник в стейк-кафе ИТЛЕ",
    text: "Банкетные залы, детские праздники и корпоративы под ключ",
    image: IMG.interior[2],
  },
];

const FEATURES = [
  { icon: ICON.diamondHalal, title: "Халяль", text: "кухня" },
  { icon: ICON.fire, title: "Готовим", text: "на открытом огне" },
  { icon: ICON.fork, title: "Бизнес-ланч", text: "от 550 ₽" },
];

export default function Hero({ items = [], title, desc, media } = {}) {
  const slides = useMemo(() => {
    const fromWidgets = (items ?? [])
      .filter((item) => item && (item.media || item.title))
      .map((item, index) => ({
        tag: item?.options?.tag || DEFAULT_SLIDES[index % DEFAULT_SLIDES.length].tag,
        title: item?.title || DEFAULT_SLIDES[index % DEFAULT_SLIDES.length].title,
        text: item?.desc || item?.description || DEFAULT_SLIDES[index % DEFAULT_SLIDES.length].text,
        image:
          mediaUrl(item?.media ?? item?.medias, "banner", "full") ||
          DEFAULT_SLIDES[index % DEFAULT_SLIDES.length].image,
      }));

    if (fromWidgets.length > 0) return fromWidgets;

    return [
      {
        ...DEFAULT_SLIDES[0],
        title: title || DEFAULT_SLIDES[0].title,
        text: desc || DEFAULT_SLIDES[0].text,
        image: mediaUrl(media, "banner", "full") || IMG.heroFood,
      },
      ...DEFAULT_SLIDES.slice(1),
    ];
  }, [items, title, desc, media]);

  const [index, setIndex] = useState(0);
  const slide = slides[index % slides.length] || slides[0];

  const go = (step) => {
    setIndex((value) => (value + step + slides.length) % slides.length);
  };

  return (
    <section className="it-hero">
      <div className="it-hero__media">
        <img src={slide.image} alt="" />
        <div className="it-hero__shade" />
      </div>

      <div className="it-container it-hero__inner">
        <div className="it-hero__content">
          <span className="it-tag">{slide.tag}</span>
          <h1 className="it-hero__title">{slide.title}</h1>

          <div className="it-hero__actions">
            <a className="it-btn it-btn--red it-btn--lg" href="tel:+78432023320">
              Забронировать стол
            </a>
            <Link className="it-btn it-btn--outline it-btn--lg" to="/categories">
              Заказать доставку
            </Link>
          </div>
        </div>

        <ul className="it-hero__features">
          {FEATURES.map((item) => (
            <li key={item.title}>
              <img src={item.icon} alt="" />
              <span>
                <b>{item.title}</b>
                <i>{item.text}</i>
              </span>
            </li>
          ))}
        </ul>

        <div className="it-hero__nav">
          <ArrowButton direction="prev" onClick={() => go(-1)} />
          <ArrowButton direction="next" onClick={() => go(1)} />
          <div className="it-hero__dots">
            {slides.map((item, dotIndex) => (
              <button
                key={`${item.tag}-${dotIndex}`}
                type="button"
                className={dotIndex === index ? "is-active" : ""}
                onClick={() => setIndex(dotIndex)}
                aria-label={item.tag}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
