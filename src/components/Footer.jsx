"use client";

import React, { memo } from "react";
import Container from "react-bootstrap/Container";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { IoCallOutline } from "react-icons/io5";
import { FaWhatsapp, FaTelegram, FaVk, FaInstagram } from "react-icons/fa6";
import QRCode from "react-qr-code";
import { isDesktop } from "react-device-detect";
import { getImageURL } from "../helpers/all";
import ClientOnly from "../components/app/ClientOnly";
import useMounted from "../hooks/useMounted";

const AppStore = "/imgs/appstore.svg";
const GooglePlay = "/imgs/googleplay.svg";

const Footer = memo(() => {
  const { t } = useTranslation();
  const mounted = useMounted();
  const siteHost =
    mounted && typeof window !== "undefined" ? window.location.hostname : "";

  const options = useSelector((state) => state.settings.options);
  const selectedAffiliate = useSelector((state) => state.affiliate.active);

  if (options?.title === "YooApp") {
    return null;
  }

  const logo = options?.logodark
    ? getImageURL({ path: options.logodark, type: "all/web/logo", size: "full" })
    : options?.logo
    ? getImageURL({ path: options.logo, type: "all/web/logo", size: "full" })
    : "/logo.png";

  const menu = (options?.menu ?? [])
    .filter((item) => item?.status)
    .sort((a, b) => Number(a?.order ?? 0) - Number(b?.order ?? 0));

  const socials = [
    { key: "whatsapp", Icon: FaWhatsapp, href: options?.info?.whatsapp },
    { key: "telegram", Icon: FaTelegram, href: options?.info?.telegram },
    { key: "vk", Icon: FaVk, href: options?.info?.vk },
    { key: "instagram", Icon: FaInstagram, href: options?.info?.instagram },
  ].filter((item) => item?.href?.status && item?.href?.value);

  const phones = (selectedAffiliate?.phone ?? []).filter(Boolean);
  const hasApp =
    Boolean(options?.app?.accountApple && options?.app?.titleIos) ||
    Boolean(options?.app?.nameAndroid || options?.app?.name);

  const appStoreHref =
    "https://apps.apple.com/ru/app/" +
    (options?.app?.titleIos?.length > 0
      ? options.app.titleIos
      : options?.app?.nameIos?.length > 0
      ? options.app.nameIos
      : options?.app?.name ?? "") +
    (options?.app?.accountApple ? "/id" + options.app.accountApple : "");

  const googlePlayHref =
    "https://play.google.com/store/apps/details?id=" +
    (options?.app?.nameAndroid?.length > 0
      ? options.app.nameAndroid
      : options?.app?.name ?? "");

  return (
    <footer className="site-footer">
      <div className="site-footer__panel">
        <div className="site-footer__glow" aria-hidden="true" />
        <Container className="site-footer__inner user-select">
          <div className="row g-4 g-lg-5">
            {/* бренд и контакты */}
            <div className="col-12 col-lg-4">
              <Link to="/" className="d-inline-block">
                <img
                  draggable="false"
                  src={logo}
                  alt={options?.title ?? "YOOAPP"}
                  className="logo"
                  style={{ height: 38, width: "auto", objectFit: "contain" }}
                />
              </Link>
              <div className="site-footer__brand-title">
                {options?.title ?? ""}
              </div>
              <p className="site-footer__brand-text">
                {options?.desc ||
                  t("Доставка еды на дом и в офис — быстро и удобно")}
              </p>

              {phones[0] && (
                <a href={"tel:" + phones[0]} className="site-footer__phone">
                  <IoCallOutline fontSize={18} />
                  {phones[0]}
                </a>
              )}
              {phones[1] && (
                <a
                  href={"tel:" + phones[1]}
                  className="site-footer__phone fs-09 mt-1"
                >
                  {phones[1]}
                </a>
              )}
              <ClientOnly>
                {selectedAffiliate?.options?.work?.length > 0 && (
                  <WorkHours work={selectedAffiliate.options.work} />
                )}
              </ClientOnly>

              {socials.length > 0 && (
                <div className="site-footer__socials mt-3">
                  {socials.map(({ key, Icon, href }) => (
                    <a
                      key={key}
                      href={href.value}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="site-footer__social"
                      aria-label={key}
                    >
                      <Icon />
                    </a>
                  ))}
                </div>
              )}
            </div>

            {/* навигация */}
            <div className="col-6 col-lg-2">
              <div className="site-footer__heading">{t("Навигация")}</div>
              <ul className="site-footer__links">
                <li>
                  <Link to="/categories">{t("Меню")}</Link>
                </li>
                <li>
                  <Link to="/promo">{t("Акции")}</Link>
                </li>
                <li>
                  <Link to="/blogs">{t("Новости")}</Link>
                </li>
                {menu.slice(0, 4).map((item, index) => (
                  <li key={index}>
                    <Link to={item?.link ?? item?.page ?? "/"}>
                      {t(item.title)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* информация */}
            <div className="col-6 col-lg-2">
              <div className="site-footer__heading">{t("Информация")}</div>
              <ul className="site-footer__links">
                <li>
                  <Link to="/documents">{t("Правовая информация")}</Link>
                </li>
                <li>
                  <Link to="/info">{t("О доставке")}</Link>
                </li>
                <li>
                  <Link to="/contact">{t("Контакты")}</Link>
                </li>
                <li>
                  <Link to="/delivery">{t("Доставка и оплата")}</Link>
                </li>
                <li>
                  <Link to="/policy-cookie">{t("Cookie")}</Link>
                </li>
              </ul>
            </div>

            {/* приложение */}
            {hasApp && (
              <div className="col-12 col-lg-4">
                <div className="site-footer__heading">
                  {t("Заказывайте через приложение")}
                </div>
                <div className="site-footer__badges">
                  {options?.app?.accountApple && options?.app?.titleIos && (
                    <a
                      className="site-footer__badge"
                      href={appStoreHref}
                      target="_blank"
                      rel="noreferrer noopener"
                      aria-label="App Store"
                    >
                      <img src={AppStore} alt="App Store" />
                    </a>
                  )}
                  <a
                    className="site-footer__badge"
                    href={googlePlayHref}
                    target="_blank"
                    rel="noreferrer noopener"
                    aria-label="Google Play"
                  >
                    <img src={GooglePlay} alt="Google Play" />
                  </a>
                </div>

                {options?.qrApp && isDesktop && (
                  <div className="site-footer__qr mt-3">
                    <QRCode
                      size={64}
                      value={"https://" + siteHost + "/redirect/app"}
                      viewBox={"0 0 64 64"}
                      fgColor="currentColor"
                      bgColor="transparent"
                    />
                    <span className="site-footer__qr-caption">
                      {t("Заказывайте через приложение")}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="site-footer__bottom">
            <span>
              © {new Date().getFullYear()} {options?.title ?? ""}
            </span>
            <Link to="/policy">{t("Политика конфиденциальности")}</Link>
            <Link to="/documents">{t("Документы")}</Link>
            {!options?.branding && (
              <a
                className="site-footer__credit"
                href="https://yooapp.ru"
                target="_blank"
                rel="noreferrer noopener"
              >
                {t("Разработано на платформе")} <b>yooapp</b>
              </a>
            )}
          </div>
        </Container>
      </div>

    </footer>
  );
});

/** Часы работы зависят от часового пояса пользователя — только на клиенте. */
function WorkHours({ work }) {
  const { t } = useTranslation();
  const index = new Date().getDay(); // 0 = воскресенье
  const today = work?.[index === 0 ? 6 : index - 1];
  if (!today?.start || !today?.end) return null;

  return (
    <div className="site-footer__hours">
      {t("Сегодня")}: {today.start} — {today.end}
    </div>
  );
}

export default Footer;
