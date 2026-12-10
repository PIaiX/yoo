"use client";

import { Link } from "react-router-dom";
import { eventDate, mediaUrl, IMG } from "../lib";
import { Breadcrumbs, AccentTitle, EmptyState } from "../ui";

const FALLBACK = [IMG.events[0], IMG.events[1], IMG.events[2]];

/** События и новости сети (блоги конструктора). */
export default function BlogsScreen({ initial = null } = {}) {
  const items = initial?.blogs ?? initial?.items ?? [];

  return (
    <div className="it-page it-events-page">
      <div className="it-container">
        <Breadcrumbs items={[{ title: "события" }]} />
        <AccentTitle as="h1" first="События" className="it-h--xl" />

        {items.length === 0 ? (
          <EmptyState
            title="Событий пока нет"
            text="Скоро здесь появятся новости и анонсы стейк-кафе ИТЛЕ."
            action={
              <Link to="/" className="it-btn it-btn--red">
                На главную
              </Link>
            }
          />
        ) : (
          <ul className="it-events__grid">
            {items.map((item, index) => (
              <li key={item.id} className="it-event-card">
                <Link to={`/blog/${item.alias || item.id}`}>
                  <img
                    src={mediaUrl(item.media ?? item.medias, "blog", "full") || FALLBACK[index % FALLBACK.length]}
                    alt={item.title}
                    loading="lazy"
                  />
                  <span className="it-event-card__mark" />
                  <span className="it-event-card__body">
                    <b>{item.title}</b>
                    {eventDate(item.createdAt || item.date) && (
                      <i>{eventDate(item.createdAt || item.date)}</i>
                    )}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
