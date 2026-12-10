"use client";

import { Link } from "react-router-dom";
import { IMG, categoryIcon, mediaUrl } from "../lib";

/**
 * Блок «Любимая классика»: фото-фон, заголовок, чипсы категорий
 * (реальные категории конструктора) и ссылка на меню.
 */
export default function MenuBlock({ items = [], categories = [] } = {}) {
  const list = (items ?? []).length > 0 ? items : categories ?? [];

  return (
    <section className="it-classic">
      <div className="it-classic__bg">
        <img src={IMG.classic} alt="" />
        <div className="it-classic__shade" />
      </div>

      <div className="it-container it-classic__inner">
        <h2 className="it-h it-h--xl">
          Любимая классика
          <br />в авторском исполнении
        </h2>
        <p className="it-classic__text">
          Идеальное место для людей, которые любят мясо, ценят вкус стейков и бургеров
          на настоящих углях, а также хотят порадовать себя оригинальными блюдами
          с авторской подачей.
        </p>

        <ul className="it-chips">
          {list.slice(0, 8).map((category, index) => (
            <li key={category?.id ?? category?.title ?? index}>
              <Link
                to={category?.id ? `/category/${category.alias || category.id}` : "/categories"}
                className={`it-chip${index === 0 ? " is-active" : ""}`}
              >
                <img
                  src={mediaUrl(category?.media, "category") || categoryIcon(category?.title)}
                  alt=""
                />
                <span>{category?.title || "Гриль"}</span>
              </Link>
            </li>
          ))}
        </ul>

        <Link className="it-more it-more--center" to="/categories">
          Смотреть меню <i>›</i>
        </Link>
      </div>
    </section>
  );
}
