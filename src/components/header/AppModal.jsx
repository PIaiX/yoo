"use client";

import { Modal } from "react-bootstrap";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import QRCode from "react-qr-code";
import {
  IoCloseOutline,
  IoGiftOutline,
  IoFlashOutline,
  IoNotificationsOutline,
} from "react-icons/io5";

const AppStore = "/imgs/appstore.svg";
const GooglePlay = "/imgs/googleplay.svg";

/**
 * Блок «Скачайте приложение»: не модальное окно с заголовком, а полноценный
 * промо-экран — преимущества, QR и кнопки маркетов. Адаптирован под мобильные.
 */
export default function AppModal({ show, onClose }) {
  const { t } = useTranslation();
  const options = useSelector((state) => state.settings.options);
  const app = options?.app ?? {};
  const host =
    typeof window !== "undefined" ? window.location.hostname : "yooapp.ru";

  const appStoreHref =
    "https://apps.apple.com/ru/app/" +
    (app?.titleIos?.length > 0
      ? app.titleIos
      : app?.nameIos?.length > 0
      ? app.nameIos
      : app?.name ?? "") +
    (app?.accountApple ? "/id" + app.accountApple : "");

  const googlePlayHref =
    "https://play.google.com/store/apps/details?id=" +
    (app?.nameAndroid?.length > 0 ? app.nameAndroid : app?.name ?? "");

  const hasApple = Boolean(app?.accountApple && app?.titleIos);

  return (
    <Modal
      show={show}
      onHide={onClose}
      centered
      size="lg"
      className="app-download-modal"
      contentClassName="app-download-modal__content"
    >
      <button
        type="button"
        className="app-download__close"
        onClick={onClose}
        aria-label={t("Закрыть")}
      >
        <IoCloseOutline />
      </button>

      <div className="app-download">
        <div className="app-download__main">
          <span className="app-download__eyebrow">
            {t("Мобильное приложение")}
          </span>
          <h3 className="app-download__title">
            {t("Заказывайте ещё удобнее")}
          </h3>
          <p className="app-download__subtitle">
            {t("Скидки, бонусы и любимые блюда — в один клик")}
          </p>

          <ul className="app-download__features">
            <li>
              <IoGiftOutline />
              <span>{t("Бонусы за каждый заказ")}</span>
            </li>
            <li>
              <IoFlashOutline />
              <span>{t("Повтор заказа в один тап")}</span>
            </li>
            <li>
              <IoNotificationsOutline />
              <span>{t("Уведомления о статусе заказа")}</span>
            </li>
          </ul>

          <div className="app-download__badges">
            {hasApple && (
              <a
                className="app-download__badge"
                href={appStoreHref}
                target="_blank"
                rel="noreferrer noopener"
                aria-label="App Store"
              >
                <img src={AppStore} alt="App Store" />
              </a>
            )}
            <a
              className="app-download__badge"
              href={googlePlayHref}
              target="_blank"
              rel="noreferrer noopener"
              aria-label="Google Play"
            >
              <img src={GooglePlay} alt="Google Play" />
            </a>
          </div>
        </div>

        <div className="app-download__aside">
          <div className="app-download__qr">
            <QRCode
              size={132}
              fgColor="#111114"
              bgColor="#ffffff"
              value={"https://" + host + "/redirect/app"}
              viewBox={"0 0 132 132"}
            />
          </div>
          <span className="app-download__qr-caption">
            {t("Наведите камеру телефона")}
          </span>
          <img
            className="app-download__phone"
            src="/imgs/phone.png"
            alt=""
            aria-hidden="true"
          />
        </div>
      </div>
    </Modal>
  );
}
