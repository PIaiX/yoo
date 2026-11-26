"use client";

import React from "react";

/**
 * Замена `LazyLoadImage` из react-lazy-load-image-component.
 *
 * Оригинал рендерит <img> только после пересечения с вьюпортом, поэтому в
 * серверном HTML не было картинок товаров (плохо для SEO и выглядело как
 * «битые» изображения). Здесь — обычный <img loading="lazy">: нативная
 * ленивая загрузка, изображение присутствует в разметке.
 */
const LazyLoadImage = React.forwardRef(function LazyLoadImage(
  {
    effect,
    placeholderSrc,
    wrapperClassName,
    wrapperProps,
    visibleByDefault,
    threshold,
    delayMethod,
    delayTime,
    useIntersectionObserver,
    afterLoad,
    beforeLoad,
    scrollPosition,
    ...rest
  },
  ref
) {
  return <img ref={ref} loading="lazy" decoding="async" {...rest} />;
});

export { LazyLoadImage };
export default LazyLoadImage;
