import { Map, Placemark, Polygon, YMaps } from "@pbe/react-yandex-maps";
import moment from "moment-timezone";
import { useRouter } from "next/navigation";
import React, {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
} from "react";
import {
  Col,
  Container,
  Dropdown,
  Form,
  Modal,
  Offcanvas,
  OverlayTrigger,
  Popover,
  Row,
  ToggleButton,
  ToggleButtonGroup,
} from "react-bootstrap";
import { useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import {
  HiOutlineMagnifyingGlass,
  HiOutlineShoppingBag,
  HiOutlineUserCircle,
} from "react-icons/hi2";
import {
  IoChevronDown,
  IoChevronForwardOutline,
  IoCloseOutline,
  IoLocationOutline,
  IoPhonePortraitOutline,
  IoStorefrontOutline,
} from "react-icons/io5";
import { MdOutlineDeliveryDining } from "react-icons/md";
import { NotificationManager } from "react-notifications";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import useMounted from "../hooks/useMounted";
const AppStore = "/imgs/appstore-black.svg";
const GooglePlay = "/imgs/googleplay-black.svg";
import { customPrice, getCount, getImageURL, weekday } from "../helpers/all";
import { isWork } from "../hooks/all";
import useDebounce from "../hooks/useDebounce";
import { mainAddress } from "../services/address";
import { deleteCart } from "../services/cart";
import { getDadataStreets } from "../services/dadata";
import { getDelivery } from "../services/order";
import { mainAddressEdit, setAddress } from "../store/reducers/addressSlice";
import {
  mainAffiliateEdit,
  updateAffiliate,
  updateCity,
  updateGps,
} from "../store/reducers/affiliateSlice";
import { editDeliveryCheckout } from "../store/reducers/checkoutSlice";
import { updateStartSettings } from "../store/reducers/settingsSlice";
import DeliveryBar from "./DeliveryBar";
import MenuDrawer from "./header/MenuDrawer";
import DeliveryModal from "./header/DeliveryModal";
import AppModal from "./header/AppModal";
import ScrollToTop from "./ScrollToTop";
import MenuIcon from "./svgs/MenuIcon";
import ButtonClose from "./utils/ButtonClose";
import Input from "./utils/Input";
import Loader from "./utils/Loader";
import Select from "./utils/Select";
import Textarea from "./utils/Textarea";

const Header = memo(() => {
  const { t } = useTranslation();
  const mounted = useMounted();
  const [loading, setLoading] = useState(true);
  const isAuth = useSelector((state) => state.auth.isAuth);
  const user = useSelector((state) => state.auth.user);
  const cart = useSelector((state) => state.cart.items);
  const city = useSelector((state) => state.affiliate.city);
  const gps = useSelector((state) => state.affiliate.gps);
  const affiliate = useSelector((state) => state.affiliate.items);
  const zones = useSelector((state) => state.affiliate.zones);
  const cities = useSelector((state) => state.affiliate.cities);
  const selectedAffiliate = useSelector((state) => state.affiliate.active);
  const addressData = useSelector((state) => state.address.items);
  const selectedAddress = useSelector((state) => state.address.active);
  const options = useSelector((state) => state.settings.options);
  const delivery = useSelector((state) => state.checkout.delivery);
  const settingsCity = useSelector((state) => state.settings.city);
  const startSettings = useSelector((state) => state.settings.startSettings);
  const notification = useSelector((state) => state.notification);
  const dispatch = useDispatch();
  const router = useRouter();
  const [showMenu, setShowMenu] = useState(false);
  const [showDelivery, setShowDelivery] = useState(false);
  const [showApp, setShowApp] = useState(false);
  const [showCity, setShowCity] = useState(false);
  const [showBrand, setShowBrand] = useState(false);
  const count = getCount(cart);
  const [list, setList] = useState([]);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState();
  const [isPending, startTransition] = useTransition();
  const [showPopover, setShowPopover] = useState(false);

  const mapRef = useRef(null);
  const polygonsRef = useRef({});
  const dropdownRef = useRef(null);
  var locations = [];

  const [streets, setStreets] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const {
    control,
    register,
    formState: { errors, isValid },
    handleSubmit,
    reset,
    setValue,
  } = useForm({
    mode: "all",
    reValidateMode: "onChange",
  });
  const data = useWatch({ control });

  const streetText = useDebounce(data.full, 1000);

  if (affiliate?.length > 0 && cities?.length > 0) {
    const affiliateIds = affiliate.map((e) => e.id);

    let foundCities = cities.filter((city) =>
      city.relationCities.some((relationCity) =>
        affiliateIds.includes(relationCity.affiliateId),
      ),
    );

    if (foundCities?.length > 0) {
      foundCities.forEach((city) => {
        locations.push({ city: city.title.toLowerCase() });

        if (city?.options?.settlements) {
          city.options.settlements.forEach((settlement) => {
            locations.push({ settlement: settlement.title.toLowerCase() });
          });
        }
      });
    } else {
      affiliate.forEach((e) =>
        locations.push({ city: e.options.city.toLowerCase() }),
      );
    }
  }

  // Обработчик для открытия Popover
  const handleMouseEnter = () => {
    setShowPopover(true);
  };

  // Обработчик для закрытия Popover
  const handleMouseLeave = () => {
    setShowPopover(false);
  };
  const deliveryArray = [
    ...(options?.delivery?.status
      ? [{ title: t("Доставка"), value: "delivery" }]
      : []),
    ...(options?.pickup?.status
      ? [{ title: t("Самовывоз"), value: "pickup" }]
      : []),
    ...(options?.hall?.status ? [{ title: t("В зале"), value: "hall" }] : []),
  ];

  const handleChange = (value) => {
    setSearchInput(value);
    startTransition(() => {
      let searchList = [];
      list.forEach((e) => {
        e.cities.forEach(
          (e2) =>
            (e2.title.toLowerCase().includes(value.toLowerCase()) ||
              (e2.options?.alias &&
                e2.options?.alias
                  .toLowerCase()
                  .includes(value.toLowerCase()))) &&
            searchList.push(e2),
        );
      });
      setSearch(searchList);
    });
  };

  const clickAddress = useCallback(
    async (address) => {
      try {
        const isValidAddress =
          address &&
          address.data?.geo_lat &&
          address.data?.geo_lon &&
          address.data?.house;

        const commonData = {
          full: address.value ?? null,
          country: address.data.country ?? null,
          region: address.data.region ?? null,
          block: address.data.block ?? null,
          city: address.data.city ?? null,
          area: address.data.federal_district ?? null,
          street: address.data.street ?? null,
          home: address.data.house ?? null,
          apartment: address.data.flat ?? null,
          lat: address.data.geo_lat ?? null,
          lon: address.data.geo_lon ?? null,
          postal: address.data.postal_code ?? null,
          options: {
            fias_id: address.data.fias_id ?? null,
            region_fias_id: address.data.region_fias_id ?? null,
            city_fias_id: address.data.city_fias_id ?? null,
            street_fias_id: address.data.street_fias_id ?? null,
            kladr_id: address.data.kladr_id ?? null,
            region_kladr_id: address.data.region_kladr_id ?? null,
            city_kladr_id: address.data.city_kladr_id ?? null,
            street_kladr_id: address.data.street_kladr_id ?? null,
            fias_level: address.data.fias_level ?? null,
          },
        };

        if (isValidAddress) {
          const info = await getDelivery({
            distance: true,
            area: address.data?.federal_district ?? null,
            city: address.data?.city ?? null,
            lat: address.data.geo_lat,
            lon: address.data.geo_lon,
          });

          if (info?.zone?.affiliateId) {
            setShowDropdown(false);

            reset({
              ...data,
              affiliate: info.zone.affiliateId,
              zone: info.zone,
              distance: info.distance,
              ...commonData,
            });
            setTimeout(() => {
              mapRef.current.setCenter([
                address.data.geo_lat,
                address.data.geo_lon,
              ]);
              mapRef.current.setZoom(11);
            }, 250);

            return true;
          }
        } else if (address?.value) {
          NotificationManager.error(t("Укажите номер дома"));
          return reset({
            ...data,
            ...commonData,
          });
        } else {
          setShowDropdown(false);
        }
      } catch (err) {
        return NotificationManager.error(
          t("Доставка на данный адрес не производится"),
        );
      }
    },
    [data],
  );

  const onKeyDown = useCallback(
    (e) => {
      if (!showDropdown) {
        setShowDropdown(true);
      }
      if ((e === "Enter" || e.key === "Enter") && streets?.length > 0) {
        clickAddress(streets[0]);
      }
    },
    [showDropdown, streets],
  );

  useEffect(() => {
    if (streetText) {
      getDadataStreets({
        query: streetText,
        locations,
        token: options.dadataToken,
      }).then((res) => {
        if (res?.data?.suggestions) {
          setStreets(res.data.suggestions);
        }
      });
    }
  }, [streetText]);

  useEffect(() => {
    if (cities && cities?.length > 0) {
      if (settingsCity && !city) {
        let defaultCity = cities.find(
          (e) => e.title.toLowerCase() === settingsCity.toLowerCase(),
        );
        if (defaultCity) {
          dispatch(updateCity(defaultCity));
        }
      }
      let citiesData = [...cities];
      // Группируем города по странам
      const groupedCities = citiesData.reduce((acc, city) => {
        const country = city.country;
        if (!acc[country]) {
          acc[country] = [];
        }
        acc[country].push(city);
        return acc;
      }, {});

      // Сортируем страны по алфавиту
      const sortedCountries = Object.entries(groupedCities)
        .sort(([countryA, citiesA], [countryB, citiesB]) =>
          countryA.localeCompare(countryB),
        )
        .map(([country, cities]) => ({ country, cities }));

      // Сортируем города внутри каждой страны
      const resultArray = sortedCountries.map(({ country, cities }) => ({
        country,
        cities: cities.sort((a, b) => a.title.localeCompare(b.title)),
      }));
      setList(resultArray);
    }

    if (cities && cities?.length > 1 && !city) {
      setShowCity(true);
      // if ("geolocation" in navigator) {
      //   navigator.geolocation.getCurrentPosition(
      //     async (position) => {
      //       if (
      //         position?.coords?.latitude &&
      //         position?.coords?.longitude &&
      //         DADATA_TOKEN &&
      //         DADATA_URL_GEO
      //       ) {
      //         let geo = await axios.post(
      //           DADATA_URL_GEO,
      //           JSON.stringify({
      //             lat: position.coords.latitude,
      //             lon: position.coords.longitude,
      //           }),
      //           {
      //             headers: {
      //               "Content-Type": "application/json",
      //               Accept: "application/json",
      //               Authorization: "Token " + DADATA_TOKEN,
      //             },
      //           }
      //         );
      //         if (
      //           geo?.data?.suggestions &&
      //           geo?.data?.suggestions[0]?.data?.city &&
      //           cities &&
      //           cities?.length > 0
      //         ) {
      //           let city = cities.find(
      //             (e) =>
      //               e.title.toLowerCase() ===
      //               geo.data.suggestions[0].data.city.toLowerCase()
      //           );

      //           if (city) {
      //             dispatch(updateCity(city));
      //             dispatch(deleteCart());
      //           } else {
      //             setShowCity(true);
      //           }
      //         } else {
      //           setShowCity(true);
      //         }
      //       } else {
      //         setShowCity(true);
      //       }
      //     },
      //     () => setShowCity(true)
      //   );
      // } else {
      //   setShowCity(true);
      // }
    } else if (
      (delivery === "delivery" && !selectedAddress) ||
      (delivery === "pickup" && !selectedAffiliate)
    ) {
      dispatch(updateStartSettings(false));
    }
  }, [cities]);

  const onSubmitAddress = useCallback(() => {
    if (isAuth) {
      dispatch(updateStartSettings(true));
    } else {
      if (selectedAddress) {
        return dispatch(updateStartSettings(true));
      }
      if (!data?.street) {
        return NotificationManager.error(t("Укажите улицу"));
      }
      if (!data?.home) {
        return NotificationManager.error(t("Укажите номер дома"));
      }

      if (!data?.zone) {
        return NotificationManager.error(
          t("Доставка на данный адрес не производится"),
        );
      }
      NotificationManager.success(t("Адрес успешно добавлен"));

      dispatch(setAddress(data));
      dispatch(updateStartSettings(true));
    }
  }, [data, selectedAddress]);

  const onSubmitMainAddress = useCallback(
    (e) => {
      isAuth && dispatch(mainAddress(e));

      mapRef.current.setCenter([
        e?.options?.coordinates?.lat ?? e?.coordinates?.lat ?? e?.lat,
        e?.options?.coordinates?.lon ?? e.coordinates?.lon ?? e?.lon,
      ]);
      mapRef.current.setZoom(11);
    },
    [isAuth, mapRef],
  );

  const onSubmitCite = useCallback(
    (e) => {
      dispatch(updateAffiliate(e.affiliates));
      dispatch(updateCity(e));
      dispatch(updateGps(true));
      dispatch(deleteCart());
      dispatch(mainAddressEdit(false));
      setShowCity(false);
    },
    [isAuth, mapRef],
  );

  const mapPoligone = useMemo(() => {
    const zonesData = affiliate
      ? zones.filter((e) => affiliate.map((a) => a.id).includes(e.affiliateId))
      : false;

    return (
      <>
        {(selectedAddress?.coordinates?.lat ||
          selectedAddress?.lat ||
          selectedAffiliate?.options?.coordinates?.lat) &&
          (selectedAddress?.coordinates?.lon ||
            selectedAddress?.lon ||
            selectedAffiliate?.options?.coordinates?.lon) && (
            <YMaps>
              <Map
                instanceRef={mapRef}
                onLoad={() => setLoading(false)}
                state={{
                  center: [
                    selectedAddress?.coordinates?.lat
                      ? selectedAddress.coordinates.lat
                      : selectedAddress?.lat
                        ? selectedAddress.lat
                        : selectedAffiliate.options?.coordinates?.lat,
                    selectedAddress?.coordinates?.lon
                      ? selectedAddress.coordinates.lon
                      : selectedAddress?.lon
                        ? selectedAddress.lon
                        : selectedAffiliate.options?.coordinates?.lon,
                  ],
                  zoom: 11,
                }}
                width="100%"
                height="100%"
                modules={["geoObject.addon.balloon"]}
              >
                {data?.lat &&
                data?.lon &&
                data?.street &&
                data?.home &&
                delivery === "delivery" ? (
                  <Placemark
                    options={{
                      iconLayout: "default#image",
                      iconImageHref: "imgs/marker.png",
                      iconImageSize: [38, 54],
                    }}
                    geometry={[data?.lat, data?.lon]}
                  />
                ) : selectedAddress && delivery === "delivery" ? (
                  <Placemark
                    options={{
                      iconLayout: "default#image",
                      iconImageHref: "imgs/marker.png",
                      iconImageSize: [38, 54],
                    }}
                    geometry={[
                      selectedAddress?.coordinates?.lat
                        ? selectedAddress.coordinates.lat
                        : selectedAddress?.lat,
                      selectedAddress?.coordinates?.lon
                        ? selectedAddress.coordinates.lon
                        : selectedAddress?.lon,
                    ]}
                  />
                ) : (
                  affiliate?.length > 0 &&
                  delivery === "pickup" &&
                  affiliate.map(
                    (e) =>
                      e?.options?.coordinates?.lat &&
                      e?.options?.coordinates?.lon && (
                        <Placemark
                          key={e.id}
                          options={
                            selectedAffiliate?.id === e.id
                              ? {
                                  iconLayout: "default#image",
                                  iconImageHref: "imgs/marker.png",
                                  iconImageSize: [38, 54],
                                }
                              : {
                                  iconLayout: "default#image",
                                  iconImageHref: "imgs/marker-gray.png",
                                  iconImageSize: [38, 54],
                                }
                          }
                          geometry={[
                            e.options.coordinates.lat,
                            e.options.coordinates.lon,
                          ]}
                        />
                      ),
                  )
                )}
                {zonesData?.length > 0 &&
                  zonesData.map((e) => {
                    const geodata =
                      e.data.length > 0
                        ? e.data.map((geo) => [geo[1], geo[0]])
                        : false;

                    return (
                      <Polygon
                        key={e.id}
                        id={e.id}
                        instanceRef={(ref) => (polygonsRef.current[e.id] = ref)}
                        defaultGeometry={[geodata]}
                        options={{
                          fillColor: e?.color ? e.color : "#f56057",
                          strokeColor: e?.color ? e.color : "#f56057",
                          opacity: selectedAffiliate?.id === e.id ? 0.6 : 0.3,
                          strokeWidth: 2,
                          strokeStyle: "solid",
                          visible: true,
                        }}
                        properties={{
                          balloonContent: `<address class='my-info'>
                    <div class='my-info-body'>
                      <h6 class='mb-0 fw-6'>${e.title}</h6>
                      ${e.desc ? `<p>${e.desc}</p>` : ""}
                      ${
                        e.minPrice > 0
                          ? `<p>${t("Минимальная сумма заказа")} ${customPrice(
                              e.minPrice,
                            )}</p>`
                          : ""
                      }
                      ${
                        e.priceFree > 0
                          ? `<p>${t("Бесплатная доставка от")} ${customPrice(
                              e.priceFree,
                            )}</p>`
                          : ""
                      }
                      ${
                        e.price > 0
                          ? `<p>${t("Стоимость доставки")} ${customPrice(
                              e.price,
                            )}</p>`
                          : ""
                      }
                      ${
                        e.time > 0
                          ? `<p>${t("Время доставки от")} ${e.time} ${t(
                              "мин",
                            )}</p>`
                          : ""
                      }
                    </div>
                  </address>`,
                        }}
                      />
                    );
                  })}
              </Map>
            </YMaps>
          )}
      </>
    );
  }, [
    selectedAffiliate,
    selectedAddress,
    delivery,
    affiliate,
    zones,
    polygonsRef,
    mapRef,
    data?.lat,
    data?.lon,
    data?.street,
    data?.home,
  ]);

  if (options?.title === "YooApp") {
    return null;
  }

  // логотип используется и в шапке, и в шторке мобильного меню
  const logoSrc =
    (options?.multiBrand
      ? getImageURL({
          path: selectedAffiliate?.media,
          type: "affiliate",
          size: "full",
        })
      : options?.logo
        ? getImageURL({
            path: options.logo,
            type: "all/web/logo",
            size: "full",
          })
        : null) || "/logo.png";

  // кнопка «Скачать приложение» и время ожидания в шапке
  const hasApp =
    Boolean(options?.app?.accountApple && options?.app?.titleIos) ||
    Boolean(options?.app?.nameAndroid || options?.app?.name);

  const addressLabel =
    delivery === "delivery"
      ? selectedAddress?.street
        ? `${selectedAddress.street} ${selectedAddress.home ?? ""}`.trim()
        : t("Укажите адрес")
      : selectedAffiliate?.title ||
        selectedAffiliate?.full ||
        t("Выберите филиал");

  return (
    <>
      <header className="site-header">
        <Container className="site-header__inner">
          <div className="site-header__row">
            <button
              type="button"
              className="hdr-burger"
              onClick={() => setShowMenu(true)}
              aria-label={t("Меню")}
            >
              <MenuIcon />
            </button>

            <Link draggable="false" to="/" className="hdr-logo">
              <img
                draggable="false"
                src={logoSrc}
                alt={options?.title ?? "YOOAPP"}
                className="logo"
              />
            </Link>

            <div className="hdr-receive">
              {options?.multiBrand && affiliate?.length > 0 && (
                <button
                  type="button"
                  className="hdr-brand"
                  onClick={() => setShowBrand(true)}
                  title={selectedAffiliate?.full || selectedAffiliate?.title || t("Выберите бренд")}
                >
                  <IoStorefrontOutline className="hdr-brand__icon" />
                  <span className="hdr-brand__text">
                    <b>
                      {selectedAffiliate?.title ||
                        selectedAffiliate?.full ||
                        t("Выберите бренд")}
                    </b>
                  </span>
                  <IoChevronDown className="hdr-brand__chevron" />
                </button>
              )}
              {deliveryArray?.length > 0 && !options?.hideDeliverySelect && (
                <div className="hdr-tabs" role="tablist">
                  {deliveryArray.map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      role="tab"
                      aria-selected={delivery === item.value}
                      className={
                        "hdr-tab" + (delivery === item.value ? " active" : "")
                      }
                      onClick={() => {
                        dispatch(editDeliveryCheckout(item.value));
                        setShowDelivery(true);
                      }}
                    >
                      {t(item.title)}
                    </button>
                  ))}
                </div>
              )}

              <button
                type="button"
                className="hdr-address"
                onClick={() => setShowDelivery(true)}
              >
                <IoLocationOutline className="hdr-address__icon" />
                <span className="hdr-address__text">
                  <b>{addressLabel}</b>
                </span>
                <IoChevronForwardOutline className="hdr-address__chevron" />
              </button>
            </div>

            {hasApp && (
              <button
                type="button"
                className="hdr-app"
                onClick={() => setShowApp(true)}
              >
                <IoPhonePortraitOutline />
                <span>
                  {t("Скачай")}
                  <br />
                  {t("приложение")}
                </span>
              </button>
            )}

            <ul className="icons-menu hdr-icons">
              <li>
                <Link draggable="false" to="/search" aria-label={t("Поиск")}>
                  <HiOutlineMagnifyingGlass size={22} />
                </Link>
              </li>
              <li>
                <Link
                  draggable="false"
                  to={
                    isAuth
                      ? user?.status === 0
                        ? "/activate"
                        : "/account"
                      : "/login"
                  }
                  aria-label={t("Профиль")}
                  className="hdr-profile"
                >
                  <HiOutlineUserCircle size={22} />
                  {notification?.message > 0 || notification?.order > 0 ? (
                    <span className="hdr-badge">
                      {notification.message +
                        notification.order +
                        notification.notification}
                    </span>
                  ) : null}
                </Link>
              </li>
              {options?.cart && (
                <li>
                  <Link
                    draggable="false"
                    to="/cart"
                    aria-label={t("Корзина")}
                    className="position-relative"
                  >
                    <HiOutlineShoppingBag size={22} />
                    {count > 0 && <span className="hdr-badge">{count}</span>}
                  </Link>
                </li>
              )}
            </ul>
          </div>

          {!gps && city?.title && cities?.length > 1 && (
            <div className="no-city">
              <p className="mb-3">
                {t("Ваш город")} <b>{city.title}</b>?
              </p>
              <div className="d-flex align-items-center justify-content-center">
                <Link
                  draggable="false"
                  className="btn btn-sm btn-primary me-2"
                  onClick={() => dispatch(updateGps(true))}
                >
                  {t("Да")}
                </Link>
                <Link
                  draggable="false"
                  className="btn btn-sm btn-light"
                  onClick={() => setShowCity(true)}
                >
                  {t("Нет")}
                </Link>
              </div>
            </div>
          )}
        </Container>
      </header>

      <DeliveryBar />

      <MenuDrawer
        show={showMenu}
        onClose={() => setShowMenu(false)}
        onOpenCity={() => setShowCity(true)}
        onOpenApp={() => setShowApp(true)}
        logoSrc={logoSrc}
      />

      <DeliveryModal
        show={showDelivery}
        onClose={() => setShowDelivery(false)}
        initialTab={delivery}
      />

      <AppModal show={showApp} onClose={() => setShowApp(false)} />

      {!startSettings && options?.startSettings && (
        <Modal
          size="lg"
          centered
          key="modal-delivery"
          fullscreen="sm-down"
          backdrop="static"
          keyboard={false}
          show={!startSettings && options?.startSettings}
          onHide={() => dispatch(updateStartSettings(true))}
        >
          {(delivery === "delivery" &&
            addressData?.length > 0 &&
            selectedAddress) ||
          (delivery === "pickup" && selectedAffiliate) ? (
            <ButtonClose onClick={() => dispatch(updateStartSettings(true))} />
          ) : (
            ""
          )}
          <Modal.Body className="p-0">
            <Row className="gx-0">
              <Col md={7}>
                <div className="map-header">
                  {loading && <Loader />}
                  {mapPoligone}
                </div>
              </Col>
              <Col md={5} className="pt-3 ps-3 pe-3 pb-0">
                <ToggleButtonGroup
                  size="sm"
                  type="radio"
                  className="mb-3 w-100"
                  name="delivery"
                  defaultValue={delivery}
                  onChange={(e) => {
                    reset({});
                    dispatch(editDeliveryCheckout(e));
                  }}
                >
                  {deliveryArray.map((e) => (
                    <ToggleButton
                      key={e.value}
                      id={"radio-" + e.value}
                      value={e.value}
                    >
                      {t(e.title)}
                    </ToggleButton>
                  ))}
                </ToggleButtonGroup>
                <ul className="list-unstyled pe-1 scroll-custom affiliates-list-modal">
                  {city && (
                    <div className="fs-09 fw-6 d-flex align-items-center justify-content-between mb-3">
                      <span>{t("Ваш город")}</span>
                      <a
                        className="text-main"
                        onClick={() => {
                          reset({});
                          setShowDropdown(false);
                          setStreets([]);
                          setShowCity(true);
                        }}
                      >
                        {t(city?.title)} <IoChevronDown />
                      </a>
                    </div>
                  )}
                  {delivery === "pickup" ? (
                    affiliate.map((e) => (
                      <a
                        key={e.id}
                        className={
                          selectedAffiliate?.id === e.id ? "active" : ""
                        }
                      >
                        <li className="mb-3">
                          <label className="d-flex flex-row align-items-start">
                            <div className={"me-2" + (e.title ? " mt-1" : "")}>
                              <input
                                type="radio"
                                name="mainAffiliate"
                                defaultChecked={selectedAffiliate?.id === e.id}
                                onChange={() => {
                                  dispatch(mainAffiliateEdit(e));
                                  setTimeout(() => {
                                    mapRef.current.setCenter([
                                      e.options.coordinates.lat,
                                      e.options.coordinates.lon,
                                    ]);
                                    mapRef.current.setZoom(11);
                                  }, 250);
                                }}
                              />
                            </div>
                            <div>
                              <b>{e.title?.length > 0 ? e.title : e.full}</b>
                              {e.title?.length > 0 && (
                                <p className="fs-09">{e.full}</p>
                              )}
                            </div>
                          </label>
                        </li>
                      </a>
                    ))
                  ) : (
                    <>
                      {isAuth && (
                        <Link
                          to="/account/addresses/add"
                          onClick={() => dispatch(updateStartSettings(true))}
                          className="btn btn-light btn-sm w-100 mb-3"
                        >
                          {t("Добавить новый адрес")}
                        </Link>
                      )}
                      {addressData?.length > 0 ? (
                        <>
                          {addressData
                            .filter(
                              (e) =>
                                e?.city?.toLowerCase() ===
                                  city?.title?.toLowerCase() ||
                                e?.region?.toLowerCase() ===
                                  city?.region?.toLowerCase() ||
                                e?.area?.toLowerCase() ===
                                  city?.area?.toLowerCase(),
                            )
                            .map((e) => (
                              <a
                                key={e.id}
                                onClick={() => onSubmitMainAddress(e)}
                                className={
                                  selectedAddress?.id === e.id ? "active" : ""
                                }
                              >
                                <li className="mb-3">
                                  <label className="d-flex flex-row align-items-start">
                                    <div
                                      className={
                                        "me-2" + (e.title ? " mt-1" : "")
                                      }
                                    >
                                      <input
                                        type="radio"
                                        name="mainAffiliate"
                                        defaultChecked={
                                          selectedAddress?.id === e.id
                                        }
                                        onChange={() => onSubmitMainAddress(e)}
                                      />
                                    </div>
                                    <div>
                                      <b>
                                        {e.title?.length > 0 ? e.title : e.full}
                                      </b>
                                      {e.title?.length > 0 && (
                                        <p className="fs-09">{e.full}</p>
                                      )}
                                    </div>
                                  </label>
                                </li>
                              </a>
                            ))}
                          <hr className="hr" />
                          {addressData
                            .filter(
                              (e) =>
                                e?.city?.toLowerCase() !==
                                  city?.title?.toLowerCase() &&
                                e?.region?.toLowerCase() !==
                                  city?.region?.toLowerCase() &&
                                e?.area?.toLowerCase() !==
                                  city?.area?.toLowerCase(),
                            )
                            .map((e) => (
                              <a
                                key={e.id}
                                className={
                                  selectedAddress?.id === e.id
                                    ? "active"
                                    : "disabled"
                                }
                              >
                                <li className="mb-3">
                                  <label className="d-flex flex-row align-items-start">
                                    <div
                                      className={
                                        "me-2" + (e.title ? " mt-1" : "")
                                      }
                                    >
                                      <input type="radio" disabled={true} />
                                    </div>
                                    <div>
                                      <b>
                                        {e.title?.length > 0 ? e.title : e.full}
                                      </b>
                                      {e.title?.length > 0 && (
                                        <p className="fs-09">{e.full}</p>
                                      )}
                                    </div>
                                  </label>
                                </li>
                              </a>
                            ))}
                        </>
                      ) : (
                        !isAuth && (
                          <>
                            <div className="mb-2 position-relative">
                              <Input
                                required
                                errors={errors}
                                label={t("Адрес")}
                                onKeyDown={(e) => onKeyDown(e)}
                                onClick={() => setShowDropdown(true)}
                                type="search"
                                autoComplete="off"
                                name="full"
                                className="input-sm"
                                placeholder={t("Введите адрес")}
                                register={register}
                                validation={{
                                  required: t("Обязательное поле"),
                                  maxLength: {
                                    value: 250,
                                    message: t("Максимум 250 символов"),
                                  },
                                }}
                              />
                              {showDropdown && streets?.length > 0 && (
                                <Dropdown.Menu
                                  ref={dropdownRef}
                                  show
                                  className="w-100 mt-1 select-options"
                                >
                                  {!data?.home && (
                                    <div className="fs-08 text-danger p-2 px-3">
                                      {t("Выберите адрес с номером дома")}
                                    </div>
                                  )}
                                  {streets.map(
                                    (item, key) =>
                                      item && (
                                        <Dropdown.Item
                                          onClick={() => clickAddress(item)}
                                          key={key}
                                        >
                                          {item.value}
                                        </Dropdown.Item>
                                      ),
                                  )}
                                </Dropdown.Menu>
                              )}
                            </div>
                            {!data?.private && (
                              <Row className="gx-2">
                                <Col md={6}>
                                  <div className="mb-2">
                                    <Input
                                      className="input-sm"
                                      required
                                      errors={errors}
                                      label={t("Подъезд")}
                                      name="entrance"
                                      register={register}
                                      validation={{
                                        required: t("Обязательное поле"),
                                        maxLength: {
                                          value: 20,
                                          message: t("Максимум 20 символов"),
                                        },
                                      }}
                                    />
                                  </div>
                                </Col>
                                <Col md={6}>
                                  <div className="mb-2">
                                    <Input
                                      className="input-sm"
                                      required
                                      errors={errors}
                                      label={t("Квартира")}
                                      name="apartment"
                                      register={register}
                                      validation={{
                                        required: t("Обязательное поле"),
                                        maxLength: {
                                          value: 20,
                                          message: t("Максимум 20 символов"),
                                        },
                                      }}
                                    />
                                  </div>
                                </Col>
                                <Col md={6}>
                                  <div className="mb-2">
                                    <Input
                                      className="input-sm"
                                      required
                                      errors={errors}
                                      label={t("Этаж")}
                                      type="number"
                                      name="floor"
                                      register={register}
                                      validation={{
                                        required: t("Обязательное поле"),
                                        maxLength: {
                                          value: 20,
                                          message: t("Максимум 20 символов"),
                                        },
                                      }}
                                    />
                                  </div>
                                </Col>
                                <Col md={6}>
                                  <div className="mb-2">
                                    <Input
                                      className="input-sm"
                                      errors={errors}
                                      label={t("Код домофона")}
                                      name="code"
                                      register={register}
                                      validation={{
                                        maxLength: {
                                          value: 30,
                                          message: t("Максимум 30 символов"),
                                        },
                                      }}
                                    />
                                  </div>
                                </Col>
                              </Row>
                            )}
                            <Form.Check className="mb-2 mt-2">
                              <Form.Check.Input
                                type="checkbox"
                                name="private"
                                id="private"
                                value={true}
                                {...register("private")}
                              />
                              <Form.Check.Label
                                htmlFor="private"
                                className="ms-2"
                              >
                                {t("Частный дом")}
                              </Form.Check.Label>
                            </Form.Check>

                            <Textarea
                              className="input-sm"
                              label={t("Комментарий")}
                              name="comment"
                              placeholder={t(
                                "Введите комментарий (Необязательно)",
                              )}
                              errors={errors}
                              register={register}
                              validation={{
                                maxLength: {
                                  value: 1500,
                                  message: t("Максимум 1500 символов"),
                                },
                              }}
                            />
                          </>
                        )
                      )}
                    </>
                  )}
                </ul>
                {delivery === "delivery" ? (
                  <div className="position-sticky bottom-0 bg-main py-2 d-flex flex-row align-items-center">
                    <div className="d-flex flex-1">
                      <button
                        className="btn btn-primary w-100"
                        draggable={false}
                        disabled={
                          !selectedAddress ||
                          (!isValid && !isAuth) ||
                          showDropdown ||
                          (data?.private && (!data?.street || !data?.home))
                        }
                        onClick={() => onSubmitAddress()}
                      >
                        {t(isAuth ? "Закажу сюда" : "Сохранить")}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="position-sticky bottom-0 bg-main py-2 d-flex flex-row align-items-center">
                    <button
                      disabled={!!!selectedAffiliate}
                      className="btn btn-primary w-100"
                      onClick={() => {
                        // dispatch(mainAffiliateEdit(selectedAffiliate));
                        dispatch(updateStartSettings(true));
                      }}
                    >
                      {t("Закажу здесь")}
                    </button>
                  </div>
                )}
              </Col>
              {!isAuth && (
                <Col md={12}>
                  <div className="d-flex p-3 delivery-footer flex-row align-items-center justify-content-center">
                    <div className="me-2">У вас уже есть аккаунт?</div>
                    <div>
                      <Link
                        className="color-main"
                        draggable={false}
                        to="/login"
                        onClick={() => {
                          dispatch(updateStartSettings(true));
                        }}
                      >
                        {t("Войти в профиль")}
                      </Link>
                    </div>
                  </div>
                </Col>
              )}
            </Row>
          </Modal.Body>
        </Modal>
      )}

      {(!city?.title || showCity) && cities?.length > 1 && (
        <Modal
          size="lg"
          centered
          key="modal-city"
          fullscreen="sm-down"
          backdrop={city?.title ? true : "static"}
          keyboard={!!city?.title}
          className="city"
          show={(!city?.title || showCity) && cities?.length > 1}
          onHide={() => setShowCity(false)}
        >
          {city?.title && <ButtonClose onClick={() => setShowCity(false)} />}

          <Modal.Body className="p-3">
            <div className="top-minus-3 pt-3 pb-1 pb-md-0 pt-md-0 position-sticky bg-main z-1000">
              <img
                draggable={false}
                src={
                  options?.logo
                    ? getImageURL({
                        path: options.logo,
                        type: "all/web/logo",
                        size: "full",
                      })
                    : "/logo.png"
                }
                alt={options?.title ?? "YOOAPP"}
                className="logo mb-2"
              />

              <div>
                <Input
                  name="search"
                  type="search"
                  placeholder={t("Поиск...")}
                  className="mb-2 input-sm"
                  onChange={handleChange}
                  value={searchInput}
                />
              </div>
            </div>
            <div className="box-shadow">
              <div className="box-shadow-top"></div>
              <div className="search-box">
                {searchInput?.length > 0 && search && search?.length > 0
                  ? search.length > 0 && (
                      <div className="cities">
                        {Object.entries(
                          search
                            .sort((a, b) => a.title.localeCompare(b.title))
                            .reduce((acc, city) => {
                              const firstLetter = city.title[0].toUpperCase();
                              if (!acc[firstLetter]) {
                                acc[firstLetter] = [];
                              }
                              acc[firstLetter].push(city);
                              return acc;
                            }, {}),
                        ).map(([letter, cities]) => (
                          <div key={letter} className="cities-box">
                            <b className="d-block cities-box-letter text-main">
                              {letter}
                            </b>
                            <Row>
                              {cities.map((e, index) => (
                                <Col md={12} key={index} className="pb-2 ps-3">
                                  <a
                                    onClick={() => onSubmitCite(e)}
                                    className={
                                      "py-2 fw-6" +
                                      (e.title === city?.title &&
                                      e.options?.alias === city?.options?.alias
                                        ? " active"
                                        : "")
                                    }
                                  >
                                    {e?.options?.alias?.length > 0
                                      ? e.options.alias
                                      : e.title}
                                  </a>
                                </Col>
                              ))}
                            </Row>
                          </div>
                        ))}
                      </div>
                    )
                  : list?.length > 0 &&
                    list.map((item) => (
                      <React.Fragment key={item.country}>
                        {item?.country && (
                          <h6 className="fw-7 fs-12 p-2">{item.country}</h6>
                        )}
                        {item?.cities?.length > 0 && (
                          <div className="cities">
                            {Object.entries(
                              item.cities
                                .sort((a, b) => a.title.localeCompare(b.title))
                                .reduce((acc, city) => {
                                  const firstLetter =
                                    city.title[0].toUpperCase();
                                  if (!acc[firstLetter]) {
                                    acc[firstLetter] = [];
                                  }
                                  acc[firstLetter].push(city);
                                  return acc;
                                }, {}),
                            ).map(([letter, cities]) => (
                              <div key={letter} className="cities-box">
                                <b className="d-block cities-box-letter text-main">
                                  {letter}
                                </b>
                                <Row>
                                  {cities.map((e, index) => (
                                    <Col
                                      md={12}
                                      key={index}
                                      className="pb-2 ps-3"
                                    >
                                      <a
                                        onClick={() => onSubmitCite(e)}
                                        className={
                                          "py-2 fw-4" +
                                          (e.title === city?.title &&
                                          e.options?.alias ===
                                            city?.options?.alias
                                            ? " active"
                                            : "")
                                        }
                                      >
                                        {e?.options?.alias?.length > 0
                                          ? e.options.alias
                                          : e.title}
                                      </a>
                                    </Col>
                                  ))}
                                </Row>
                              </div>
                            ))}
                          </div>
                        )}
                      </React.Fragment>
                    ))}
              </div>
            </div>
          </Modal.Body>
        </Modal>
      )}

      {showBrand && (
        <Modal
          size="lg"
          centered
          key="modal-brand"
          className="brand"
          show={showBrand}
          backdrop={city?.title ? true : "static"}
          keyboard={!!city?.title}
          onHide={() => setShowBrand(false)}
        >
          <ButtonClose onClick={() => setShowBrand(false)} />
          <Modal.Body className="p-4">
            <h5 className="fw-7 mb-1">{t("Выберите заведение")}</h5>
            <p className="brand-modal__sub mb-4">
              {t("От выбора зависят меню, цены и условия доставки")}
            </p>
            <div className="brand-list">
              {affiliate?.length > 0
                ? affiliate.map((e) => {
                    const work = e?.options?.work?.[moment().weekday()];
                    return (
                      <a
                        key={e.id}
                        onClick={() => {
                          dispatch(mainAffiliateEdit(e));
                          dispatch(deleteCart());
                          setShowBrand(false);
                          try {
                            document.cookie = `affiliate=${e.id}; path=/; max-age=31536000; SameSite=Lax`;
                            if (city?.id) {
                              document.cookie = `city=${city.id}; path=/; max-age=31536000; SameSite=Lax`;
                            }
                          } catch (error) {
                            /* ignore */
                          }
                          router.refresh();
                        }}
                        className={
                          "brand-item" +
                          (e.id === selectedAffiliate?.id ? " active" : "")
                        }
                      >
                        <span className="brand-item__logo">
                          {e.media ? (
                            <img
                              src={getImageURL({
                                path: e.media,
                                type: "affiliate",
                                size: "full",
                              })}
                              alt={e?.title ?? options?.title ?? "YOOAPP"}
                            />
                          ) : (
                            <IoStorefrontOutline />
                          )}
                        </span>
                        <span className="brand-item__body">
                          <b className="brand-item__title">
                            {e?.title || e.full}
                          </b>
                          {e?.full ? (
                            <span className="brand-item__address">{e.full}</span>
                          ) : null}
                          <span className="brand-item__status">
                            {e.status === 0 ? (
                              <span className="text-danger">
                                {t("Сейчас закрыто")}
                              </span>
                            ) : work?.start && work?.end ? (
                              isWork(work.start, work.end) ? (
                                <span className="text-muted">
                                  {t("Работает c")} {work.start} {t("до")}{" "}
                                  {work.end}
                                </span>
                              ) : (
                                <span className="text-danger">
                                  {t("Сейчас закрыто")}
                                </span>
                              )
                            ) : e?.desc ? (
                              <span className="text-muted">{e.desc}</span>
                            ) : null}
                          </span>
                        </span>
                      </a>
                    );
                  })
                : null}
            </div>
          </Modal.Body>
        </Modal>
      )}

      <ScrollToTop />
    </>
  );
});

export default Header;
