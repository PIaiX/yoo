"use client";

import { useEffect, useMemo } from "react";
import { Offcanvas } from "react-bootstrap";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import {
  IoCallOutline,
  IoChevronForwardOutline,
  IoLocationOutline,
  IoCloseOutline,
} from "react-icons/io5";
import { FaWhatsapp, FaTelegram, FaVk, FaInstagram } from "react-icons/fa6";
import QRCode from "react-qr-code";
import ClientOnly from "@/components/app/ClientOnly";
import useIsMobile from "@/hooks/isMobile";

const AppStore = "/imgs/appstore.svg";
const GooglePlay = "/imgs/googleplay.svg";

/**
 * Меню сайта.
 *  - desktop: компактная панель-дропдаун под кнопкой-бургером;
 *  - mobile: шторка (offcanvas) на весь экран, как в приложении.
 * Ссылки берутся из конфига (options.menu) + базовые разделы.
 */
export default function MenuDrawer({
  show,
  onClose,
  onOpenCity,
  onOpenApp,
  logoSrc,
}) {
  const { t } = useTranslation();
  const isMobile = useIsMobile("991px");
  const options = useSelector((state) => state.settings.options);
  const selectedAffiliate = useSelector((state) => state.affiliate.active);
  const cities = useSelector((state) => state.affiliate.cities);
  const city = useSelector((state) => state.affiliate.city);

  const links = useMemo(() => {
    const seen = new Set();
    const list = [];
    const push = (href, title) => {
      if (!href || !title || seen.has(href)) return;
      seen.add(href);
      list.push({ href, title });
    };

    push("/promo", t("Акции"));
    push("/blogs", t("Новости"));

    (options?.menu ?? [])
      .filter((item) => item?.status)
      .sort((a, b) => Number(a?.order ?? 0) - Number(b?.order ?? 0))
      .forEach((item) => push(item?.link ?? item?.page, t(item.title)));

    push("/documents", t("Правовая информация"));
    return list;
  }, [options?.menu, t]);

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

  const host =
    typeof window !== "undefined" ? window.location.hostname : "yooapp.ru";

  // закрытие по Esc (для десктопной панели)
  useEffect(() => {
    if (!show) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [show, onClose]);

  const content = (
    <div className="menu-panel__body">
      {cities?.length > 1 && (
        <button
          type="button"
          className="menu-panel__city"
          onClick={() => {
            onClose();
            onOpenCity?.();
          }}
        >
          <IoLocationOutline />
          <span>
            {t("Ваш город")}: <b>{city?.title ?? options?.title}</b>
          </span>
          <IoChevronForwardOutline />
        </button>
      )}

      <nav className="menu-panel__nav">
        <ul>
          {links.map((link, index) => (
            <li key={index}>
              <Link to={link.href} onClick={onClose}>
                <span>{link.title}</span>
                <IoChevronForwardOutline />
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {(phones[0] || socials.length > 0) && (
        <div className="menu-panel__contacts">
          {phones[0] && (
            <>
              <a href={"tel:" + phones[0]} className="menu-panel__phone">
                <IoCallOutline />
                <span>{phones[0]}</span>
              </a>
              <ClientOnly>
                {selectedAffiliate?.options?.work?.length > 0 && (
                  <WorkHours work={selectedAffiliate.options.work} />
                )}
              </ClientOnly>
            </>
          )}

          {socials.length > 0 && (
            <div className="menu-panel__socials">
              {socials.map(({ key, Icon, href }) => (
                <a
                  key={key}
                  href={href.value}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={key}
                >
                  <Icon />
                </a>
              ))}
            </div>
          )}
        </div>
      )}

      {hasApp && (
        <div className="menu-panel__app">
          <div className="menu-panel__app-text">
            <b>{t("Скачайте приложение")}</b>
            <span>{t("Бонусы и заказы в один клик")}</span>
            <div className="menu-panel__badges">
              {options?.app?.accountApple && options?.app?.titleIos && (
                <a
                  href={appStoreHref}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label="App Store"
                >
                  <img src={AppStore} alt="App Store" />
                </a>
              )}
              <a
                href={googlePlayHref}
                target="_blank"
                rel="noreferrer noopener"
                aria-label="Google Play"
              >
                <img src={GooglePlay} alt="Google Play" />
              </a>
            </div>
          </div>
          <button
            type="button"
            className="menu-panel__qr"
            onClick={() => {
              onClose();
              onOpenApp?.();
            }}
            aria-label={t("Показать QR-код")}
          >
            <QRCode
              size={64}
              fgColor="#111114"
              bgColor="#ffffff"
              value={"https://" + host + "/redirect/app"}
              viewBox={"0 0 64 64"}
            />
          </button>
        </div>
      )}

      {!options?.branding && (
        <div className="menu-panel__credit">
          <a href="https://yooapp.ru" target="_blank" rel="noreferrer noopener">
            {t("Разработано на платформе")} <b>yooapp</b>
          </a>
        </div>
      )}
    </div>
  );

  if (isMobile) {
    return (
      <Offcanvas
        show={show}
        onHide={onClose}
        placement="start"
        className="menu-drawer"
      >
        <div className="menu-drawer__head">
          <Link to="/" onClick={onClose} className="menu-drawer__logo">
            <img src={logoSrc} alt={options?.title ?? "YOOAPP"} />
          </Link>
          <button
            type="button"
            className="offcanvas-close"
            onClick={onClose}
            aria-label={t("Закрыть")}
          >
            <IoCloseOutline />
          </button>
        </div>
        {content}
      </Offcanvas>
    );
  }

  return (
    <>
      <div
        className={"menu-popover__overlay" + (show ? " open" : "")}
        onClick={onClose}
        aria-hidden="true"
      />
      <div className={"menu-popover" + (show ? " open" : "")} role="menu">
        <div className="menu-popover__head">
          <Link to="/" onClick={onClose} className="menu-popover__logo">
            <img src={logoSrc} alt={options?.title ?? "YOOAPP"} />
          </Link>
          <button
            type="button"
            className="offcanvas-close"
            onClick={onClose}
            aria-label={t("Закрыть")}
          >
            <IoCloseOutline />
          </button>
        </div>
        {content}
      </div>
    </>
  );
}

function WorkHours({ work }) {
  const { t } = useTranslation();
  const index = new Date().getDay();
  const today = work?.[index === 0 ? 6 : index - 1];
  if (!today?.start || !today?.end) return null;

  return (
    <div className="site-footer__hours">
      {t("Сегодня")}: {today.start} — {today.end}
    </div>
  );
}
