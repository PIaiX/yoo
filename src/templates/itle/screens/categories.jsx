"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FreeMode, Mousewheel } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import { productsOf } from "../lib";
import { ProductGrid } from "../ProductCard";
import { Breadcrumbs, AccentTitle, EmptyState } from "../ui";

/**
 * Страница «Меню»: липкая лента категорий на Swiper (свободная прокрутка,
 * колесо мыши, стрелки) и все блюда, сгруппированные по разделам. Клик по
 * чипсу плавно скроллит к разделу, активный чипс подсвечивается.
 * Кнопка-иконка раскрывает все категории в несколько строк.
 */
export default function CategoriesScreen({ initial = null } = {}) {
  const categories = useMemo(
    () => (initial?.menu ?? []).filter((item) => productsOf(item).length > 0),
    [initial]
  );

  const [active, setActive] = useState(categories[0]?.id ?? null);
  const [expanded, setExpanded] = useState(false);
  const [arrows, setArrows] = useState({ left: false, right: true });
  const sectionsRef = useRef({});
  const swiperRef = useRef(null);

  const swiper = () => swiperRef.current?.swiper ?? swiperRef.current;
  const activeIndex = categories.findIndex((item) => item.id === active);

  // Скролл-спай: активный чипс = последний раздел, дошедший до низа шапки.
  useEffect(() => {
    if (categories.length === 0) return undefined;

    let frame = 0;
    const update = () => {
      const offset = 220;
      let current = categories[0].id;
      for (const category of categories) {
        const node = sectionsRef.current[category.id];
        if (node && node.getBoundingClientRect().top <= offset) current = category.id;
      }
      setActive((prev) => (prev === current ? prev : current));
    };
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        update();
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [categories]);

  // Активный чипс держим в зоне видимости ленты.
  useEffect(() => {
    if (expanded || activeIndex < 0) return;
    const instance = swiper();
    if (!instance) return;
    instance.slideTo(activeIndex, 300);
  }, [activeIndex, expanded]);

  const updateArrows = useCallback(() => {
    const instance = swiper();
    if (!instance) return;
    setArrows({ left: !instance.isBeginning, right: !instance.isEnd });
  }, []);

  useEffect(() => {
    if (expanded) return undefined;
    const instance = swiper();
    if (!instance) return undefined;
    updateArrows();
    instance.on("slideChange", updateArrows);
    return () => instance.off("slideChange", updateArrows);
  }, [expanded, updateArrows, categories]);

  const scrollNav = (direction) => {
    const instance = swiper();
    if (!instance) return;
    if (direction < 0) instance.slidePrev();
    else instance.slideNext();
  };

  const goTo = useCallback((id) => {
    const node = sectionsRef.current[id];
    if (!node) return;
    const top = node.getBoundingClientRect().top + window.scrollY - 190;
    window.scrollTo({ top, behavior: "smooth" });
    setActive(id);
  }, []);

  return (
    <div className="it-page it-menu-page">
      <div className="it-container">
        <Breadcrumbs items={[{ title: "меню" }]} />
        <div className="it-menu-page__head">
          <AccentTitle as="h1" first="Наше" second="меню" className="it-h--xl" />
        </div>
      </div>

      {categories.length === 0 ? (
        <div className="it-container">
          <EmptyState
            title="Меню скоро появится"
            text="Блюда уже загружаются. Загляните чуть позже или выберите доставку."
            action={
              <Link to="/" className="it-btn it-btn--red">
                На главную
              </Link>
            }
          />
        </div>
      ) : (
        <>
          <div className={`it-menu-nav${expanded ? " is-expanded" : ""}`}>
            <div className="it-container">
              <div className="it-menu-nav__row">
                <button
                  type="button"
                  className="it-menu-nav__arrow"
                  aria-label="Прокрутить категории назад"
                  onClick={() => scrollNav(-1)}
                  disabled={expanded || !arrows.left}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M14.5 5.5 8 12l6.5 6.5" />
                  </svg>
                </button>

                {expanded ? (
                  <div className="it-menu-nav__grid" role="tablist" aria-label="Категории меню">
                    {categories.map((category) => (
                      <button
                        key={category.id}
                        type="button"
                        role="tab"
                        aria-selected={active === category.id}
                        className={`it-menu-nav__chip${active === category.id ? " is-active" : ""}`}
                        onClick={() => goTo(category.id)}
                      >
                        {category.title}
                      </button>
                    ))}
                  </div>
                ) : (
                  <Swiper
                    ref={swiperRef}
                    modules={[FreeMode, Mousewheel]}
                    slidesPerView="auto"
                    spaceBetween={10}
                    freeMode={{ enabled: true, sticky: true }}
                    mousewheel={{ forceToAxis: true }}
                    watchSlidesProgress
                    className="it-menu-nav__slider"
                  >
                    {categories.map((category) => (
                      <SwiperSlide key={category.id} className="it-menu-nav__slide">
                        <button
                          type="button"
                          aria-selected={active === category.id}
                          className={`it-menu-nav__chip${active === category.id ? " is-active" : ""}`}
                          onClick={() => goTo(category.id)}
                        >
                          {category.title}
                        </button>
                      </SwiperSlide>
                    ))}
                  </Swiper>
                )}

                <button
                  type="button"
                  className="it-menu-nav__arrow"
                  aria-label="Прокрутить категории вперёд"
                  onClick={() => scrollNav(1)}
                  disabled={expanded || !arrows.right}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M9.5 5.5 16 12l-6.5 6.5" />
                  </svg>
                </button>

                <button
                  type="button"
                  className="it-menu-nav__expand"
                  onClick={() => setExpanded((value) => !value)}
                  aria-expanded={expanded}
                  aria-label={expanded ? "Свернуть категории" : "Раскрыть все категории"}
                  title={expanded ? "Свернуть категории" : "Все категории"}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    {expanded ? (
                      <path d="M5.5 15 12 8.5 18.5 15" />
                    ) : (
                      <path d="M5.5 9 12 15.5 18.5 9" />
                    )}
                  </svg>
                </button>
              </div>
            </div>
          </div>

          <div className="it-container">
            <div className="it-menu-sections">
              {categories.map((category) => (
                <section
                  key={category.id}
                  id={`menu-cat-${category.id}`}
                  className="it-menu-section"
                  ref={(node) => {
                    sectionsRef.current[category.id] = node;
                  }}
                >
                  <div className="it-menu-section__head">
                    <h2 className="it-h it-h--lg">{category.title}</h2>
                    <Link className="it-more" to={`/category/${category.alias || category.id}`}>
                      Раздел целиком <i>›</i>
                    </Link>
                  </div>
                  <ProductGrid category={category} />
                </section>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
