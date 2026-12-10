"use client";

/**
 * Адаптер `react-router-dom` поверх App Router.
 *
 * Нужен, чтобы перенести существующие компоненты на Next.js без переписывания
 * сотен мест импорта: next.config.mjs подменяет пакет `react-router-dom`
 * на этот файл. Поведение повторяет react-router v6 в объёме, который
 * реально используется в проекте (Link/NavLink/useParams/useSearchParams/
 * useLocation/useNavigate/Navigate).
 */

import NextLink from "next/link";
import {
  useParams as useNextParams,
  usePathname,
  useRouter,
  useSearchParams as useNextSearchParams,
} from "next/navigation";
import { forwardRef, useCallback, useEffect, useMemo, useState } from "react";

const normalizeHref = (to) => {
  if (!to) return "#";
  if (typeof to === "string") return to;
  if (typeof to === "object" && to.pathname) {
    const search = to.search
      ? to.search.startsWith("?")
        ? to.search
        : `?${to.search}`
      : "";
    const hash = to.hash ? (to.hash.startsWith("#") ? to.hash : `#${to.hash}`) : "";
    return `${to.pathname}${search}${hash}`;
  }
  return "#";
};

export const Link = forwardRef(function Link(
  { to, href, replace = false, children, ...rest },
  ref
) {
  return (
    <NextLink ref={ref} href={normalizeHref(to ?? href)} replace={replace} scroll={false} {...rest}>
      {children}
    </NextLink>
  );
});

export const NavLink = forwardRef(function NavLink(
  { to, href, replace = false, className, children, end = false, ...rest },
  ref
) {
  const pathname = usePathname();
  const target = normalizeHref(to ?? href);
  const targetPath = target.split("?")[0].split("#")[0];
  const isActive =
    !!targetPath &&
    targetPath !== "#" &&
    (end || targetPath === "/"
      ? pathname === targetPath
      : pathname === targetPath || pathname.startsWith(`${targetPath}/`));
  const resolvedClassName =
    typeof className === "function"
      ? className({ isActive })
      : [className, isActive ? "active" : ""].filter(Boolean).join(" ");

  return (
    <NextLink
      ref={ref}
      href={target}
      replace={replace}
      className={resolvedClassName || undefined}
      aria-current={isActive ? "page" : undefined}
      {...rest}
    >
      {children}
    </NextLink>
  );
});

export function useParams() {
  return useNextParams() ?? {};
}

export function useSearchParams() {
  const nextParams = useNextSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  // Next отдаёт ReadonlyURLSearchParams, а легаси-код (экран поиска)
  // вызывает set/delete. Поэтому возвращаем изменяемую копию.
  const params = useMemo(
    () => new URLSearchParams(nextParams?.toString() ?? ""),
    [nextParams]
  );

  const setSearchParams = useCallback(
    (next, options = {}) => {
      const search =
        next instanceof URLSearchParams
          ? next.toString()
          : new URLSearchParams(next ?? {}).toString();
      const url = search ? `${pathname}?${search}` : pathname;
      if (options.replace === false) router.push(url, { scroll: false });
      else router.replace(url, { scroll: false });
    },
    [pathname, router]
  );

  return [params, setSearchParams];
}

export function useLocation() {
  const pathname = usePathname();
  const params = useNextSearchParams();
  const search = params?.toString() ? `?${params.toString()}` : "";

  // hash живёт только в браузере: на сервере пусто, после монтирования
  // подхватываем текущий якорь (в SPA по #id открывалась карточка товара).
  const [hash, setHash] = useState("");

  useEffect(() => {
    const readHash = () => setHash(window.location.hash || "");
    readHash();
    window.addEventListener("hashchange", readHash);
    return () => window.removeEventListener("hashchange", readHash);
  }, [pathname]);

  return useMemo(
    () => ({ pathname, search, hash, state: null, key: "default" }),
    [pathname, search, hash]
  );
}

export function useNavigate() {
  const router = useRouter();
  return useCallback(
    (to, options = {}) => {
      const href = normalizeHref(to);
      if (options?.replace) router.replace(href, { scroll: false });
      else router.push(href, { scroll: false });
    },
    [router]
  );
}

export function Navigate({ to, replace = false, state }) {
  const router = useRouter();
  useEffect(() => {
    const href = normalizeHref(to);
    if (replace) router.replace(href, { scroll: false });
    else router.push(href, { scroll: false });
  }, [router, to, replace]);
  return null;
}

/** Заглушки: в App Router эти API не нужны, но импортируются легаси-роутером. */
export function Outlet({ children }) {
  return children ?? null;
}

export function ScrollRestoration() {
  return null;
}

export function useRouteError() {
  return {};
}

export function useNavigationType() {
  return "POP";
}

const notUsedInAppRouter = (name) => () => {
  throw new Error(
    `[compat] ${name} из react-router-dom не используется в App Router. ` +
      `Маршруты описаны файлами в каталоге app/.`
  );
};

export const createBrowserRouter = notUsedInAppRouter("createBrowserRouter");
export const createRoutesFromElements = (routes) => routes;
export const RouterProvider = ({ children }) => children ?? null;
export const Routes = ({ children }) => children ?? null;
export const Route = () => null;

export default {
  Link,
  NavLink,
  useParams,
  useSearchParams,
  useLocation,
  useNavigate,
  Navigate,
  Outlet,
  ScrollRestoration,
  useRouteError,
  useNavigationType,
};
