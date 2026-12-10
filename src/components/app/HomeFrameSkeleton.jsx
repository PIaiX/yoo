import React from "react";

const Card = () => (
  <div className="home-frame__card">
    <div className="home-frame__image skeleton-shimmer" />
    <div className="home-frame__line skeleton-shimmer" />
    <div className="home-frame__line home-frame__line--short skeleton-shimmer" />
  </div>
);

const Grid = ({ count = 4 }) => (
  <div className="home-frame__grid">
    {Array.from({ length: count }).map((_, index) => (
      <Card key={index} />
    ))}
  </div>
);

const CardSection = ({ title }) => (
  <section className="home-frame__section">
    {title ? <div className="home-frame__title skeleton-shimmer" /> : null}
    <Grid />
  </section>
);

const rowsFor = (value) => {
  if (value === "banners") {
    return <div className="home-frame__banner skeleton-shimmer" />;
  }
  if (value === "calendar" || value === "menu_calendar") {
    return (
      <section className="home-frame__section">
        <div className="home-frame__title skeleton-shimmer" />
        <div className="home-frame__pills">
          {Array.from({ length: 7 }).map((_, index) => (
            <span key={index} className="home-frame__pill skeleton-shimmer" />
          ))}
        </div>
        <Grid />
      </section>
    );
  }
  if (value === "about" || value === "text") {
    return (
      <section className="home-frame__section">
        <div className="home-frame__line skeleton-shimmer" />
        <div className="home-frame__line home-frame__line--wide skeleton-shimmer" />
        <div className="home-frame__line home-frame__line--short skeleton-shimmer" />
      </section>
    );
  }
  if (value === "blogs" || value === "events") {
    return <CardSection title />;
  }
  return <CardSection title />;
};

/**
 * Рамки виджетов, настроенных в админке. Показываются, пока сервер
 * догружает данные главной; после ответа заменяются настоящими блоками.
 */
export default function HomeFrameSkeleton({ layout = null }) {
  if (!layout || layout.length === 0) {
    return (
      <div className="home-frame home-frame--loading" aria-busy="true">
        <span className="route-loading__spinner" />
      </div>
    );
  }

  return (
    <div className="home-frame" aria-busy="true" aria-live="polite">
      <div className="container">
        {layout.map((widget) => (
          <div
            key={`${widget.value}-${widget.id ?? widget.order ?? "frame"}`}
            className={`home-frame__widget home-frame__widget--${widget.value}`}
          >
            {rowsFor(widget.value)}
          </div>
        ))}
      </div>
    </div>
  );
}
