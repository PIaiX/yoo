"use client";

import { keyGenerator } from "@/helpers/all";

/**
 * Разбивает позиции заказа на календарные (по дням и приёмам) и обычные.
 */
export const splitCalendarItems = (items = []) => {
  const days = [];
  const regular = [];

  (Array.isArray(items) ? items : []).forEach((item) => {
    if (!item?.calendar?.date) {
      regular.push(item);
      return;
    }

    let day = days.find((entry) => entry.date === item.calendar.date);
    if (!day) {
      day = {
        date: item.calendar.date,
        title: item.calendar.day || item.calendar.date,
        meals: [],
      };
      days.push(day);
    }

    const mealKey = item.calendar.meal || "";
    let meal = day.meals.find((entry) => entry.key === mealKey);
    if (!meal) {
      meal = {
        key: mealKey,
        title: item.calendar.mealTitle || "Меню",
        time: item.calendar.time || "",
        color: item.calendar.color || "var(--main-color, #c91100)",
        items: [],
      };
      day.meals.push(meal);
    }
    meal.items.push(item);
  });

  const timeValue = (meal) => (meal.time ? meal.time : "99:99");
  days.forEach((day) => {
    day.meals.sort(
      (a, b) => timeValue(a).localeCompare(timeValue(b)) || a.title.localeCompare(b.title)
    );
  });
  days.sort((a, b) => String(a.date).localeCompare(String(b.date)));

  return { days, regular };
};

/**
 * Группированный вывод календарных товаров: день → приём пищи → позиции.
 * renderItem(item) должен вернуть карточку/строку товара.
 */
export default function CalendarGroups({
  items = [],
  renderItem,
  title = "Меню по дням",
  className = "",
}) {
  const { days } = splitCalendarItems(items);
  if (!days.length || typeof renderItem !== "function") return null;

  return (
    <div className={`cal-groups ${className}`.trim()}>
      {title ? <h6 className="cal-groups__title">{title}</h6> : null}
      {days.map((day) => (
        <div className="cal-day" key={day.date}>
          <div className="cal-day__head">
            <span className="cal-day__date">{day.title}</span>
          </div>
          {day.meals.map((meal) => (
            <div className="cal-meal" key={`${day.date}-${meal.key}`}>
              <div className="cal-meal__head">
                <span
                  className="cal-meal__dot"
                  style={{ background: meal.color || "#c91100" }}
                />
                <b>{meal.title}</b>
                {meal.time ? <small>{meal.time}</small> : null}
              </div>
              <ul className="list-unstyled mb-0">
                {meal.items.map((item) => (
                  <li key={keyGenerator(item)} className="mb-2">
                    {renderItem(item)}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
