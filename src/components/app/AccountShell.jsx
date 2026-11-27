"use client";

import Container from "react-bootstrap/Container";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import { IoSettingsOutline } from "react-icons/io5";
import { Link } from "react-router-dom";
import AccountMenu from "@/screens/account/AccountMenu";
import useIsMobile from "@/hooks/isMobile";

/**
 * Оболочка кабинета: на десктопе — сайдбар с профилем и навигацией,
 * на мобильных — только контент (навигация живёт на /account).
 */
export default function AccountShell({ children }) {
  const user = useSelector((state) => state.auth.user);
  const profilePointVisible = useSelector(
    (state) => state.settings.options.profilePointVisible
  );
  const { t } = useTranslation();
  const isMobile = useIsMobile("991px");

  if (isMobile) {
    return (
      <main className="account account--mobile mb-2 mb-sm-3">
        <Container className="pt-3">{children}</Container>
      </main>
    );
  }

  const initial = (user?.firstName || user?.email || "A")
    .toString()
    .slice(0, 1)
    .toUpperCase();

  return (
    <main className="account mb-4 mb-xl-5">
      <Container className="pt-4 pt-lg-3">
        <div className="row g-4">
          <aside className="col-4 col-lg-3">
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
                <IoSettingsOutline />
              </Link>
            </div>

            {profilePointVisible && (
              <div className="account-balance">
                <span>{t("Вы можете потратить")}</span>
                <b>
                  {user?.point ?? 0} <i>Б</i>
                </b>
                {user?.options?.cashback > 0 && (
                  <em>
                    {t("Начислим")} {user.options.cashback}% {t("с заказа")}
                  </em>
                )}
              </div>
            )}

            <AccountMenu />
          </aside>

          <div className="col-8 col-lg-9 account-content">{children}</div>
        </div>
      </Container>
    </main>
  );
}
