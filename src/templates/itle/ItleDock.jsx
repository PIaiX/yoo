"use client";

import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { getCount } from "@/helpers/all";

const HomeIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M4 10.5 12 4l8 6.5V20H4z" />
  </svg>
);
const MenuIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M4 6h16M4 12h16M4 18h16" />
  </svg>
);
const CartIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M3 4h2.2l2.1 10.2a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.6L20 7H6" />
    <circle cx="9.5" cy="20" r="1.4" />
    <circle cx="17.5" cy="20" r="1.4" />
  </svg>
);
const PinIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="8.4" />
    <circle cx="12" cy="12" r="3.2" />
  </svg>
);
const UserIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="8.2" r="3.6" />
    <path d="M4.8 20c.9-3.6 3.8-5.6 7.2-5.6s6.3 2 7.2 5.6" />
  </svg>
);

export default function ItleDock() {
  const cart = useSelector((state) => state.cart.items);
  const isAuth = useSelector((state) => state.auth.isAuth);
  const count = getCount(cart);

  return (
    <nav className="it-dock" aria-label="Навигация по сайту">
      <Link to="/" aria-label="Главная">
        <HomeIcon />
      </Link>
      <Link to="/categories" aria-label="Меню">
        <MenuIcon />
      </Link>
      <Link to="/cart" aria-label="Корзина" className="it-dock__cart">
        <CartIcon />
        {count > 0 && <b suppressHydrationWarning>{count}</b>}
      </Link>
      <Link to="/venues" aria-label="Адреса">
        <PinIcon />
      </Link>
      <Link to={isAuth ? "/account" : "/login"} aria-label="Профиль" className="it-dock__user">
        <UserIcon />
      </Link>
    </nav>
  );
}
