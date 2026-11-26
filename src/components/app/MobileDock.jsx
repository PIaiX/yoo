"use client";

import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { NavLink } from "react-router-dom";
import {
  IoCartOutline,
  IoGridOutline,
  IoHomeOutline,
  IoPersonOutline,
  IoSearchOutline,
} from "react-icons/io5";
import { getCount } from "@/helpers/all";

/**
 * Мобильная нижняя навигация (стеклянный док).
 *
 * Рендерится на верхнем уровне оболочки, а не внутри подвала: подвал создаёт
 * свой stacking context, из-за чего fixed-элемент уходил под контент страницы.
 */
export default function MobileDock() {
  const { t } = useTranslation();
  const isAuth = useSelector((state) => state.auth.isAuth);
  const cart = useSelector((state) => state.cart.items);
  const options = useSelector((state) => state.settings.options);
  const count = getCount(cart);

  if (options?.title === "YooApp") return null;

  return (
    <nav className="mobile-dock" aria-label={t("Навигация")}>
      <ul className="mobile-dock__list">
        <li>
          <NavLink to="/" end className="mobile-dock__link">
            <IoHomeOutline />
            <span>{t("Главная")}</span>
          </NavLink>
        </li>
        <li>
          <NavLink to="/categories" className="mobile-dock__link">
            <IoGridOutline />
            <span>{t("Меню")}</span>
          </NavLink>
        </li>
        <li>
          <NavLink to="/search" className="mobile-dock__link">
            <IoSearchOutline />
            <span>{t("Поиск")}</span>
          </NavLink>
        </li>
        <li>
          <NavLink to="/cart" className="mobile-dock__link">
            <IoCartOutline />
            {count > 0 && <span className="mobile-dock__badge">{count}</span>}
            <span>{t("Корзина")}</span>
          </NavLink>
        </li>
        <li>
          <NavLink
            to={isAuth ? "/account" : "/login"}
            className="mobile-dock__link"
          >
            <IoPersonOutline />
            <span>{t("Профиль")}</span>
          </NavLink>
        </li>
      </ul>
    </nav>
  );
}
