"use client";

/**
 * Клиентское обновление <head> при навигации внутри модальных окон
 * (карточка товара открывается без перехода — URL меняется через
 * history.replaceState, поэтому метаданные нужно обновить вручную).
 */

const SNAPSHOT_KEY = "__clientMetaSnapshot";

const findMeta = (selector) => document.head.querySelector(selector);

const writeMeta = (selector, attribute, value, create) => {
  let node = findMeta(selector);
  if (!node && value) {
    node = document.createElement("meta");
    Object.entries(create ?? {}).forEach(([key, val]) =>
      node.setAttribute(key, val)
    );
    document.head.appendChild(node);
  }
  if (node && value !== undefined) {
    if (value === null) node.remove();
    else node.setAttribute(attribute, value);
  }
};

const writeCanonical = (href) => {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link && href) {
    link = document.createElement("link");
    link.rel = "canonical";
    document.head.appendChild(link);
  }
  if (link && href) link.href = href;
};

const takeSnapshot = () => {
  if (window[SNAPSHOT_KEY]) return;
  window[SNAPSHOT_KEY] = {
    title: document.title,
    description: findMeta('meta[name="description"]')?.content ?? null,
    ogTitle: findMeta('meta[property="og:title"]')?.content ?? null,
    ogDescription: findMeta('meta[property="og:description"]')?.content ?? null,
    canonical: document.head.querySelector('link[rel="canonical"]')?.href ?? null,
  };
};

export function setClientPageMeta({ title, description, path, image }) {
  if (typeof document === "undefined") return;
  takeSnapshot();

  if (title) {
    document.title = title;
    writeMeta('meta[property="og:title"]', "content", title);
    writeMeta('meta[name="twitter:title"]', "content", title);
  }

  if (description) {
    const short = String(description).replace(/<[^>]+>/g, " ").trim().slice(0, 160);
    writeMeta('meta[name="description"]', "content", short);
    writeMeta('meta[property="og:description"]', "content", short);
    writeMeta('meta[name="twitter:description"]', "content", short);
  }

  if (path) {
    const url = window.location.origin + path;
    writeCanonical(url);
    writeMeta('meta[property="og:url"]', "content", url);
  }

  if (image) {
    writeMeta('meta[property="og:image"]', "content", image);
    writeMeta('meta[name="twitter:image"]', "content", image);
  }
}

export function resetClientPageMeta() {
  if (typeof document === "undefined") return;
  const snapshot = window[SNAPSHOT_KEY];
  if (!snapshot) return;

  document.title = snapshot.title;
  writeMeta('meta[name="description"]', "content", snapshot.description);
  writeMeta('meta[property="og:title"]', "content", snapshot.ogTitle);
  writeMeta('meta[property="og:description"]', "content", snapshot.ogDescription);
  writeCanonical(snapshot.canonical);

  window[SNAPSHOT_KEY] = null;
}
