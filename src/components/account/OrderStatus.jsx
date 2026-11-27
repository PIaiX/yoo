"use client";

import { memo } from "react";
import { useTranslation } from "react-i18next";
import { statusData } from "../../helpers/all";

/**
 * Статус заказа.
 *
 * Собственная разметка вместо общего `Status` (тот вставляет legacy-gif и
 * инлайновый цвет фона, из-за чего карточка «плыла»):
 * точка с мягким пульсом, подпись и полупрозрачный фон цвета статуса.
 */
const STATUS_TONE = {
  new: "#ffab00",
  processing: "#8b95a5",
  reservation: "#ab41ff",
  preparing: "#3366ff",
  prepared: "#ffab00",
  done: "#00ab55",
  canceled: "#ff5630",
};

const OrderStatus = memo(({ statuses = [], color, value, label }) => {
  const { t } = useTranslation();

  const active =
    (Array.isArray(statuses) && statuses.length > 0
      ? statuses.find((item) => item?.end === null) ?? statuses[0]
      : null) ?? null;

  const statusValue = active?.status?.value ?? value ?? "new";
  const tone =
    color || active?.status?.color || STATUS_TONE[statusValue] || "#8b95a5";
  const text =
    label ??
    t(statusData[statusValue]?.text ?? statusData.new?.text ?? "В обработке");

  const isLive = !["done", "canceled"].includes(statusValue);

  return (
    <span
      className={
        "order-status" + (isLive ? " order-status--live" : " order-status--idle")
      }
      style={{ "--status-tone": tone }}
    >
      <i className="order-status__dot" aria-hidden="true" />
      <span className="order-status__text">{text}</span>
    </span>
  );
});

export default OrderStatus;
