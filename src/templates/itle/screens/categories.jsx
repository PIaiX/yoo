"use client";

import { Link } from "react-router-dom";
import { mediaUrl } from "../lib";
import { Breadcrumbs, AccentTitle, EmptyState } from "../ui";

/**
 * Страница «Меню» = категории конструктора (в системе ИТЛЕ меню — это
 * страница категорий). Чипсы и карточки ведут на /category/:id.
 */
export default function CategoriesScreen({ initial = null } = {}) {
  const categories = (initial?.categories ?? []).filter((item) => item?.status !== 0);

  return (
    <div className="it-page it-menu-page">
      <div className="it-container">
        <Breadcrumbs items={[{ title: "меню" }]} />
        <div className="it-menu-page__head">
          <AccentTitle as="h1" first="Наше" second="меню" className="it-h--xl" />
        </div>

        {categories.length === 0 ? (
          <EmptyState
            title="Меню скоро появится"
            text="Категории и блюда уже загружаются. Загляните чуть позже или выберите доставку."
            action={
              <Link to="/" className="it-btn it-btn--red">
                На главную
              </Link>
            }
          />
        ) : (
          <>
            <ul className="it-chips">
              {categories.map((category) => (
                <li key={category.id}>
                  <Link className="it-chip" to={`/category/${category.id}`}>
                    <span>{category.title}</span>
                  </Link>
                </li>
              ))}
            </ul>

            <div className="it-categories">
              {categories.map((category) => {
                const image = mediaUrl(category.media, "category");
                return (
                  <Link
                    key={category.id}
                    to={`/category/${category.id}`}
                    className="it-category-card"
                  >
                    {image ? <img src={image} alt={category.title} loading="lazy" /> : <span />}
                    <div className="it-category-card__body">
                      <h3>{category.title}</h3>
                      {category.description && <p>{category.description}</p>}
                      <span className="it-category-card__more">Смотреть блюда ›</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
