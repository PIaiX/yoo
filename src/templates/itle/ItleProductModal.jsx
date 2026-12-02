"use client";

import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useParams } from "react-router-dom";
import { Modal } from "react-bootstrap";
import { NotificationManager } from "react-notifications";
import {
  customPrice,
  groupByCategoryIdToArray,
  sortMain,
} from "@/helpers/all";
import { getProduct } from "@/services/product";
import { updateCart } from "@/services/cart";
import { formatWeight, mediaUrl } from "./lib";

const CloseIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);

/**
 * Уникальная карточка блюда по макету Figma. Открывается по /product/:id
 * (как и default-модалка), данные берёт из сервиса конструктора, кладёт
 * товар в корзину через updateCart — логика та же, что в ядре.
 */
export default function ItleProductModal({
  productId: outerId = null,
  onClose = null,
  onLoaded = null,
} = {}) {
  const dispatch = useDispatch();
  const params = useParams();
  const { hash } = useLocation();
  const options = useSelector((state) => state.settings.options);
  const affiliate = useSelector((state) => state.affiliate.active);

  const productId = outerId || params?.productId || (hash ? hash.slice(1) : null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [selected, setSelected] = useState({});
  const [additions, setAdditions] = useState({});
  const [count, setCount] = useState(1);

  useEffect(() => {
    if (!productId) {
      setOpen(false);
      return;
    }
    setOpen(true);
    setLoading(true);
    setCount(1);
    setSelected({});
    setAdditions({});
    getProduct({
      id: productId,
      affiliateId: affiliate?.id ?? false,
      required: true,
      multiBrand: options?.multiBrand,
      type: "site",
    })
      .then((res) => {
        const groups =
          Array.isArray(res?.modifiers) && res.modifiers.length > 0
            ? groupByCategoryIdToArray(
                options?.brand?.options?.priceAffiliateType
                  ? res.modifiers.filter((item) => item?.modifierOptions?.length > 0)
                  : res.modifiers
              )
            : [];
        const initial = {};
        groups.forEach((group, groupIndex) => {
          const main = group.modifiers?.find((item) => item.main) || group.modifiers?.[0];
          if (main) initial[group.modifiers[0].categoryId ?? groupIndex] = main;
        });
        setSelected(initial);
        setData({ ...res, groups });
        onLoaded?.(res);
      })
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [productId, affiliate?.id, options?.multiBrand, onLoaded]);

  const close = () => {
    setOpen(false);
    if (onClose) {
      onClose();
      return;
    }
    if (typeof window !== "undefined") {
      window.history.replaceState(null, null, window.location.origin + "/");
    }
  };

  const groups = data?.groups ?? [];
  const additionsList = Array.isArray(data?.additions) ? data.additions : [];

  const total = useMemo(() => {
    if (!data?.id) return 0;
    const selectedModifiers = Object.values(selected).filter(Boolean);
    const modifierSum = selectedModifiers.reduce(
      (sum, item) => sum + Number(item?.price || 0),
      0
    );
    const additionSum = Object.values(additions)
      .filter(Boolean)
      .reduce((sum, item) => sum + Number(item?.price || 0), 0);
    const base = data?.options?.modifierPriceSum
      ? Number(data.price || 0) + modifierSum
      : modifierSum || Number(data.price || 0);
    return (base + additionSum) * count;
  }, [data, selected, additions, count]);

  const addToCart = () => {
    const image = sortMain(data?.medias ?? [])[0]?.media ?? null;
    dispatch(
      updateCart({
        id: data.id,
        options: data.options,
        title: data.title,
        description: data.description,
        type: data.type,
        enegry: data.enegry,
        price: data.price,
        discount: data.discount,
        code: data.code,
        categoryId: data.categoryId,
        medias: data.medias ?? (image ? [{ media: image }] : []),
        modifiers: groups.flatMap((group) => group.modifiers ?? []),
        additions: additionsList,
        wishes: [],
        cart: {
          count,
          modifiers: Object.values(selected).filter(Boolean),
          additions: Object.values(additions).filter(Boolean),
          wishes: [],
        },
      })
    );
    NotificationManager.success("Товар добавлен в корзину");
    close();
  };

  const toggleAddition = (addition) => {
    setAdditions((value) => ({
      ...value,
      [addition.id]: value[addition.id] ? null : addition,
    }));
  };

  if (!productId) return null;

  const image = mediaUrl(data?.medias, "product");
  const weight = formatWeight(data?.energy?.weight, data?.energy?.weightType);

  return (
    <Modal
      show={open}
      onHide={close}
      centered
      size="xl"
      scrollable
      className="it-dish-modal"
      contentClassName="it-dish-modal__content"
    >
      <button type="button" className="it-dish-modal__close" onClick={close} aria-label="Закрыть">
        <CloseIcon />
      </button>

      {loading || !data ? (
        <div className="it-dish-modal__loading">Загружаем блюдо…</div>
      ) : (
        <div className="it-dish-modal__grid">
          <div className="it-dish-modal__media">
            {image ? (
              <img src={image} alt={data.title} />
            ) : (
              <span className="it-dish-modal__noimg" />
            )}
          </div>

          <div className="it-dish-modal__body">
            {weight && <p className="it-dish-modal__weight">{weight}</p>}
            <h2>{data.title}</h2>
            {data.description && <p className="it-dish-modal__desc">{data.description}</p>}

            {groups.length > 0 && (
              <>
                <p className="it-dish-modal__label">Добавить по вкусу</p>
                <div className="it-dish-modal__mods">
                  {groups.map((group, groupIndex) => (
                    <div className="it-dish-modal__mod-group" key={group.id ?? groupIndex}>
                      {group.modifiers.map((modifier) => {
                        const key = modifier.categoryId ?? groupIndex;
                        const active = selected[key]?.id === modifier.id;
                        return (
                          <button
                            type="button"
                            key={modifier.id}
                            className={`it-mod${active ? " is-active" : ""}`}
                            onClick={() =>
                              setSelected((value) => ({ ...value, [key]: modifier }))
                            }
                          >
                            <span className="it-mod__dot" />
                            <span className="it-mod__title">{modifier.title}</span>
                            <span className="it-mod__price">
                              {modifier.price ? customPrice(modifier.price) : ""}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </>
            )}

            {additionsList.length > 0 && (
              <>
                <p className="it-dish-modal__label">Дополнительно</p>
                <div className="it-dish-modal__mods">
                  {additionsList.map((addition) => {
                    const active = Boolean(additions[addition.id]);
                    return (
                      <button
                        type="button"
                        key={addition.id}
                        className={`it-mod${active ? " is-active" : ""}`}
                        onClick={() => toggleAddition(addition)}
                      >
                        <span className="it-mod__dot" />
                        <span className="it-mod__title">{addition.title}</span>
                        <span className="it-mod__price">{customPrice(addition.price)}</span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            <div className="it-dish-modal__footer">
              <div className="it-count">
                <button type="button" onClick={() => setCount((v) => Math.max(1, v - 1))}>
                  −
                </button>
                <span>{count}</span>
                <button type="button" onClick={() => setCount((v) => v + 1)}>
                  +
                </button>
              </div>
              <button type="button" className="it-btn it-btn--red it-dish-modal__add" onClick={addToCart}>
                Добавить в корзину · {customPrice(total)}
              </button>
            </div>

            {data?.enegry && (
              <ul className="it-dish-modal__energy">
                {data.enegry.fat > 0 && <li>Жиры · {data.enegry.fat} г</li>}
                {data.enegry.carbohydrate > 0 && <li>Углеводы · {data.enegry.carbohydrate} г</li>}
                {data.enegry.kkal > 0 && <li>Энерг. ценность · {data.enegry.kkal} ккал</li>}
                {data.enegry.protein > 0 && <li>Белки · {data.enegry.protein} г</li>}
              </ul>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}
