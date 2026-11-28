"use client";

import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link, NavLink } from "react-router-dom";
import {
  IoBagHandleOutline,
  IoCallOutline,
  IoCloseOutline,
  IoGridOutline,
  IoHomeOutline,
  IoLocationOutline,
  IoPersonOutline,
} from "react-icons/io5";
import { getCount } from "@/helpers/all";
import {
  BRAND,
  BRAND_SUB,
  BRANDS,
  ICON,
  NAVIGATION,
  phoneHref,
  toPhoneText,
} from "./lib";

/**
 * Шапка ИТЛЕ по макету: красный diamond-логотип, адрес доставки,
 * меню, телефон, красная кнопка брони и корзина. Мобильная — бургер,
 * логотип, телефон, корзина и полноэкранное меню.
 */
export default function ItleHeader() {
  const [open, setOpen] = useState(false);
  const options = useSelector((state) => state.settings.options);
  const city = useSelector((state) => state.affiliate.city);
  const affiliate = useSelector((state) => state.affiliate.active);
  const cart = useSelector((state) => state.cart.items);
  const isAuth = useSelector((state) => state.auth.isAuth);
  const selectedAddress = useSelector((state) => state.address.active);

  const count = getCount(cart);
  const phone = toPhoneText(affiliate?.phone);
  const tel = phoneHref(affiliate?.phone);

  const deliveryAddress = selectedAddress?.street
    ? `${selectedAddress.street} ${selectedAddress.home ?? ""}`.trim()
    : affiliate?.options?.street
      ? `${affiliate.options.street} ${affiliate.options.house ?? ""}`.trim()
      : null;

  const addressLabel = deliveryAddress
    ? `Доставка ${deliveryAddress}`
    : "Укажите адрес";

  useEffect(() => {
    if (typeof document === "undefined") return undefined;
    document.body.classList.toggle("it-menu-open", open);
    return () => document.body.classList.remove("it-menu-open");
  }, [open]);

  return (
    <header className="itle-header">
      <div className="it-container itle-header__inner">
        <button
          type="button"
          className="it-burger"
          aria-label="Открыть меню"
          onClick={() => setOpen(true)}
        >
          <span />
          <span />
          <span />
        </button>

        <Link to="/" className="it-logo" aria-label={options?.title || BRAND}>
          <img className="it-logo__mark" src={ICON.diamondFork} alt="" />
          <span className="it-logo__text">
            <b>{BRAND}</b>
            <i>{BRAND_SUB}</i>
          </span>
          <img className="it-logo__halal" src={ICON.diamondHalal} alt="Halal 360°" />
        </Link>

        <Link className="it-address" to="/checkout">
          <img src={ICON.location} alt="" />
          <span>
            <b>{addressLabel}</b>
            <i>{city?.title || "Казань"} · Адрес доставки</i>
          </span>
        </Link>

        <nav className="it-nav" aria-label="Основная навигация">
          <NavLink to="/categories">Меню</NavLink>
          <NavLink to="/info">Интерьер</NavLink>
        </nav>

        <a className="it-phone" href={tel || "/contact"} aria-label="Позвонить">
          <IoCallOutline />
          <span>{phone || ""}</span>
        </a>

        <a className="it-book" href={tel || "/contact"}>
          Забронировать
        </a>

        <Link className="it-cart" to="/cart" aria-label="Корзина">
          <IoBagHandleOutline />
          <span>Корзина</span>
          <b className="it-cart__count" suppressHydrationWarning>
            {count > 0 ? count : ""}
          </b>
        </Link>

        <Link
          className="it-user"
          to={isAuth ? "/account" : "/login"}
          aria-label="Профиль"
        >
          <IoPersonOutline />
        </Link>

        <a className="it-phone-icon" href={tel || "/contact"} aria-label="Позвонить">
          <IoCallOutline />
        </a>
        <Link className="it-cart-icon" to="/cart" aria-label="Корзина">
          <IoBagHandleOutline />
          <b className="it-cart__count" suppressHydrationWarning>
            {count > 0 ? count : ""}
          </b>
        </Link>
      </div>

      <div className={`it-drawer${open ? " is-open" : ""}`} aria-hidden={!open}>
        <div className="it-container it-drawer__inner">
          <div className="it-drawer__top">
            <button
              type="button"
              className="it-drawer__close"
              onClick={() => setOpen(false)}
              aria-label="Закрыть меню"
            >
              <IoCloseOutline />
            </button>

            <Link to="/" className="it-logo it-logo--drawer" onClick={() => setOpen(false)}>
              <img className="it-logo__mark" src={ICON.diamondFork} alt="" />
              <span className="it-logo__text">
                <b>{BRAND}</b>
                <i>{BRAND_SUB}</i>
              </span>
              <img className="it-logo__halal" src={ICON.diamondHalal} alt="Halal 360°" />
            </Link>

            <a className="it-drawer__phone" href={tel || "/contact"} aria-label="Позвонить">
              <IoCallOutline />
            </a>
          </div>

          <nav className="it-drawer__nav" aria-label="Меню сайта">
            {NAVIGATION.map((item) => (
              <Link key={item.title} to={item.to} onClick={() => setOpen(false)}>
                {item.title}
              </Link>
            ))}
          </nav>

          <div className="it-drawer__pills">
            <Link className="it-pill" to="/checkout" onClick={() => setOpen(false)}>
              <span className="it-pill__icon">
                <IoLocationOutline />
              </span>
              <span>
                <b>{addressLabel}</b>
                <i>Адрес доставки</i>
              </span>
              <IoGridOutline className="it-pill__chevron" />
            </Link>

            <Link
              className="it-pill"
              to={isAuth ? "/account" : "/login"}
              onClick={() => setOpen(false)}
            >
              <span className="it-pill__icon">
                <IoPersonOutline />
              </span>
              <span>
                <b>{isAuth ? "Мой профиль" : "Войти в профиль"}</b>
                <i>Мой профиль</i>
              </span>
              <IoGridOutline className="it-pill__chevron" />
            </Link>
          </div>

          <ul className="it-drawer__brands">
            {BRANDS.map((brand) => (
              <li key={brand.title} className={`it-brand it-brand--${brand.color}`}>
                <span className="it-brand__mark">
                  <img src={brand.icon} alt="" />
                </span>
                <span>
                  <b>{brand.title}</b>
                  <i>{brand.subtitle}</i>
                </span>
              </li>
            ))}
          </ul>

          <a className="it-book it-book--drawer" href={tel || "/contact"}>
            Забронировать
          </a>

          <nav className="it-drawer__dock" aria-label="Быстрые ссылки">
            <Link to="/" onClick={() => setOpen(false)}>
              <IoHomeOutline />
            </Link>
            <Link to="/categories" onClick={() => setOpen(false)}>
              <IoGridOutline />
            </Link>
            <Link to="/checkout" onClick={() => setOpen(false)}>
              <IoLocationOutline />
            </Link>
            <Link to={isAuth ? "/account" : "/login"} onClick={() => setOpen(false)}>
              <IoPersonOutline />
            </Link>
            <Link to="/cart" onClick={() => setOpen(false)}>
              <IoBagHandleOutline />
            </Link>
          </nav>
        </div>
      </div>

      {open && (
        <button
          type="button"
          className="it-drawer__scrim"
          aria-label="Закрыть меню"
          onClick={() => setOpen(false)}
        />
      )}
    </header>
  );
}
