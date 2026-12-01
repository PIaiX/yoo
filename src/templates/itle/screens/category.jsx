"use client";

import { Link } from "react-router-dom";
import { ProductGrid } from "../ProductCard";
import { productsOf } from "../lib";
import { Breadcrumbs, AccentTitle, EmptyState } from "../ui";

/** Страница категории: блюда с ценами, весом и кнопкой корзины. */
export default function CategoryScreen({ initial = null, categoryId = null, heading = null } = {}) {
  const category = initial?.category ?? null;
  const items = productsOf(category);

  return (
    <div className="it-page it-menu-page">
      <div className="it-container">
        <Breadcrumbs
          items={[
            { title: "меню", to: "/categories" },
            { title: category?.title || heading || "категория" },
          ]}
        />

        <div className="it-menu-page__head">
          <AccentTitle as="h1" second={category?.title || "Меню"} className="it-h--xl" />
          <Link className="it-more" to="/categories">
            Все категории <i>›</i>
          </Link>
        </div>

        {!category || (Array.isArray(items) && items.length === 0) ? (
          <EmptyState
            title="В категории пока пусто"
            text="Блюда этой категории скоро появятся. Выберите другую категорию в меню."
            action={
              <Link to="/categories" className="it-btn it-btn--red">
                К категориям
              </Link>
            }
          />
        ) : (
          <section className="it-cat-section">
            <ProductGrid category={category} />
          </section>
        )}
      </div>
    </div>
  );
}
