"use client";

import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link, useLocation } from "react-router-dom";
import { NotificationManager } from "react-notifications";
import { getCount } from "@/helpers/all";
import ItleDeliveryModal from "./ItleDeliveryModal";
import BrandMark from "./BrandMark";
import {
  BRAND,
  BRAND_SUB,
  BRANDS,
  ICON,
  MEGA_NAV,
  NAV_COLUMNS,
  affiliateAddress,
  affiliateCity,
  phoneHref,
  toPhoneText,
} from "./lib";

const MenuIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M4 7h16M4 12h16M4 17h16" />
  </svg>
);

const CartIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M3 4h2.2l2.1 10.2a2 2 0 0 0 2 1.6h7.6a2 2 0 0 0 2-1.6L20 7H6" />
    <circle cx="9.5" cy="20" r="1.4" />
    <circle cx="17.5" cy="20" r="1.4" />
  </svg>
);

const UserIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="8.2" r="3.6" />
    <path d="M4.8 20c.9-3.6 3.8-5.6 7.2-5.6s6.3 2 7.2 5.6" />
  </svg>
);

const PhoneIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M6.6 3.5h3l1.5 4-2 1.4a12.8 12.8 0 0 0 6 6l1.4-2 4 1.5v3a1.6 1.6 0 0 1-1.8 1.6C11.6 18.3 5.7 12.4 5 5.3a1.6 1.6 0 0 1 1.6-1.8Z" />
  </svg>
);

const PinIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="8.4" />
    <circle cx="12" cy="12" r="3.2" />
    <path d="M12 3.6v3.2M12 17.2v3.2" />
  </svg>
);

const ChevronIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M9 5.5 16 12l-7 6.5" />
  </svg>
);

const LogoutIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M14 4h4.5v16H14M10 8l-4 4 4 4M6 12h9" />
  </svg>
);

export default function ItleHeader() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showDelivery, setShowDelivery] = useState(false);
  const [mounted, setMounted] = useState(false);
  const options = useSelector((state) => state.settings.options);
  const city = useSelector((state) => state.affiliate.city);
  const affiliate = useSelector((state) => state.affiliate.active);
  const cart = useSelector((state) => state.cart.items);
  const isAuth = useSelector((state) => state.auth.isAuth);
  const profile = useSelector((state) => state.auth.user);
  const address = useSelector((state) => state.address.active);
  const delivery = useSelector((state) => state.checkout.delivery);

  const count = getCount(cart);
  const phone = toPhoneText(affiliate?.phone) || "+7 (843) 202-33-20";
  const tel = phoneHref(affiliate?.phone) || "tel:+78432023320";

  // Выбранный способ получения: доставка или самовывоз (state.checkout.delivery).
  // До монтирования показываем дефолт — иначе клиент после рехидрации стора
  // даёт разметку, отличную от SSR (hydration mismatch).
  const mode = mounted && delivery === "pickup" ? "pickup" : "delivery";
  const currentMode =
    mode === "pickup"
      ? { value: "pickup", title: "Самовывоз" }
      : { value: "delivery", title: "Доставка" };

  const deliveryStreet = address?.street
    ? `${address.street} ${address.home ?? ""}`.trim()
    : null;
  const pickupAddress = [affiliateCity(affiliate) || city?.title || "Казань", affiliateAddress(affiliate)]
    .filter(Boolean)
    .join(", ");
  const targetLabel =
    !mounted
      ? "Укажите адрес"
      : currentMode.value === "pickup"
        ? pickupAddress || "Выберите филиал"
        : deliveryStreet || "Укажите адрес";

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return undefined;
    document.body.classList.toggle("it-lock", open);
    return () => document.body.classList.remove("it-lock");
  }, [open]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const closeAll = () => {
    setMenuOpen(false);
    setOpen(false);
  };

  const book = () => {
    if (tel) {
      window.location.href = tel;
    } else {
      NotificationManager.info("Телефон бронирования скоро появится");
    }
  };

  const openDelivery = () => {
    setShowDelivery(true);
    setMenuOpen(false);
  };

  return (
    <header className={`it-header${menuOpen ? " is-open" : ""}`}>
      <div className="it-container it-header__bar">
        <button
          type="button"
          className="it-burger"
          aria-label="Открыть меню"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((value) => !value)}
        >
          <MenuIcon />
        </button>

        <Link to="/" className="it-logo" onClick={closeAll} aria-label={options?.title || BRAND}>
          <img className="it-logo__mark" src={ICON.diamondFork} alt="" />
          <span className="it-logo__word">
            <b>{BRAND}</b>
            <i>{BRAND_SUB}</i>
          </span>
          <img className="it-logo__halal" src={ICON.diamondHalal} alt="Halal 360°" />
        </Link>

        <button
          type="button"
          className="it-address it-address--mode"
          onClick={() => openDelivery()}
          aria-label={`Способ получения: ${currentMode.title}`}
        >
          <PinIcon />
          <span>
            <b>{currentMode.title}</b>
            <i>{targetLabel}</i>
          </span>
        </button>

        <nav className="it-nav" aria-label="Основная навигация">
          <Link
            to="/categories"
            className={pathname === "/categories" || pathname.startsWith("/category/") ? "is-active" : ""}
            aria-current={pathname === "/categories" || pathname.startsWith("/category/") ? "page" : undefined}
            onClick={closeAll}
          >
            Меню
          </Link>
          <Link to="/interior" onClick={closeAll}>Интерьер</Link>
          <Link to="/venues" className="it-nav__wide" onClick={closeAll}>Адреса</Link>
        </nav>

        <a className="it-phone" href={tel || "/contact"}>
          <PhoneIcon />
          <span>{phone}</span>
        </a>

        <div className="it-actions">
          <a
            className="it-btn it-btn--red it-book"
            href={tel || "/contact"}
            onClick={(event) => {
              if (!tel) {
                event.preventDefault();
                book();
              }
            }}
          >
            Забронировать
          </a>
          <Link to="/cart" className="it-cart">
            <span className="it-cart__icon">
              <CartIcon />
              {count > 0 && (
                <b className="it-cart__count" suppressHydrationWarning>
                  {count}
                </b>
              )}
            </span>
            <span className="it-cart__label">Корзина</span>
          </Link>
          <Link
            to={isAuth ? "/account" : "/login"}
            className="it-user"
            aria-label="Профиль"
          >
            <UserIcon />
          </Link>
        </div>

        <button
          type="button"
          className="it-burger it-burger--mob"
          aria-label="Меню"
          onClick={() => setOpen(true)}
        >
          <MenuIcon />
        </button>
      </div>

      {/* Мега-меню под шапкой (desktop) */}
      <div className={`it-mega${menuOpen ? " is-open" : ""}`} aria-hidden={!menuOpen}>
        <div className="it-container it-mega__grid">
          <div className="it-mega__col it-mega__col--cards">
            <button
              type="button"
              className="it-pill"
              onClick={() => openDelivery()}
            >
              <span className="it-pill__icon">
                <PinIcon />
              </span>
              <span className="it-pill__text">
                <b>{currentMode.title}: {targetLabel}</b>
                <i>Способ получения</i>
              </span>
            </button>
            <Link to={isAuth ? "/account" : "/login"} className="it-pill" onClick={closeAll}>
              <span className="it-pill__icon">
                <UserIcon />
              </span>
              <span className="it-pill__text">
                <b>{isAuth ? profile?.firstName || "Мой профиль" : "Войти в профиль"}</b>
                <i>Мой профиль</i>
              </span>
              {isAuth && <span className="it-pill__chevron"><LogoutIcon /></span>}
            </Link>
          </div>

          <div className="it-mega__col it-mega__col--nav">
            {MEGA_NAV.map((column, index) => (
              <ul key={index}>
                {column.map((item) => (
                  <li key={item.title}>
                    <Link to={item.to} onClick={closeAll}>
                      {item.title}
                    </Link>
                  </li>
                ))}
              </ul>
            ))}
          </div>

          <div className="it-mega__col it-mega__col--brands">
            {BRANDS.map((brand) => (
              <div key={brand.title} className={`it-brand it-brand--${brand.color}`}>
                <BrandMark glyph={brand.glyph} color={brand.color} />
                <span>
                  <b>{brand.title}</b>
                  <i>{brand.subtitle}</i>
                </span>
              </div>
            ))}
          </div>

          <div className="it-mega__promo">
            <img src={ICON.halal} alt="" />
            <p>
              До 21 апреля стейк-кафе работает от заказа до 23:00
            </p>
            <div className="it-mega__promo-row">
              <span>Ифтар доступен для заказа сегодня с 17:00 до 20:00</span>
              <Link to="/promo" className="it-btn it-btn--red" onClick={closeAll}>
                Предзаказ
              </Link>
            </div>
          </div>
        </div>
      </div>

      {menuOpen && (
        <button
          type="button"
          className="it-mega__scrim"
          aria-label="Закрыть меню"
          onClick={() => setMenuOpen(false)}
        />
      )}

      {/* Мобильное меню */}
      <div className={`it-drawer${open ? " is-open" : ""}`} aria-hidden={!open}>
        <div className="it-drawer__top">
          <button
            type="button"
            className="it-drawer__close"
            aria-label="Закрыть меню"
            onClick={() => setOpen(false)}
          >
            ×
          </button>
          <Link to="/" className="it-logo it-logo--drawer" onClick={closeAll}>
            <img className="it-logo__mark" src={ICON.diamondFork} alt="" />
            <span className="it-logo__word">
              <b>{BRAND}</b>
              <i>{BRAND_SUB}</i>
            </span>
          </Link>
          <a className="it-drawer__phone" href={tel || "/contact"} aria-label="Позвонить">
            <PhoneIcon />
          </a>
        </div>

        <button type="button" className="it-pill" onClick={() => openDelivery()}>
          <span className="it-pill__icon">
            <PinIcon />
          </span>
          <span className="it-pill__text">
            <b>{currentMode.title}: {targetLabel}</b>
            <i>Способ получения</i>
          </span>
          <span className="it-pill__chevron"><ChevronIcon /></span>
        </button>

        <nav className="it-drawer__nav" aria-label="Меню сайта">
          {NAV_COLUMNS.flat().map((item) => (
            <Link key={`${item.title}-${item.to}`} to={item.to} onClick={closeAll}>
              {item.title}
            </Link>
          ))}
        </nav>

        <div className="it-drawer__brands">
          {BRANDS.map((brand) => (
            <div key={brand.title} className={`it-brand it-brand--${brand.color}`}>
              <BrandMark glyph={brand.glyph} color={brand.color} />
              <span>
                <b>{brand.title}</b>
                <i>{brand.subtitle}</i>
              </span>
            </div>
          ))}
        </div>

        <a className="it-btn it-btn--red it-drawer__cta" href={tel || "/contact"}>
          Забронировать
        </a>
      </div>

      {open && (
        <button
          type="button"
          className="it-drawer__scrim"
          aria-label="Закрыть меню"
          onClick={() => setOpen(false)}
        />
      )}

      <ItleDeliveryModal
        show={showDelivery}
        onClose={() => setShowDelivery(false)}
      />
    </header>
  );
}
