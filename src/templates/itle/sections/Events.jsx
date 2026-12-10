"use client";

import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { IMG, eventDate, mediaUrl } from "../lib";
import { ArrowButton, AccentTitle } from "../ui";

/** События: блоги конструктора. Каждая карточка ведёт на /blog/:id. */
export default function Events({ items = [], title, desc } = {}) {
  const [offset, setOffset] = useState(0);

  const list = useMemo(() => {
    const source = (items ?? []).filter(Boolean);
    if (source.length > 0) {
      return source.map((item, index) => ({
        id: item.id,
        title: item.title,
        date: eventDate(item.createdAt || item.date || item.publishedAt),
        image:
          mediaUrl(item.media ?? item.medias, "blog", "full") ||
          IMG.events[index % IMG.events.length],
        text: item.description || item.desc || null,
      }));
    }
    return [
      {
        id: null,
        title: "Детский кулинарный мастер класс по приготовлению фирменного бургера",
        date: "9 февраля",
        image: IMG.events[0],
      },
      {
        id: null,
        title: "ИТЛЕ получила премию «Халяльный бренд года»",
        date: "20 ноября",
        image: IMG.events[1],
      },
      {
        id: null,
        title: "Президент Татарстана посетил фабрику ИТЛЕ Kitchen",
        date: "20 ноября",
        image: IMG.events[2],
      },
    ];
  }, [items]);

  const visible = list.slice(offset, offset + 3);
  const canPrev = offset > 0;
  const canNext = offset + 3 < list.length;

  return (
    <section className="it-events">
      <div className="it-container">
        <div className="it-events__head">
          <AccentTitle second="События" />
          <div className="it-events__arrows">
            <ArrowButton direction="prev" disabled={!canPrev} onClick={() => setOffset((v) => Math.max(0, v - 3))} />
            <ArrowButton direction="next" disabled={!canNext} onClick={() => setOffset((v) => v + 3)} />
          </div>
        </div>

        <ul className="it-events__grid">
          {visible.map((item, index) => {
            const content = (
              <>
                <img src={item.image} alt="" />
                <span className="it-event-card__mark" />
                <span className="it-event-card__body">
                  <b>{item.title}</b>
                  {item.date && <i>{item.date}</i>}
                </span>
              </>
            );
            return (
              <li key={item.id ?? index} className="it-event-card">
                {item.id ? <Link to={`/blog/${item.alias || item.id}`}>{content}</Link> : <div>{content}</div>}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
