"use client";

import { Link } from "react-router-dom";
import { eventDate, mediaUrl } from "../lib";
import { Breadcrumbs, AccentTitle } from "../ui";

/** Страница события/новости. */
export default function BlogScreen({ initial = null } = {}) {
  const blog = initial?.blog ?? null;

  if (!blog) {
    return (
      <div className="it-page">
        <div className="it-container">
          <Breadcrumbs items={[{ title: "события", to: "/events" }, { title: "событие" }]} />
          <AccentTitle as="h1" first="Событие" second="не найдено" />
          <Link className="it-btn it-btn--red" to="/events">
            Все события
          </Link>
        </div>
      </div>
    );
  }

  const image = mediaUrl(blog.media ?? blog.medias, "blog", "full");

  return (
    <div className="it-page">
      <div className="it-container">
        <Breadcrumbs
          items={[{ title: "события", to: "/events" }, { title: blog.title || "событие" }]}
        />
        <div className="it-article">
          <AccentTitle as="h1" first="События" className="it-h--xl" />
          <h2 className="it-article__title">{blog.title}</h2>
          {eventDate(blog.createdAt || blog.date) && (
            <p className="it-article__date">{eventDate(blog.createdAt || blog.date)}</p>
          )}
          {image && (
            <figure className="it-article__media">
              <img src={image} alt={blog.title || ""} />
            </figure>
          )}
          {blog.content ? (
            <div
              className="it-article__body"
              dangerouslySetInnerHTML={{ __html: blog.content }}
            />
          ) : (
            blog.description && <div className="it-article__body">{blog.description}</div>
          )}
          <Link className="it-btn it-btn--outline" to="/events">
            Все события
          </Link>
        </div>
      </div>
    </div>
  );
}
