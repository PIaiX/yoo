import { Link } from "react-router-dom";
import DishCard from "./DishCard";
import { categoryIcon, productsOf } from "../lib";

/**
 * Меню: заголовок, чипсы категорий с иконками и сетка блюд.
 * На главной показываем первые две категории, чтобы не дублировать
 * страницу меню целиком.
 */
export default function Menu({ title, items = [] }) {
  const categories = (Array.isArray(items) ? items : [])
    .map((category) => ({
      ...category,
      products: productsOf(category).filter((product) => product?.status !== false),
    }))
    .filter((category) => category.products.length > 0);

  if (categories.length === 0) return null;

  const visible = categories.slice(0, 2);

  return (
    <section className="it-menu" id="menu">
      <div className="it-container">
        <div className="it-menu__head">
          <h2 className="it-h2">
            {title || (
              <>
                Любимая классика
                <br />
                в авторском
                <br />
                исполнении
              </>
            )}
          </h2>
          <p>
            Изысканное место для людей, которые любят мясо, ценят вкус стейков и
            бургеров на настоящих углях, а также хотят попробовать себя
            создателями блюда с авторским подходом.
          </p>
        </div>

        <nav className="it-menu__chips" aria-label="Категории меню">
          {categories.map((category) => (
            <a href={`#menu-${category.id}`} key={category.id}>
              <img src={categoryIcon(category.title)} alt="" />
              <span>{category.title}</span>
            </a>
          ))}
        </nav>

        {visible.map((category) => (
          <div className="it-menu__group" id={`menu-${category.id}`} key={category.id}>
            <h3>{category.title}</h3>
            <div className="it-dishes">
              {category.products.slice(0, 4).map((product) => (
                <DishCard data={product} key={product.id} />
              ))}
            </div>
            {category.products.length > 4 && (
              <Link className="it-more" to={`/category/${category.alias || category.id}`}>
                <img src="/itle/icons/caret-right.svg" alt="" />
                Показать все
              </Link>
            )}
          </div>
        ))}

        <Link className="it-menu__all" to="/categories">
          Смотреть меню <span>→</span>
        </Link>
      </div>
    </section>
  );
}
