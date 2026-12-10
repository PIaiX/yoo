import React, { memo, useEffect, useRef, useState } from "react";
import { Container } from "react-bootstrap";
import { getImageURL } from "../../helpers/all";
import { Link } from "react-router-dom";
import Slider from "react-slick";

/**
 * Баннеры конструктора — оригинальный дизайн слайдера.
 *
 * Несколько баннеров: центрированный слайдер с частичным показом соседних
 * (как было задумано в старом сайте).
 * Один баннер: тот же дизайн, но внутри стандартного Container страницы
 * и с сохранением соотношения сторон изображения.
 */
const WidgetBanners = memo((data) => {
  if (!data?.items || data?.items?.length === 0) {
    return null;
  }

  const [mobile, setMobile] = useState(false);
  const [width, setWidth] = useState(null);
  const [mouseMoved, setMouseMoved] = useState(false);
  let timeOutId = useRef();

  useEffect(() => {
    const handleResize = () => setWidth(window.innerWidth);
    const onResize = () => {
      clearTimeout(timeOutId.current);
      timeOutId.current = setTimeout(handleResize, 500);
    };
    window.addEventListener("resize", onResize);
    onResize();
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    setMobile(width !== null && width < 700);
  }, [width]);

  const banners = data.items.filter((item) => {
    if (item?.options?.start && item?.options?.end) {
      const startDate = new Date(item.options.start);
      const endDate = new Date(item.options.end);
      const currentDateTime = new Date();
      return startDate <= currentDateTime && currentDateTime <= endDate;
    }
    return true;
  });

  if (banners.length === 0) return null;

  const link = (e) =>
    !mouseMoved && e?.options?.linkType === "product" && e?.options?.linkValue
      ? "/product/" + e.options.linkValue
      : !mouseMoved &&
          e?.options?.linkType === "category" &&
          e.options?.linkValue
        ? "/category/" + e.options.linkValue
        : !mouseMoved && e?.options?.linkType === "categories"
          ? "/categories"
          : !mouseMoved &&
              e?.options?.linkType === "sale" &&
              e.options?.linkValue
            ? "/promo/" + e.options.linkValue
            : !mouseMoved && e?.options?.linkType === "sales"
              ? "/promo"
              : false;

  const renderImage = (e) => (
    <img
      src={getImageURL({
        path: e?.medias,
        type: "banner",
        size: "full",
      })}
      alt={e?.title}
      className={data?.size === "big" ? "img-fluid big" : "img-fluid"}
    />
  );

  const slider = (
    <Slider
      className={
        "banner-slider my-3 mb-5" +
        (banners.length === 1 ? " banner-slider--single" : "")
      }
      centerMode={!mobile && banners.length > 1}
      infinite={banners.length > 1}
      slidesToShow={1}
      adaptiveHeight={true}
      slidesToScroll={1}
      autoplay={data?.autoScroll}
      autoplaySpeed={
        data?.autoScrollSpeed ? Number(data.autoScrollSpeed) : 5000
      }
      pauseOnHover={true}
      dots={banners.length > 1}
      swipe={true}
      variableWidth={!mobile && banners.length > 1}
    >
      {banners.map((e) => (
        <div key={e.id}>
          {link(e) ? (
            <Link
              to={link(e)}
              onMouseMove={() => setMouseMoved(true)}
              onMouseDown={() => setMouseMoved(false)}
            >
              {renderImage(e)}
            </Link>
          ) : (
            renderImage(e)
          )}
        </div>
      ))}
    </Slider>
  );

  if (banners.length === 1) {
    return (
      <section className="sec-banner sec-banner--single mb-5">
        <Container>{slider}</Container>
      </section>
    );
  }

  return slider;
});

export default WidgetBanners;
