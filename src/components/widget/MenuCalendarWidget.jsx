"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Col, Container, Row } from "react-bootstrap";
import ProductCard from "@/components/ProductCard";
import ProductModalHost from "@/components/product/ProductModalHost";
import { getCalendar } from "@/services/calendar";

const WEEKDAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
const WEEKDAYS_FULL = [
  "Понедельник",
  "Вторник",
  "Среда",
  "Четверг",
  "Пятница",
  "Суббота",
  "Воскресенье",
];

const MONTHS_GEN = [
  "января",
  "февраля",
  "марта",
  "апреля",
  "мая",
  "июня",
  "июля",
  "августа",
  "сентября",
  "октября",
  "ноября",
  "декабря",
];

const isoDate = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

/** Ближайшие 7 дней по порядку, начиная с сегодня. */
const buildDaySlots = () => {
  const today = startOfDay(new Date());
  return Array.from({ length: 7 }).map((_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() + index);
    const weekdayIndex = (date.getDay() + 6) % 7;
    return {
      label: WEEKDAYS[weekdayIndex],
      full: WEEKDAYS_FULL[weekdayIndex],
      weekdayIndex,
      date,
      iso: isoDate(date),
      isToday: index === 0,
      isTomorrow: index === 1,
      isFuture: index > 0,
    };
  });
};

const formatDayTitle = (iso) => {
  const date = new Date(`${iso}T00:00:00`);
  const full = WEEKDAYS_FULL[(date.getDay() + 6) % 7];
  return `${full}, ${date.getDate()} ${MONTHS_GEN[date.getMonth()]}`;
};

const formatChipDate = (iso) => {
  const date = new Date(`${iso}T00:00:00`);
  return `${String(date.getDate()).padStart(2, "0")}.${String(date.getMonth() + 1).padStart(2, "0")}`;
};

const minutesOfTime = (value) => {
  const match = /^(\d{1,2}):(\d{2})$/.exec(String(value || "").trim());
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
};

const Arrow = ({ direction }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path
      d={direction === "left" ? "M15 5 8 12l7 7" : "M9 5l7 7-7 7"}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const Skeleton = () => (
  <div className="mc__loading" role="status" aria-label="Загрузка меню">
    <span className="route-loading__spinner" />
  </div>
);

/** Виджет «Календарь меню» — общий для всех шаблонов. */
export default function MenuCalendarWidget({ title = null } = {}) {
  const slots = useMemo(() => buildDaySlots(), []);
  const [state, setState] = useState({ loading: true, error: false, data: null });
  const [activeDay, setActiveDay] = useState(slots[0]?.iso || null);
  const [meal, setMeal] = useState("all");
  const [now, setNow] = useState(() => new Date());
  const [product, setProduct] = useState({ show: false, loading: true, data: false });
  const daysRef = useRef(null);

  useEffect(() => {
    const start = slots[0].iso;
    const end = slots[slots.length - 1].iso;

    let cancelled = false;
    setState({ loading: true, error: false, data: null });
    getCalendar({ start, end })
      .then((data) => {
        if (!cancelled) setState({ loading: false, error: false, data });
      })
      .catch(() => {
        if (!cancelled) setState({ loading: false, error: true, data: null });
      });
    return () => {
      cancelled = true;
    };
  }, [slots]);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  const dayByIso = useMemo(() => {
    const map = new Map();
    (state.data?.days || []).forEach((day) => map.set(day.date, day));
    return map;
  }, [state.data]);

  const meals = state.data?.meals || [];

  // Если в админке ведётся публикация дней, показываем только опубликованные.
  const visibleDay = (day) => {
    if (!day) return null;
    if (state.data?.hasPublications && !day.published) return null;
    return day;
  };

  // По умолчанию: сегодня с меню, иначе ближайший будущий день с меню.
  useEffect(() => {
    if (!state.data) return;
    const withMenu = slots.filter((slot) => (visibleDay(dayByIso.get(slot.iso))?.filled || 0) > 0);
    if (!withMenu.length) {
      setActiveDay(slots[0].iso);
      return;
    }
    const current = withMenu.find((slot) => slot.iso === activeDay);
    if (current) return;
    const today = withMenu.find((slot) => slot.isToday);
    const future = withMenu.find((slot) => slot.date >= startOfDay(new Date()));
    setActiveDay((today || future || slots[0]).iso);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.data, dayByIso, slots]);

  const todayIso = isoDate(startOfDay(now));
  const activeSlot = slots.find((slot) => slot.iso === activeDay) || slots[0];
  const activeData = visibleDay(activeDay ? dayByIso.get(activeDay) : null);
  const isToday = activeSlot?.iso === todayIso;

  const mealByKey = useMemo(() => {
    const map = new Map();
    meals.forEach((item) => map.set(item.key, item));
    return map;
  }, [meals]);

  /** Сегодняшний приём пищи уже прошёл по времени? На будущие дни не влияет. */
  const isMealClosed = (mealKey) => {
    if (!isToday) return false;
    const config = mealByKey.get(mealKey);
    const minutes = minutesOfTime(config?.time);
    if (minutes === null) return false;
    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    return nowMinutes > minutes;
  };

  const dishes = useMemo(() => {
    if (!activeData) return [];
    if (meal !== "all") {
      const config = mealByKey.get(meal);
      return (activeData.meals?.[meal] || []).map((item) => ({
        ...item,
        __meal: config || null,
        __closed: isMealClosed(meal),
      }));
    }
    return meals.flatMap((config) =>
      (activeData.meals?.[config.key] || []).map((item) => ({
        ...item,
        __meal: config,
        __closed: isMealClosed(config.key),
      }))
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeData, meal, meals, mealByKey, isToday, now]);

  const closedMeals = meals.filter((item) => isMealClosed(item.key));
  const anyClosed = dishes.some((item) => item.__closed);

  const scrollDays = (direction) => {
    if (!daysRef.current) return;
    daysRef.current.scrollBy({ left: direction * 280, behavior: "smooth" });
  };

  const enrich = (item) => {
    const config = item.__meal || mealByKey.get(meal) || null;
    const dayTitle = activeSlot ? formatDayTitle(activeSlot.iso) : null;
    const mealTitle = config?.title || null;
    const time = config?.time || null;
    return {
      ...item,
      calendar: {
        date: activeSlot?.iso || null,
        day: dayTitle,
        meal: config?.key || null,
        mealTitle,
        time,
        color: config?.color || null,
      },
    };
  };

  return (
    <section className="mc">
      <Container>
        <div className="mc__head">
          <span className="mc__eyebrow">Меню по дням</span>
          <h2 className="mc__title">{title || "Календарь меню"}</h2>
        </div>

        {state.loading ? (
          <Skeleton />
        ) : state.error ? (
          <div className="mc__empty">Не удалось загрузить меню. Попробуйте обновить страницу.</div>
        ) : (
          <>
            <div className="mc__days">
              <button
                type="button"
                className="mc__arrow"
                aria-label="Предыдущие дни"
                onClick={() => scrollDays(-1)}
              >
                <Arrow direction="left" />
              </button>
              <div className="mc__days-scroll" ref={daysRef}>
                {slots.map((slot) => (
                  <button
                    key={slot.iso}
                    type="button"
                    className={[
                      "mc__day",
                      `mc__day--${slot.weekdayIndex}`,
                      slot.isToday ? "is-today" : "",
                      slot.isFuture ? "is-future" : "",
                      slot.iso === activeSlot.iso ? "is-active" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    onClick={() => {
                      setActiveDay(slot.iso);
                      setMeal("all");
                    }}
                  >
                    <b>{slot.full}</b>
                    <span>{formatChipDate(slot.iso)}</span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="mc__arrow"
                aria-label="Следующие дни"
                onClick={() => scrollDays(1)}
              >
                <Arrow direction="right" />
              </button>
            </div>

            <div className="mc__meals">
              <button
                type="button"
                className={`mc__meal${meal === "all" ? " is-active" : ""}`}
                onClick={() => setMeal("all")}
              >
                Все
              </button>
              {meals.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className={[
                    "mc__meal",
                    meal === item.key ? "is-active" : "",
                    isMealClosed(item.key) ? "is-closed" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  onClick={() => setMeal(item.key)}
                >
                  <i style={{ background: item.color }} />
                  <span>{item.title}</span>
                  {item.time ? <em>{item.time}</em> : null}
                </button>
              ))}
            </div>

            <div className="mc__section-head">
              <h3 className="mc__section-title">
                {activeSlot ? formatDayTitle(activeSlot.iso) : "Меню"}
                {meal !== "all" && mealByKey.get(meal) ? ` · ${mealByKey.get(meal).title}` : ""}
              </h3>
              <span className="mc__count">
                {dishes.length > 0
                  ? `${dishes.length} ${dishes.length === 1 ? "блюдо" : dishes.length < 5 ? "блюда" : "блюд"}`
                  : ""}
              </span>
            </div>

            {anyClosed && (
              <p className="mc__notice">
                {isToday
                  ? `Приёмы пищи, время которых уже прошло (${closedMeals
                      .map((item) => item.title)
                      .join(", ")}), нельзя заказать на сегодня — выберите другой день.`
                  : ""}
              </p>
            )}

            {dishes.length === 0 ? (
              <div className="mc__empty">
                {meal === "all"
                  ? "Меню на этот день пока не опубликовано"
                  : "В этом приёме пищи пока нет блюд"}
              </div>
            ) : (
              <Row xs={2} md={3} xl={4} className="g-3 g-sm-4 mc__grid">
                {dishes.map((item) => (
                  <Col key={`${item.__meal?.key || "meal"}-${item.id}`}>
                    <div
                      className={`mc__card-wrap${item.__closed ? " is-closed" : ""}`}
                      onClick={(event) => {
                        if (event.target.closest("button")) return;
                        if (event.target.closest("a[href]")) return;
                        setProduct({
                          show: true,
                          loading: false,
                          data: enrich(item),
                        });
                      }}
                    >
                      {item.__meal ? (
                        <span className="mc__badge" style={{ borderColor: item.__meal.color }}>
                          <i style={{ background: item.__meal.color }} />
                          {item.__meal.title}
                          {item.__meal.time ? <em>{item.__meal.time}</em> : null}
                        </span>
                      ) : null}
                      {item.__closed ? (
                        <span className="mc__closed-tag">Приём завершён</span>
                      ) : null}
                      <ProductCard data={enrich(item)} onLoad={(data) => setProduct({ show: true, loading: false, data })} />
                    </div>
                  </Col>
                ))}
              </Row>
            )}
          </>
        )}
      </Container>

      <ProductModalHost product={product} setProduct={setProduct} />
    </section>
  );
}
