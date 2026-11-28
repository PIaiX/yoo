"use client";

import { useSelector } from "react-redux";
import { NavLink } from "react-router-dom";
import {
  IoBagHandleOutline,
  IoGridOutline,
  IoHomeOutline,
  IoLocationOutline,
  IoPersonOutline,
} from "react-icons/io5";
import { getCount } from "@/helpers/all";

/** Нижняя мобильная навигация как в макете: 5 иконок. */
export default function ItleDock() {
  const isAuth = useSelector((state) => state.auth.isAuth);
  const cart = useSelector((state) => state.cart.items);
  const options = useSelector((state) => state.settings.options);
  const count = getCount(cart);

  if (options?.title === "YooApp") return null;

  return (
    <nav className="it-dock" aria-label="Навигация">
      <NavLink to="/" end aria-label="Главная">
        <IoHomeOutline />
      </NavLink>
      <NavLink to="/categories" aria-label="Меню">
        <IoGridOutline />
      </NavLink>
      <NavLink to="/checkout" aria-label="Адрес">
        <IoLocationOutline />
      </NavLink>
      <NavLink to={isAuth ? "/account" : "/login"} aria-label="Профиль">
        <IoPersonOutline />
      </NavLink>
      <NavLink to="/cart" aria-label="Корзина">
        <IoBagHandleOutline />
        <b suppressHydrationWarning>{count > 0 ? count : ""}</b>
      </NavLink>
    </nav>
  );
}
