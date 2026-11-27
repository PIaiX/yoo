"use client";

import React from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import {
  HiOutlineCog8Tooth,
  HiOutlineShoppingBag,
  HiOutlineMapPin,
  HiOutlineBellAlert,
  HiOutlineLifebuoy,
  HiOutlineArrowRightOnRectangle,
} from "react-icons/hi2";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { logout } from "../../services/auth";

const TILES = [
  { to: "/account/orders", icon: HiOutlineShoppingBag, label: "Заказы" },
  { to: "/account/addresses", icon: HiOutlineMapPin, label: "Адреса" },
  {
    to: "/account/notifications",
    icon: HiOutlineBellAlert,
    label: "Уведомления",
  },
  { to: "/account/support", icon: HiOutlineLifebuoy, label: "Поддержка" },
];

/** Мобильный кабинет: карточка профиля + плитки разделов. */
const AccountMenuMobile = () => {
  const user = useSelector((state) => state.auth.user);
  const notification = useSelector((state) => state.notification);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const initial = (user?.firstName || user?.email || "A")
    .toString()
    .slice(0, 1)
    .toUpperCase();

  return (
    <div className="account-menu">
      <div className="account-profile">
        <div className="account-profile__avatar">{initial}</div>
        <div className="account-profile__info">
          <b>{user?.firstName ? t(user.firstName) : t("Мой профиль")}</b>
          {user?.phone && (
            <a href={"tel:" + user.phone}>
              +{user.phone.replace(/^(.{2})([0-9]{5})/, "$1*****")}
            </a>
          )}
          {!user?.phone && user?.email && <span>{user.email}</span>}
        </div>
        <Link to="/account/settings" className="account-profile__settings">
          <HiOutlineCog8Tooth />
        </Link>
      </div>

      <div className="account-balance">
        <span>{t("Бонусный баланс")}</span>
        <b>
          {user?.point ?? 0} <i>Б</i>
        </b>
      </div>

      <nav className="account-tiles">
        {TILES.map((item) => {
          const Icon = item.icon;
          const count =
            item.to === "/account/notifications"
              ? notification?.notification
              : item.to === "/account/orders"
              ? notification?.order
              : 0;
          return (
            <NavLink key={item.to} to={item.to} className="account-tile">
              <Icon />
              <span>{t(item.label)}</span>
              {count > 0 && <b className="account-tile__badge">{count}</b>}
            </NavLink>
          );
        })}
      </nav>

      <button
        type="button"
        className="account-logout"
        onClick={() => {
          dispatch(logout());
          navigate("/login");
        }}
      >
        <HiOutlineArrowRightOnRectangle />
        <span>{t("Выйти")}</span>
      </button>
    </div>
  );
};

export default AccountMenuMobile;
