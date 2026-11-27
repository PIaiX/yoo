"use client";

import { useEffect, useMemo, useState } from "react";
import { Modal } from "react-bootstrap";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { IoCloseOutline, IoLocationOutline, IoTimeOutline } from "react-icons/io5";
import { editDeliveryCheckout } from "@/store/reducers/checkoutSlice";
import { mainAffiliateEdit } from "@/store/reducers/affiliateSlice";
import { mainAddressEdit } from "@/store/reducers/addressSlice";

/**
 * Окно выбора способа получения: доставка или самовывоз.
 *  - самовывоз: список филиалов + время ожидания;
 *  - доставка: список адресов (или приглашение добавить адрес) + время доставки.
 */
export default function DeliveryModal({ show, onClose, initialTab }) {
  const { t } = useTranslation();
  const dispatch = useDispatch();

  const options = useSelector((state) => state.settings.options);
  const delivery = useSelector((state) => state.checkout.delivery);
  const affiliates = useSelector((state) => state.affiliate.items);
  const selectedAffiliate = useSelector((state) => state.affiliate.active);
  const zones = useSelector((state) => state.affiliate.zones);
  const city = useSelector((state) => state.affiliate.city);
  const addresses = useSelector((state) => state.address.items);
  const selectedAddress = useSelector((state) => state.address.active);
  const cartZone = useSelector((state) => state.cart.zone);
  const isAuth = useSelector((state) => state.auth.isAuth);

  const tabs = useMemo(() => {
    const list = [];
    if (options?.delivery?.status) list.push({ value: "delivery", title: t("Доставка") });
    if (options?.pickup?.status) list.push({ value: "pickup", title: t("Самовывоз") });
    if (options?.hall?.status) list.push({ value: "hall", title: t("В зале") });
    return list;
  }, [options?.delivery?.status, options?.pickup?.status, options?.hall?.status, t]);

  const [tab, setTab] = useState(initialTab || delivery || "delivery");

  // синхронизируем вкладку только при открытии окна, чтобы клик по вкладке
  // не откатывался стором
  useEffect(() => {
    if (show) setTab(initialTab || delivery || "delivery");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show]);

  const zoneFor = (affiliateId) =>
    zones?.find((zone) => Number(zone.affiliateId) === Number(affiliateId));

  const pickupZone = zoneFor(selectedAffiliate?.id);
  const deliveryZone =
    cartZone?.data && cartZone.data !== false ? cartZone.data : null;

  // для доставки: сначала посчитанная зона адреса, затем зона филиала
  const waitTime =
    tab === "pickup"
      ? pickupZone?.time
      : deliveryZone?.time ?? pickupZone?.time ?? null;

  const pickTab = (value) => {
    setTab(value);
    dispatch(editDeliveryCheckout(value));
  };

  const pickAffiliate = (item) => {
    dispatch(mainAffiliateEdit(item));
  };

  const pickAddress = (item) => {
    dispatch(mainAddressEdit(item));
  };

  return (
    <Modal
      show={show}
      onHide={onClose}
      centered
      scrollable
      className="glass-modal delivery-modal"
    >
      <div className="glass-modal__head">
        <span className="glass-modal__title">
          {t("Способ получения")}
          {city?.title ? ` · ${city.title}` : ""}
        </span>
        <button
          type="button"
          className="offcanvas-close"
          onClick={onClose}
          aria-label={t("Закрыть")}
        >
          <IoCloseOutline />
        </button>
      </div>

      <div className="delivery-modal__tabs" role="tablist">
        {tabs.map((item) => (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={tab === item.value}
            className={"delivery-modal__tab" + (tab === item.value ? " active" : "")}
            onClick={() => pickTab(item.value)}
          >
            {item.title}
          </button>
        ))}
      </div>

      <div className="glass-modal__body delivery-modal__body">
        {tab === "pickup" && (
          <>
            {affiliates?.length > 0 ? (
              <ul className="delivery-list">
                {affiliates.map((item) => {
                  const zone = zoneFor(item.id);
                  const active = Number(selectedAffiliate?.id) === Number(item.id);
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        className={"delivery-item" + (active ? " active" : "")}
                        onClick={() => pickAffiliate(item)}
                      >
                        <IoLocationOutline className="delivery-item__icon" />
                        <span className="delivery-item__text">
                          <b>{item.title || item.full}</b>
                          {item.title && item.full && (
                            <span className="delivery-item__desc">{item.full}</span>
                          )}
                          {/* {zone?.time ? (
                            <span className="delivery-item__meta">
                              <IoTimeOutline /> {t("ожидание")} ~ {zone.time} {t("мин")}
                            </span>
                          ) : null} */}
                        </span>
                        <span
                          className={"delivery-item__check" + (active ? " on" : "")}
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="delivery-empty">{t("Нет доступных филиалов")}</p>
            )}
          </>
        )}

        {tab === "delivery" && (
          <>
            {addresses?.length > 0 ? (
              <ul className="delivery-list">
                {addresses.map((item) => {
                  const active = Number(selectedAddress?.id) === Number(item.id);
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        className={"delivery-item" + (active ? " active" : "")}
                        onClick={() => pickAddress(item)}
                      >
                        <IoLocationOutline className="delivery-item__icon" />
                        <span className="delivery-item__text">
                          <b>{item.title || item.street || item.full}</b>
                          {item.full && item.full !== item.street && (
                            <span className="delivery-item__desc">{item.full}</span>
                          )}
                        </span>
                        <span
                          className={"delivery-item__check" + (active ? " on" : "")}
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="delivery-empty">
                <p>{t("Добавьте адрес доставки")}</p>
                <Link
                  to={isAuth ? "/account/addresses/add" : "/login"}
                  className="btn btn-primary btn-sm"
                  onClick={onClose}
                >
                  {t("Добавить адрес")}
                </Link>
              </div>
            )}

            {addresses?.length > 0 && (
              <Link
                to={isAuth ? "/account/addresses/add" : "/login"}
                className="delivery-modal__add"
                onClick={onClose}
              >
                + {t("Добавить адрес")}
              </Link>
            )}
          </>
        )}

        {tab === "hall" && (
          <p className="delivery-empty">{t("Заказ в зале доступен в приложении")}</p>
        )}
      </div>

      <div className="delivery-modal__foot">
        <span className="delivery-modal__time">
          {waitTime ? (
            <>
              <IoTimeOutline /> {t("Время ожидания")} ~ {waitTime} {t("мин")}
            </>
          ) : (
            tab === "delivery"
              ? t("Выберите адрес, чтобы увидеть время доставки")
              : t("Выберите филиал")
          )}
        </span>
        <button type="button" className="btn btn-primary btn-sm" onClick={onClose}>
          {t("Готово")}
        </button>
      </div>
    </Modal>
  );
}
