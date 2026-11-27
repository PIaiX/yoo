"use client";

import React, { memo } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  HiOutlineShoppingBag,
  HiOutlineMapPin,
  HiOutlineBellAlert,
  HiOutlineLifebuoy,
  HiOutlineArrowRightOnRectangle,
} from "react-icons/hi2";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { logout } from "../../services/auth";

/**
 * Левая навигация кабинета. Ссылки абсолютные (/account/...), иначе
 * относительные пути накладывались: /account/orders/orders и т.п.
 */
const ITEMS = [
  { to: "/account/orders", icon: HiOutlineShoppingBag, label: "Заказы", counter: "order" },
  { to: "/account/addresses", icon: HiOutlineMapPin, label: "Адреса" },
  {
    to: "/account/notifications",
    icon: HiOutlineBellAlert,
    label: "Уведомления",
    counter: "notification",
  },
  {
    to: "/account/support",
    icon: HiOutlineLifebuoy,
    label: "Поддержка",
    counter: "message",
  },
];

const AccountMenu = memo(() => {
  const notification = useSelector((state) => state.notification);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { t } = useTranslation();

  return (
    <nav className="account-nav">
      <ul>
        {ITEMS.map((item) => {
          const Icon = item.icon;
          const count = item.counter ? notification?.[item.counter] : 0;
          return (
            <li key={item.to}>
              <NavLink to={item.to}>
                <Icon />
                <span>{t(item.label)}</span>
                {count > 0 && <b className="account-nav__badge">{count}</b>}
              </NavLink>
            </li>
          );
        })}
        <li className="account-nav__logout">
          <button
            type="button"
            onClick={() => {
              dispatch(logout());
              navigate("/login");
            }}
          >
            <HiOutlineArrowRightOnRectangle />
            <span>{t("Выйти")}</span>
          </button>
        </li>
      </ul>
    </nav>
  );
});

export default AccountMenu;
