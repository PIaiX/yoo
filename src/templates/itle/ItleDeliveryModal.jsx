"use client";

import { useEffect, useMemo, useState } from "react";
import { Modal } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { Map, YMaps } from "@pbe/react-yandex-maps";
import { editDeliveryCheckout } from "@/store/reducers/checkoutSlice";
import { mainAffiliateEdit, updateCity } from "@/store/reducers/affiliateSlice";
import { mainAddressEdit } from "@/store/reducers/addressSlice";
import { affiliateAddress, affiliateCity } from "./lib";

const PinIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11Z" />
    <circle cx="12" cy="10" r="2.6" />
  </svg>
);

const ShopIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M4 10h16M5 10V7.5L7 4h10l2 3.5V10M4 10v9h16v-9" />
  </svg>
);

/**
 * Окно выбора способа получения в стиле старого сайта: слева тёмная карта,
 * справа — вкладки «Доставка / Самовывоз», город, адреса профиля или
 * филиалы, внизу «Закажу сюда».
 *
 * Логика — как в core DeliveryModal: editDeliveryCheckout, mainAddressEdit,
 * mainAffiliateEdit, updateCity. Карта статичная (drag/zoom выключены),
 * центр — выбранный адрес/филиал, маркер — наш diamond.
 */
export default function ItleDeliveryModal({ show, onClose }) {
  const dispatch = useDispatch();
  const delivery = useSelector((state) => state.checkout.delivery);
  const addresses = useSelector((state) => state.address.items ?? []);
  const selectedAddress = useSelector((state) => state.address.active);
  const affiliates = useSelector((state) => state.affiliate.items ?? []);
  const selectedAffiliate = useSelector((state) => state.affiliate.active);
  const cities = useSelector((state) => state.affiliate.cities ?? []);
  const city = useSelector((state) => state.affiliate.city);
  const isAuth = useSelector((state) => state.auth.isAuth);

  const [tab, setTab] = useState(delivery === "pickup" ? "pickup" : "delivery");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (show) setTab(delivery === "pickup" ? "pickup" : "delivery");
  }, [show, delivery]);

  const addressList = useMemo(() => (addresses ?? []).filter(Boolean), [addresses]);
  const branchList = useMemo(() => (affiliates ?? []).filter(Boolean), [affiliates]);

  const addressCoords = selectedAddress?.coordinates || selectedAddress || null;
  const affiliateCoords = selectedAffiliate?.options?.coordinates || null;
  const coords =
    tab === "delivery"
      ? addressCoords?.lat && (addressCoords?.lon || addressCoords?.lng)
        ? [Number(addressCoords.lat), Number(addressCoords.lon ?? addressCoords.lng)]
        : affiliateCoords?.lat
          ? [Number(affiliateCoords.lat), Number(affiliateCoords.lon)]
          : [55.796127, 49.106405]
      : affiliateCoords?.lat
        ? [Number(affiliateCoords.lat), Number(affiliateCoords.lon)]
        : [55.796127, 49.106405];

  const pickTab = (value) => {
    setTab(value);
    dispatch(editDeliveryCheckout(value));
  };

  const pickAddress = (item) => {
    dispatch(mainAddressEdit(item));
    dispatch(editDeliveryCheckout("delivery"));
  };

  const pickBranch = (item) => {
    dispatch(mainAffiliateEdit(item));
    dispatch(editDeliveryCheckout("pickup"));
  };

  const pickCity = (event) => {
    const value = event.target.value;
    const next = (cities ?? []).find((item) => String(item.id) === String(value));
    if (!next) return;
    dispatch(updateCity(next));
    if (next.affiliates?.length > 0) dispatch(mainAffiliateEdit(next.affiliates[0]));
  };

  const ready = tab === "delivery" ? Boolean(selectedAddress?.id) : Boolean(selectedAffiliate?.id);

  return (
    <Modal
      show={show}
      onHide={onClose}
      centered
      size="lg"
      fullscreen="sm-down"
      className="it-dmodal"
    >
      <div className="it-dmodal__grid">
        <div className="it-dmodal__map">
          <div className="it-dmodal__map-canvas">
            {mounted && show && (
              <YMaps>
                <Map
                  key={`${coords[0]}-${coords[1]}`}
                  state={{ center: coords, zoom: 15 }}
                  width="100%"
                  height="100%"
                  controls={[]}
                  options={{
                    suppressMapOpenBlock: true,
                    drag: false,
                    scrollZoom: false,
                    yandexMapDisablePoiInteractivity: true,
                  }}
                />
              </YMaps>
            )}
          </div>
          <span className="it-dmodal__pin" aria-hidden="true" />
        </div>

        <div className="it-dmodal__panel">
          <div className="it-dmodal__tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={tab === "delivery"}
              className={`it-dmodal__tab${tab === "delivery" ? " is-active" : ""}`}
              onClick={() => pickTab("delivery")}
            >
              Доставка
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "pickup"}
              className={`it-dmodal__tab${tab === "pickup" ? " is-active" : ""}`}
              onClick={() => pickTab("pickup")}
            >
              Самовывоз
            </button>
          </div>

          <div className="it-dmodal__city">
            <span>Ваш город</span>
            {cities?.length > 1 ? (
              <select value={city?.id ?? ""} onChange={pickCity} aria-label="Город">
                {cities.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.title}
                  </option>
                ))}
              </select>
            ) : (
              <b>{city?.title || "Казань"}</b>
            )}
          </div>

          {tab === "delivery" && addressList.length > 0 && (
            <Link
              to={isAuth ? "/account/addresses/add" : "/login"}
              className="it-dmodal__add"
              onClick={onClose}
            >
              Добавить новый адрес
            </Link>
          )}

          <div className="it-dmodal__body">
            {tab === "delivery" ? (
              addressList.length > 0 ? (
                <ul className="it-dmodal__list">
                  {addressList.map((item) => {
                    const active = Number(selectedAddress?.id) === Number(item.id);
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          className={`it-dmodal__item${active ? " is-active" : ""}`}
                          onClick={() => pickAddress(item)}
                        >
                          <span className="it-dmodal__radio" />
                          <span className="it-dmodal__text">
                            <b>{item.title || item.street || item.full}</b>
                            <i>{item.full || [item.street, item.home].filter(Boolean).join(", ")}</i>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="it-dmodal__empty">
                  <PinIcon />
                  <p>Добавьте адрес доставки, чтобы мы привезли заказ</p>
                  <Link
                    to={isAuth ? "/account/addresses/add" : "/login"}
                    className="it-btn it-btn--red"
                    onClick={onClose}
                  >
                    Добавить адрес
                  </Link>
                </div>
              )
            ) : branchList.length > 0 ? (
              <ul className="it-dmodal__list">
                {branchList.map((item) => {
                  const active = Number(selectedAffiliate?.id) === Number(item.id);
                  const address = [affiliateCity(item) || city?.title || "", affiliateAddress(item)]
                    .filter(Boolean)
                    .join(", ");
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        className={`it-dmodal__item${active ? " is-active" : ""}`}
                        onClick={() => pickBranch(item)}
                      >
                        <span className="it-dmodal__radio" />
                        <span className="it-dmodal__text">
                          <b>{item.title || address || "Филиал"}</b>
                          {item.title && address ? <i>{address}</i> : null}
                        </span>
                        <span className="it-dmodal__icon">
                          <ShopIcon />
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="it-dmodal__empty">
                <ShopIcon />
                <p>Нет доступных филиалов в этом городе</p>
              </div>
            )}
          </div>

          <div className="it-dmodal__foot">
            <button
              type="button"
              className="it-btn it-btn--red it-dmodal__submit"
              onClick={onClose}
              disabled={!ready && addressList.length > 0}
            >
              Закажу сюда
            </button>
          </div>
        </div>
      </div>

      <button type="button" className="it-dmodal__close" onClick={onClose} aria-label="Закрыть">
        ×
      </button>
    </Modal>
  );
}
