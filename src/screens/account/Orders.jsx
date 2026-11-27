"use client";

import moment from "moment-timezone";
import React, { useEffect, useLayoutEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import {
  HiOutlineChevronRight,
  HiOutlineMapPin,
  HiOutlineBanknotes,
  HiOutlineTruck,
  HiOutlineShoppingBag,
} from "react-icons/hi2";
import { useTranslation } from "react-i18next";
import Empty from "../../components/Empty";
import EmptyOrders from "../../components/empty/orders";
import Meta from "../../components/Meta";
import OrderStatus from "../../components/account/OrderStatus";
import Loader from "../../components/utils/Loader";
import socket from "../../config/socket";
import {
  customPrice,
  deliveryData,
  getImageURL,
  paymentData,
} from "../../helpers/all";
import { getOrders } from "../../services/order";
import { checkAuth } from "../../services/auth";
import { setUser } from "../../store/reducers/authSlice";
import AccountTitleReturn from "../../components/AccountTitleReturn";
import { updateNotification } from "../../store/reducers/notificationSlice";

const orderTotal = (order) =>
  (order?.total ?? 0) -
  (order?.pickupDiscount ?? 0) -
  (order?.discount ?? 0) -
  (order?.pointWriting ?? 0) +
  (order?.deliveryPrice ?? 0);

const OrderCard = ({ order, onClick }) => {
  const { t } = useTranslation();
  const products = Array.isArray(order?.products) ? order.products : [];

  const thumbs = products
    .map((product) =>
      Array.isArray(product?.medias) && product.medias.length > 0
        ? getImageURL({ path: product.medias, size: "mini" })
        : null
    )
    .filter(Boolean)
    .slice(0, 3);

  const count = products.reduce((sum, item) => sum + (item?.count ?? 1), 0);
  const hidden = products.length - thumbs.length;

  const address =
    order?.delivery === "pickup"
      ? order?.affiliate?.[0]?.full ?? order?.affiliate?.[0]?.title ?? null
      : [order?.street, order?.home].filter(Boolean).join(" ") || null;

  return (
    <li>
      <button type="button" className="order-card" onClick={onClick}>
        <div className="order-card__head">
          <span className="order-card__number">
            #{order.uid ? String(order.uid).toUpperCase() : order.id}
          </span>
          <span className="order-card__date">
            {moment(order.createdAt).format("D MMMM, HH:mm")}
          </span>
          <OrderStatus statuses={order.statuses} color={order.statusColor} />
        </div>

        <div className="order-card__info">
          {thumbs.length > 0 && (
            <div className="order-card__thumbs">
              {thumbs.map((src, index) => (
                <img key={index} src={src} alt="" loading="lazy" />
              ))}
              {hidden > 0 && (
                <span className="order-card__more">+{hidden}</span>
              )}
            </div>
          )}

          <ul className="order-card__meta">
            <li>
              <HiOutlineTruck />
              <span>{t(deliveryData[order.delivery] ?? "Доставка")}</span>
            </li>
            <li>
              <HiOutlineBanknotes />
              <span>
                {t(paymentData[order.payment] ?? "Картой при получении")}
              </span>
            </li>
            {address && (
              <li>
                <HiOutlineMapPin />
                <span>{address}</span>
              </li>
            )}
          </ul>
        </div>

        <div className="order-card__foot">
          <span className="order-card__count">
            {count} {t("товаров")}
          </span>
          <span className="order-card__total">
            {customPrice(orderTotal(order))}
          </span>
          <HiOutlineChevronRight className="order-card__arrow" />
        </div>
      </button>
    </li>
  );
};
const Orders = () => {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const [orders, setOrders] = useState({
    loading: true,
    items: [],
    pagination: {},
  });
  const navigate = useNavigate();

  const onLoadUser = async () => {
    await checkAuth().then((auth) => auth && dispatch(setUser(auth)));
  };

  useLayoutEffect(() => {
    dispatch(updateNotification({ order: -1 }));
    getOrders()
      .then((res) => setOrders((data) => ({ ...data, loading: false, ...res })))
      .catch(() => setOrders((data) => ({ ...data, loading: false })));
  }, []);

  useEffect(() => {
    socket.on("orders/" + user.id, (data) => {
      if (data?.statuses?.length > 0) {
        let newOrders = orders.items.map((e) => (e.id === data.id ? data : e));
        if (newOrders) {
          setOrders({ loading: false, items: newOrders });
        }
      }

      onLoadUser();
    });
    return () => {
      socket.off("orders/" + user.id);
    };
  }, [orders.items]);

  if (orders?.loading) {
    return <Loader full />;
  }

  if (!Array.isArray(orders.items) || orders.items.length <= 0) {
    return (
      <>
        <Meta title={t("Заказы")} />
        <Empty
          mini
          text={t("Заказов пока нет")}
          desc={t("Перейдите к меню, чтобы сделать первый заказ")}
          image={() => <EmptyOrders />}
          button={
            <Link className="btn-primary" to="/">
              {t("Перейти в меню")}
            </Link>
          }
        />
      </>
    );
  }

  return (
    <section className="sec-orders">
      <Meta title={t("Заказы")} />
      <AccountTitleReturn title={t("Заказы")} />

      <ul className="order-cards">
        {orders.items.map((order) => (
          <OrderCard
            key={order.id}
            order={order}
            onClick={() => navigate("/account/orders/" + order.id)}
          />
        ))}
      </ul>

      {orders?.pagination?.totalPages > 1 && (
        <p className="text-muted fs-09 mt-3">
          {t("Заказов")}: {orders.pagination.totalItems}
        </p>
      )}
    </section>
  );
};

export default Orders;
