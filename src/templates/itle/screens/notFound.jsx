"use client";

import { Link } from "react-router-dom";
import Venues from "../sections/Venues";
import { Breadcrumbs, AccentTitle } from "../ui";

/** 404 в дизайне шаблона. */
export default function NotFoundScreen() {
  return (
    <div className="it-page it-404">
      <span className="it-404__ghost">404</span>
      <div className="it-container">
        <Breadcrumbs items={[{ title: "страница не найдена" }]} />
        <AccentTitle
          as="h1"
          first="Страница, которую вы ищете,"
          second="не может быть найдена"
          className="it-h--lg"
        />
        <p className="it-404__text">
          Возможно, вы перешли по ссылке, в которой была допущена ошибка, или ресурс
          был удалён. Попробуйте перейти на главную страницу.
        </p>
        <Link className="it-btn it-btn--red" to="/">
          Перейти на главную
        </Link>
      </div>
      <Venues />
    </div>
  );
}
