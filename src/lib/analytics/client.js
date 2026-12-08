"use client";

import { apiRoutes, BASE_URL } from "@/config/api";
import { resolveClientProjectName } from "@/lib/project";

/**
 * Клиент аналитики: просмотры страниц, сессии, глубина и события.
 *
 * Контракт бэкенда (services/api/analyticsRouter):
 *   POST /analytics/collect  { events: [ ...до 25... ] }
 *   type: pageview | event | order, name: [a-z0-9_]
 *   обязательные поля: ts, eventId, sid, vid; у pageview — path/title/url.
 */

const VID_KEY = "yoo_an_vid";
const SID_KEY = "yoo_an_sid";
const SID_TS_KEY = "yoo_an_sid_ts";
const SESSION_TTL = 30 * 60 * 1000;
const BATCH_SIZE = 20;
const MAX_QUEUE = 120;

let started = false;
let queue = [];
let flushTimer = null;
let pageEnteredAt = 0;
let lastPath = null;
let lastPathAt = 0;
let lastReferrer = "";
let scrollMarks = new Set();
let lastProductKey = "";
let lastProductAt = 0;

const now = () => Date.now();

const makeId = () => {
  try {
    if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  } catch (error) {
    /* ignore */
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (char) => {
    const random = (Math.random() * 16) | 0;
    const value = char === "x" ? random : (random & 0x3) | 0x8;
    return value.toString(16);
  });
};

const storage = {
  get(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (error) {
      return null;
    }
  },
  set(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (error) {
      /* ignore */
    }
  },
};

const getVisitorId = () => {
  let vid = storage.get(VID_KEY);
  if (!vid) {
    vid = makeId();
    storage.set(VID_KEY, vid);
  }
  return vid;
};

const getSessionId = () => {
  const sid = storage.get(SID_KEY);
  const ts = Number(storage.get(SID_TS_KEY) || 0);
  if (!sid || !ts || now() - ts > SESSION_TTL) {
    const fresh = makeId();
    storage.set(SID_KEY, fresh);
    storage.set(SID_TS_KEY, String(now()));
    return fresh;
  }
  storage.set(SID_TS_KEY, String(now()));
  return sid;
};

const context = () => ({
  screen: `${window.innerWidth}x${window.innerHeight}`,
  lang: (navigator.language || "ru").slice(0, 2),
});

const buildEvent = (type, name, extra = {}) => {
  const sid = getSessionId();
  return {
    type,
    name,
    eventId: makeId(),
    sid,
    vid: getVisitorId(),
    ts: now(),
    path: window.location.pathname || "/",
    title: document.title || "",
    url: window.location.href,
    referrer: lastReferrer || document.referrer || "",
    context: context(),
    ...extra,
  };
};

const flush = (keepalive = false) => {
  if (typeof window === "undefined") return;
  if (flushTimer) {
    clearTimeout(flushTimer);
    flushTimer = null;
  }
  if (queue.length === 0) return;

  const batch = queue.splice(0, BATCH_SIZE);
  const body = JSON.stringify({ events: batch });

  try {
    fetch(`${BASE_URL}${apiRoutes.ANALYTICS}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        projectname: resolveClientProjectName() || "",
      },
      body,
      keepalive,
      credentials: "include",
    }).catch(() => {
      queue = batch.concat(queue).slice(0, MAX_QUEUE);
    });
  } catch (error) {
    queue = batch.concat(queue).slice(0, MAX_QUEUE);
  }
};

const scheduleFlush = () => {
  if (flushTimer) return;
  flushTimer = setTimeout(() => {
    flushTimer = null;
    flush();
  }, 4000);
};

const enqueue = (event) => {
  if (typeof window === "undefined" || !event) return;
  queue.push(event);
  if (queue.length > MAX_QUEUE) queue = queue.slice(-MAX_QUEUE);
  if (queue.length >= BATCH_SIZE) flush();
  else scheduleFlush();
};

/** Публичные события (add_to_cart, product_view, purchase и т.п.). */
export const trackEvent = (name, props = {}, extra = {}) => {
  if (typeof window === "undefined" || !name) return;
  enqueue(buildEvent("event", String(name).toLowerCase(), { props, ...extra }));
};

const trackProductView = (product) => {
  if (!product?.id) return;
  const key = String(product.id);
  if (lastProductKey === key && now() - lastProductAt < 2000) return;
  lastProductKey = key;
  lastProductAt = now();
  trackEvent("product_view", { productId: key, title: product.title || "" });
};

export const trackProduct = trackProductView;

/** Заказ: тип order + name purchase, сумма в value/currency. */
export const trackOrder = ({ orderId, value, currency = "RUB", props = {} } = {}) => {
  if (typeof window === "undefined") return;
  enqueue(
    buildEvent("order", "purchase", {
      orderId: orderId ? String(orderId) : null,
      value: Number.isFinite(Number(value)) ? Number(value) : null,
      currency,
      props,
    })
  );
};

const trackScrollDepth = () => {
  const doc = document.documentElement;
  const max = Math.max(0, doc.scrollHeight - window.innerHeight);
  const percent = max > 0 ? Math.round((window.scrollY / max) * 100) : 100;
  [25, 50, 75, 100].forEach((threshold) => {
    if (percent >= threshold && !scrollMarks.has(threshold)) {
      scrollMarks.add(threshold);
      enqueue(buildEvent("event", "scroll_depth", { props: { depth: threshold } }));
    }
  });
};

const trackPhoneClick = (event) => {
  const link = event.target?.closest?.('a[href^="tel:"]');
  if (!link) return;
  trackEvent("phone_click", { phone: link.getAttribute("href").replace(/^tel:/i, "") });
};

const sendTimeOnPage = () => {
  if (!pageEnteredAt || !lastPath) return;
  const seconds = Math.round((now() - pageEnteredAt) / 1000);
  if (seconds < 3) return;
  enqueue(buildEvent("event", "time_on_page", { props: { seconds, page: lastPath } }));
  pageEnteredAt = 0;
};

/** Старт трекера: глобальные слушатели + heartbeat сессии. */
export const initAnalytics = () => {
  if (started || typeof window === "undefined") return;
  started = true;

  const onScroll = () => trackScrollDepth();
  const onVisibility = () => {
    if (document.visibilityState === "hidden") {
      sendTimeOnPage();
      flush(true);
    }
  };
  const onPageHide = () => {
    sendTimeOnPage();
    flush(true);
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener("pagehide", onPageHide);
  document.addEventListener("click", trackPhoneClick, true);

  window.setInterval(() => {
    if (document.visibilityState === "visible") {
      enqueue(buildEvent("event", "heartbeat", { props: { seconds: 60 } }));
    }
  }, 60000);
};

/** Просмотр страницы: вызывается при каждом изменении маршрута. */
export const trackPageView = (pathname) => {
  if (typeof window === "undefined") return;
  const path = pathname || window.location.pathname || "/";
  if (path === lastPath && now() - lastPathAt < 500) return;

  sendTimeOnPage();
  lastPath = path;
  lastPathAt = now();
  pageEnteredAt = now();
  scrollMarks = new Set();

  const event = buildEvent("pageview", "pageview");
  lastReferrer = window.location.href;
  enqueue(event);

  if (path.startsWith("/product/")) {
    const productId = path.split("/")[2];
    if (productId) trackProductView({ id: productId });
  }

  if (path === "/checkout") {
    trackEvent("begin_checkout", { step: "checkout" });
  }
};
