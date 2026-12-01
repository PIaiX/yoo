import { Link } from "react-router-dom";

/** Хлебные крошки: главная < раздел < страница. */
export function Breadcrumbs({ items = [] }) {
  return (
    <nav className="it-crumbs" aria-label="Хлебные крошки">
      <Link to="/">главная</Link>
      {items.map((item) => (
        <span key={item.title}>
          <i>‹</i>
          {item.to ? <Link to={item.to}>{item.title}</Link> : <b>{item.title}</b>}
        </span>
      ))}
    </nav>
  );
}

/** Заголовок секции: два цвета в одной строке. */
export function AccentTitle({ as: Tag = "h2", first, second, className = "" }) {
  return (
    <Tag className={`it-h ${className}`}>
      {first && <span className="it-red">{first}</span>}
      {first && second ? " " : null}
      {second}
    </Tag>
  );
}

export function SectionHead({ first, second, link, linkLabel, children }) {
  return (
    <div className="it-section-head">
      <AccentTitle first={first} second={second} />
      {children}
      {link && (
        <Link className="it-more" to={link}>
          {linkLabel || "Смотреть все"} <i>›</i>
        </Link>
      )}
    </div>
  );
}

export function ArrowButton({ direction = "next", onClick, disabled }) {
  return (
    <button
      type="button"
      className={`it-arrow it-arrow--${direction}`}
      onClick={onClick}
      disabled={disabled}
      aria-label={direction === "next" ? "Далее" : "Назад"}
    >
      {direction === "next" ? "›" : "‹"}
    </button>
  );
}

export function EmptyState({ title, text, action }) {
  return (
    <div className="it-empty">
      <img src="/itle/icons/diamond-fork.svg" alt="" />
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {action}
    </div>
  );
}
