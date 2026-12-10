"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import moment from "moment-timezone";
import { useDispatch, useSelector } from "react-redux";
import socket from "@/config/socket";
import i18n, { detectLanguage } from "@/helpers/i18n";
import {
  convertColor,
  getImageURL,
  languageCode,
  setClassName,
  setCssColor,
} from "@/helpers/all";
import { checkAuth, logout } from "@/services/auth";
import { getDelivery } from "@/services/order";
import { getOptions } from "@/services/option";
import { updateAddresses } from "@/store/reducers/addressSlice";
import {
  updateAffiliate,
  updateCities,
  updateZone,
} from "@/store/reducers/affiliateSlice";
import {
  setAuth,
  setLoadingLogin,
  setToken,
  setUser,
} from "@/store/reducers/authSlice";
import { cartZone } from "@/store/reducers/cartSlice";
import { editDeliveryCheckout } from "@/store/reducers/checkoutSlice";
import { updateNotification } from "@/store/reducers/notificationSlice";
import {
  updateIp,
  updateOptions,
  updateSettingsCity,
  updateSettingsCountry,
} from "@/store/reducers/settingsSlice";
import { updateStatus } from "@/store/reducers/statusSlice";

/**
 * Порт bootstrap-логики из CRA-точки входа (src/App.jsx):
 * тема/цвета/фавикон из конфига, socket-подписки, выбор города по IP,
 * обновление конфига раз в час и проверка авторизации.
 *
 * Всё выполняется в useEffect, поэтому серверный HTML уже содержит контент.
 */
const AppBootstrap = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const isFirstRender = useRef(true);
  const options = useSelector((state) => state.settings?.options);
  const settingsToken = useSelector((state) => state.settings?.token);
  const selectedAffiliate = useSelector((state) => state.affiliate?.active);
  const delivery = useSelector((state) => state.checkout?.delivery);
  const auth = useSelector((state) => state.auth);
  const city = useSelector((state) => state.affiliate?.city);
  const zone = useSelector((state) => state.cart?.zone);
  const selectedAddress = useSelector((state) => state.address?.active);
  const cart = useSelector((state) => state.cart?.items);
  const apiId = useSelector((state) => state.settings?.apiId);

  /* ---------- язык браузера после монтирования ---------- */
  useEffect(() => {
    const lang = detectLanguage();
    if (lang && i18n.language !== lang && !options?.lang) {
      i18n.changeLanguage(lang);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------- заглушка для несуществующих изображений ---------- */
  useEffect(() => {
    if (typeof document === "undefined") return;

    const FALLBACK = "/imgs/empty-product-image.png";

    const onError = (event) => {
      const target = event.target;
      if (!(target instanceof HTMLImageElement)) return;
      if (target.dataset.fallbackApplied) return;
      if (!target.src || target.src.endsWith(FALLBACK)) return;
      // логотип/фавикон не подменяем товарной заглушкой
      if (target.dataset.noFallback === "true") return;

      target.dataset.fallbackApplied = "1";
      target.classList.add("img-fallback");
      target.src = FALLBACK;
    };

    document.addEventListener("error", onError, true);
    return () => document.removeEventListener("error", onError, true);
  }, []);

  /* ---------- тема ---------- */
  useEffect(() => {
    if (typeof document === "undefined") return;
    const theme = options?.themeType || "light";
    document.documentElement.dataset.theme = theme;
    document.documentElement.setAttribute("data-bs-theme", theme);
  }, [options?.themeType]);

  const hexToRgb = (value) => {
    const hex = String(value || "").trim().replace(/^#/, "");
    if (!/^([0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex)) return null;
    const full =
      hex.length === 3
        ? hex.split("").map((char) => char + char).join("")
        : hex;
    return [
      parseInt(full.slice(0, 2), 16),
      parseInt(full.slice(2, 4), 16),
      parseInt(full.slice(4, 6), 16),
    ].join(", ");
  };

  const updateColor = (values) => {
    if (typeof document === "undefined" || !values?.colorMain) return;
    const main = values.colorMain;
    setCssColor("--main-color", main);
    setCssColor("--main-color-outline", convertColor(main, 0.1));

    // Bootstrap-компоненты и ссылки — тоже цвет бренда.
    setCssColor("--bs-primary", main);
    setCssColor("--bs-link-color", main);
    setCssColor("--bs-link-hover-color", main);
    const rgb = hexToRgb(main);
    if (rgb) {
      setCssColor("--bs-primary-rgb", rgb);
      setCssColor("--bs-link-color-rgb", rgb);
      setCssColor("--bs-link-hover-color-rgb", rgb);
    }

    // Если отдельный цвет кнопки не задан, кнопки следуют основному.
    setCssColor("--main-color-btn", values.colorBtn || main);
    values.colorText && setCssColor("--main-color-text", values.colorText);
    values.colorTextTitle &&
      setCssColor("--main-color-text-title", values.colorTextTitle);
    values.colorTextSubtitle &&
      setCssColor("--main-color-text-subtitle", values.colorTextSubtitle);
    values.themeFont && setClassName("theme-font", values.themeFont);
    values.themeFontSize && setClassName("theme-font-size", values.themeFontSize);
    values.themeFontAlign &&
      setClassName("theme-font-align", values.themeFontAlign);
    values.themeFontTitle &&
      setClassName("theme-font-title", values.themeFontTitle);
    values.themeFontTitleSize &&
      setClassName("theme-font-size-title", values.themeFontTitleSize);
    values.themeFontTitleAlign &&
      setClassName("theme-font-align-title", values.themeFontTitleAlign);
  };

  const updateFavicon = (payload) => {
    if (typeof document === "undefined") return;
    let link = document.querySelector("link[rel~='icon']");
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      document.getElementsByTagName("head")[0].appendChild(link);
    }
    link.href = getImageURL(payload);
  };

  useEffect(() => {
    if (typeof document === "undefined" || !options) return;
    updateColor(options);
    updateFavicon(
      selectedAffiliate?.media
        ? { path: selectedAffiliate.media, type: "affiliate", size: "full" }
        : {
            path: options.favicon,
            type: "all/web/favicon",
            size: "full",
          }
    );
  }, [options, selectedAffiliate]);

  const applyOptions = (res) => {
    if (!res?.options) return;
    updateColor(res.options);

    if (res.options.favicon) {
      updateFavicon({
        path: selectedAffiliate?.media ?? res.options.favicon,
        type: selectedAffiliate?.media ? "affiliate" : "all/web/favicon",
        size: "full",
      });
    }

    dispatch(updateOptions({ options: res.options, token: res.token }));

    if (res.options.lang) {
      const lang = languageCode(res.options.lang);
      i18n.changeLanguage(lang);
      moment.locale(lang);
    }

    const availableDeliveryTypes = [
      ...(res.options?.delivery?.status ? ["delivery"] : []),
      ...(res.options?.pickup?.status ? ["pickup"] : []),
      ...(res.options?.hall?.status ? ["hall"] : []),
      ...(res.options?.feedback?.status ? ["feedback"] : []),
    ];
    const deliveryType = availableDeliveryTypes.find(
      (type) => res.options?.[type]?.status === true
    );
    if (!availableDeliveryTypes.includes(delivery) && deliveryType) {
      dispatch(editDeliveryCheckout(deliveryType));
    }
  };

  const applyCities = (res) => {
    if (!(res?.cities?.length > 0)) return;
    const transformedData = res.cities.map((item) => ({
      ...item,
      affiliates:
        item.relationCities && item.relationCities.length > 0
          ? item.relationCities
              .map((relation) => relation.affiliate)
              .sort((a, b) => {
                if (a.main === b.main) return 0;
                return a.main ? -1 : 1;
              })
          : [],
    }));

    dispatch(updateCities(transformedData));

    if (transformedData[0]?.affiliates?.length > 0) {
      dispatch(
        updateAffiliate(
          city?.id
            ? transformedData.find((e) => e.id === city.id)?.affiliates ??
                transformedData[0].affiliates
            : transformedData[0].affiliates
        )
      );
    }
  };

  const applyStatuses = (res) => {
    if (!(res?.statuses?.length > 0)) return;
    const mainYes = res.statuses.filter((e) => e.main).sort((a, b) => a.order - b.order);
    const mainNo = res.statuses.filter((e) => !e.main).sort((a, b) => a.order - b.order);
    dispatch(updateStatus({ mainYes, mainNo }));
  };

  const syncAuth = async () => {
    if (!auth?.token) return;
    if (!auth?.user?.brandId) {
      dispatch(logout());
      return;
    }
    try {
      const data = await checkAuth();
      dispatch(setAuth(true));
      dispatch(setUser(data.user));
      dispatch(updateAddresses(data?.user?.addresses ?? []));
    } catch (err) {
      err?.response?.status === 404 && dispatch(logout());
    }
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!isFirstRender.current) return;
    isFirstRender.current = false;

    // Клиентская догрузка конфига: сервер мог не получить его (API недоступен,
    // например при сборке без сети) — тогда пробуем из браузера, как в SPA.
    const needConfig = !options?.title || options.title === "YooApp";
    if (!needConfig) {
      // Конфиг уже отдан сервером; повторный dispatch(updateOptions) здесь
      // приводил бы к лишнему перерендеру всего дерева (слайдеры/меню
      // перестраивались сразу после загрузки). Persist-состояние не перетирает
      // конфиг: это делает merge в settingsSlice/affiliateSlice.
      syncAuth();
      return;
    }

    (async () => {
      try {
        if (!city) {
          try {
            const { data } = await axios.get("https://ip.yooapp.ru", {
              timeout: 4000,
            });
            data?.ip && dispatch(updateIp(data.ip));
            data?.city && dispatch(updateSettingsCity(data.city));
            data?.country && dispatch(updateSettingsCountry(data.country));
          } catch (error) {
            // геолокация недоступна — работаем с городом по умолчанию
          }
        }

        const res = await getOptions();
        applyOptions(res);
        applyCities(res);
        res?.zones && dispatch(updateZone(res.zones));
        applyStatuses(res);

        if (res?.options?.lang) {
          moment.locale(languageCode(res.options.lang));
        }

        await syncAuth();

        // Конфиг пришёл в браузере, а сервер его не получил — перерисовываем
        // серверные компоненты, чтобы HTML/метаданные собрались по конфигу.
        if (needConfig && res?.options) router.refresh();
      } catch (error) {
        // конфиг не пришёл — страницы покажут состояние «ведутся работы»
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------- обновление при возврате на вкладку (раз в час) ---------- */
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (typeof document === "undefined") return;
      if (document.visibilityState !== "visible") return;
      const last = Number(sessionStorage.getItem("lastUpdateTime") || 0);
      if (Date.now() - last < 60 * 60 * 1000) return;
      sessionStorage.setItem("lastUpdateTime", String(Date.now()));
      getOptions()
        .then((res) => {
          applyOptions(res);
          applyCities(res);
          applyStatuses(res);
        })
        .catch(() => {});
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options, city]);

  /* ---------- синхронизация города в cookie для SSR ---------- */
  useEffect(() => {
    if (typeof document === "undefined" || !selectedAffiliate?.id) return;
    const maxAge = 60 * 60 * 24 * 30;
    document.cookie = `affiliate=${selectedAffiliate.id};path=/;max-age=${maxAge};samesite=lax`;
    if (city?.id) {
      document.cookie = `city=${city.id};path=/;max-age=${maxAge};samesite=lax`;
    }
  }, [selectedAffiliate?.id, city?.id]);

  /* ---------- socket ---------- */
  useEffect(() => {
    if (typeof window === "undefined") return;

    if (auth?.isAuth) {
      if (auth?.user?.id) {
        socket.on("notifications/" + auth.user.id, (data) => {
          data && dispatch(updateNotification(data));
        });
      }

      apiId &&
        socket.on("logout/" + apiId, () => {
          socket.disconnect();
          setTimeout(() => window.location.reload(), 1500);
        });

      return () => {
        auth?.user?.id && socket.off("notifications/" + auth.user.id);
        apiId && socket.off("logout/" + apiId);
      };
    }

    if (apiId && options?.brand?.id) {
      socket.io.opts.query = { brandId: options?.brand?.id };
      socket.connect();

      socket.on("login/" + apiId, (response) => {
        dispatch(setUser(response.user));
        dispatch(setToken(response.token));
        dispatch(updateAddresses(response?.user?.addresses ?? []));
        dispatch(setAuth(true));
        dispatch(setLoadingLogin(false));
      });

      return () => socket.off("login/" + apiId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth?.isAuth, apiId, options?.brand?.id]);

  /* ---------- зона доставки для корзины ---------- */
  useEffect(() => {
    if (typeof window === "undefined" || !auth?.isAuth) return;

    if (!zone?.data) {
      const fetchDeliveryData = async () => {
        try {
          if (delivery !== "delivery" || !auth?.user?.id) throw false;
          if (!selectedAddress) throw false;

          const weight = (cart ?? []).reduce(
            (sum, item) =>
              sum + (item.energy?.weight ?? 0) * (item.cart?.count ?? 0),
            0
          );
          const res = await getDelivery({
            addressId: selectedAddress?.id,
            distance: true,
            weight,
          });
          dispatch(cartZone({ data: res?.zone, distance: res?.distance }));
        } catch (error) {
          if (delivery === "delivery") {
            dispatch(cartZone({ data: false, distance: false }));
          }
        }
      };
      fetchDeliveryData();
    } else if (zone?.data && delivery === "delivery") {
      dispatch(cartZone({ data: false, distance: false }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth?.isAuth]);

  return null;
};

export default AppBootstrap;
