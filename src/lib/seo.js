import { headers } from "next/headers";
import en from "@/helpers/locale/en.json";
import kk from "@/helpers/locale/kk.json";

/**
 * Единая точка SEO: те же fallback-цепочки, что были в экранах SPA
 * (options.seo.* → бренд → город → перевод), но выполняемые на сервере
 * до отправки HTML.
 */

const DICTIONARIES = { en, kk };

export const DEFAULT_DESCRIPTION =
  "Закажите еду онлайн с доставкой! Широкий выбор вкусных блюд, удобный поиск и быстрая доставка.";

export const translate = (key, lang = "ru") => {
  if (!key) return "";
  if (!lang || lang === "ru") return key;
  const dictionary = DICTIONARIES[lang];
  return dictionary?.[key] ?? key;
};

export const DEFAULT_OPTIONS = {
  title: "",
  seo: {},
};

/** Порт helpers/all.js → generateSeoText (шаблоны {{name}} / {{site}}). */
export const generateSeoText = ({ text, name, site } = {}) => {
  if (!text) return "";
  const regexName = /\{\{name\}\}/;
  const regexSite = /\{\{site\}\}/;
  let replaced = String(text).replace(/<[^>]+>/g, "").slice(0, 160);
  if (name) replaced = replaced.replace(regexName, name);
  if (site) replaced = replaced.replace(regexSite, site);
  return replaced;
};

const brandTitle = (options, affiliate) =>
  options?.title || affiliate?.title || "YooApp";

const withBrand = (options, affiliate, suffix) => {
  const base = affiliate?.title || options?.title;
  return base ? `${base} - ${suffix}` : suffix;
};

const seoField = (options, page, field) => {
  const value = options?.seo?.[page]?.[field];
  return typeof value === "string" && value.trim().length > 0 ? value : null;
};

const seoTemplate = (options, page, field, ctx) =>
  generateSeoText({
    text: seoField(options, page, field) ?? "",
    name: ctx?.name,
    site: options?.title,
  });

/**
 * Возвращает { title, description, image, noindex } для страницы.
 * page — ключ из options.seo (home, category, product, sale…).
 */
export function resolvePageSeo(page, ctx = {}) {
  const { options = {}, affiliate = null, lang = "ru", entity = null } = ctx;
  const t = (key) => translate(key, lang);
  const name = entity?.title ?? entity?.name ?? null;

  switch (page) {
    case "home": {
      const title =
        seoField(options, "home", "title") ||
        (options?.title
          ? `${options.title} - ${t("доставка еды на дом, офис")}`
          : affiliate?.title
          ? `${affiliate.title} - ${t("доставка еды на дом, офис")}`
          : t("Главная"));
      const description =
        seoField(options, "home", "description") ||
        t(DEFAULT_DESCRIPTION);
      return { title, description, image: null };
    }

    case "categories": {
      const title =
        seoField(options, "categories", "title") ||
        (affiliate?.title
          ? `${affiliate.title} - ${t("Каталог")}`
          : options?.title
          ? `${options.title} - ${t("Каталог")}`
          : t("Каталог"));
      const description =
        seoField(options, "categories", "description") ||
        t(
          "Ищите вкусную и свежую еду? Выберите подходящую категорию и найдите любимые блюда."
        );
      return { title, description, image: null };
    }

    case "category": {
      const title =
        name && seoField(options, "category", "title")
          ? seoTemplate(options, "category", "title", { name })
          : name && affiliate?.title
          ? `${affiliate.title} - ${name}`
          : name && options?.title
          ? `${options.title} - ${name}`
          : name || t("Категория");
      const description =
        name && seoField(options, "category", "description")
          ? seoTemplate(options, "category", "description", { name })
          : entity?.description ||
            t(
              "Добавьте блюдо из этой категории в корзину и наслаждайтесь вкусной едой прямо сейчас!"
            );
      return { title, description, image: entity?.image ?? null };
    }

    case "product": {
      const title =
        name && seoField(options, "product", "title")
          ? seoTemplate(options, "product", "title", { name })
          : name && affiliate?.title
          ? `${affiliate.title} - ${name}`
          : name && options?.title
          ? `${options.title} - ${name}`
          : name || t("Товар");
      const description =
        name && seoField(options, "product", "description")
          ? seoTemplate(options, "product", "description", { name })
          : entity?.description ||
            t(
              "Закажите это блюдо с доставкой на дом или в офис — быстро и вкусно."
            );
      return { title, description, image: entity?.image ?? null };
    }

    case "sale": {
      const title =
        name && seoField(options, "sale", "title")
          ? seoTemplate(options, "sale", "title", { name })
          : name && affiliate?.title
          ? `${affiliate.title} - ${name}`
          : name && options?.title
          ? `${options.title} - ${name}`
          : name || t("Акция");
      const description =
        seoField(options, "sale", "description")
          ? seoTemplate(options, "sale", "description", {
              name: entity?.desc ?? name,
            })
          : entity?.desc ||
            t(
              "Успейте воспользоваться выгодным предложением и насладитесь вкусной едой по доступной цене."
            );
      return { title, description, image: entity?.image ?? null };
    }

    case "sales": {
      const title =
        seoField(options, "sales", "title") ||
        (affiliate?.title
          ? `${affiliate.title} - ${t("Акции")}`
          : options?.title
          ? `${options.title} - ${t("Акции")}`
          : t("Акции"));
      const description =
        seoField(options, "sales", "description") ||
        t(
          "Закажите любимую еду со скидкой! У нас всегда действуют выгодные акции и специальные предложения."
        );
      return { title, description, image: null };
    }

    case "blog": {
      const title =
        name && seoField(options, "blog", "title")
          ? seoTemplate(options, "blog", "title", { name })
          : name && affiliate?.title
          ? `${affiliate.title} - ${name}`
          : name && options?.title
          ? `${options.title} - ${name}`
          : name || t("Новость");
      const description =
        seoField(options, "blog", "description")
          ? seoTemplate(options, "blog", "description", {
              name: entity?.content ?? name,
            })
          : entity?.content ||
            t(
              "Узнайте свежие новости о нашей службе доставки, новых ресторанах, акциях и специальных предложениях."
            );
      return {
        title,
        description: String(description).replace(/<[^>]+>/g, " ").trim(),
        image: entity?.image ?? null,
      };
    }

    case "blogs": {
      const title =
        seoField(options, "blogs", "title") ||
        (affiliate?.title
          ? `${affiliate.title} - ${t("Новости")}`
          : options?.title
          ? `${options.title} - ${t("Новости")}`
          : t("Новости"));
      const description =
        seoField(options, "blogs", "description") ||
        t(
          "Узнайте свежие новости о нашей службе доставки, новых ресторанах, акциях и специальных предложениях."
        );
      return { title, description, image: null };
    }

    case "info": {
      const title =
        seoField(options, "info", "title")
          ? seoTemplate(options, "info", "title", {})
          : affiliate?.title || options?.title || t("Информация");
      const description =
        seoField(options, "info", "description")
          ? seoTemplate(options, "info", "description", {})
          : t(
              "Узнайте свежие новости о нашей службе доставки, новых ресторанах, акциях и специальных предложениях."
            );
      return { title, description, image: null };
    }

    case "contact": {
      const title =
        seoField(options, "contact", "title") ||
        (affiliate?.title
          ? `${affiliate.title} - ${t("Контакты")}`
          : options?.title
          ? `${options.title} - ${t("Контакты")}`
          : t("Контакты"));
      const description =
        seoField(options, "contact", "description") ||
        `${brandTitle(options, affiliate)} - ${t("Контакты")}`;
      return { title, description, image: null };
    }

    case "cart": {
      const title =
        seoField(options, "cart", "title") || t("Корзина");
      const description =
        seoField(options, "cart", "description") ||
        t("Ваша корзина");
      return { title, description, image: null, noindex: true };
    }

    case "document": {
      const base = affiliate?.title || options?.title || "YooApp";
      const suffix = entity?.title || t("Политика конфиденциальности");
      return {
        title: `${base} - ${suffix}`,
        description: entity?.content
          ? `${String(entity.content).replace(/<[^>]+>/g, " ").slice(0, 160)}`
          : `${base} - ${suffix}`,
        image: null,
      };
    }

    default:
      return {
        title: options?.title || affiliate?.title || "YooApp",
        description: DEFAULT_DESCRIPTION,
        image: null,
      };
  }
}

/** Абсолютный адрес сайта: env → заголовки запроса → localhost. */
export async function getBaseUrl() {
  const envUrl =
    process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL || "";
  if (envUrl) return envUrl.replace(/\/$/, "");

  try {
    const headerList = await headers();
    const host =
      headerList.get("x-forwarded-host") || headerList.get("host");
    if (host) {
      const proto =
        headerList.get("x-forwarded-proto") ||
        (host.startsWith("localhost") || host.startsWith("127.0.0.1")
          ? "http"
          : "https");
      return `${proto}://${host}`;
    }
  } catch (error) {
    // headers() доступен только в рамках запроса.
  }

  return "http://localhost:3000";
}

/** Абсолютный адрес изображения по умолчанию — логотип из конфига. */
export async function defaultImageUrl(options) {
  const base = await getBaseUrl();
  const logo = options?.logodark || options?.logo;
  if (!logo) return `${base}/yooapp.png`;
  const path = Array.isArray(logo)
    ? logo[0]?.media
    : typeof logo === "object"
    ? logo?.media
    : logo;
  if (!path) return `${base}/yooapp.png`;
  return `${base}/file/all/web/logo/${path}`;
}

const truncate = (value, length = 160) =>
  value ? String(value).replace(/\s+/g, " ").trim().slice(0, length) : "";

/**
 * Собирает объект Metadata для Next.js: canonical, OG, Twitter,
 * robots, alternate — из реальных полей конфига.
 */
export async function buildMetadata({
  seo = {},
  path = "/",
  options = {},
  image = null,
  type = "website",
  noindex = false,
  lang = "ru",
} = {}) {
  const baseUrl = await getBaseUrl();
  const canonical = `${baseUrl}${path.startsWith("/") ? path : `/${path}`}`;
  const title = truncate(seo.title, 120) || options?.title || "YooApp";
  const description = truncate(seo.description);
  const imageUrl =
    image && String(image).startsWith("http")
      ? image
      : image
      ? `${baseUrl}${image.startsWith("/") ? "" : "/"}${image}`
      : await defaultImageUrl(options);

  const verification = options?.yandexVerifyId
    ? { yandex: options.yandexVerifyId }
    : undefined;

  return {
    metadataBase: new URL(baseUrl),
    title,
    description,
    keywords: undefined,
    alternates: {
      canonical,
      languages: {
        // URL-локалей в проекте нет: язык определяется на клиенте,
        // поэтому hreflang указывает на тот же адрес.
        [lang]: canonical,
        "x-default": canonical,
      },
    },
    robots: noindex
      ? { index: false, follow: false, nocache: true }
      : {
          index: true,
          follow: true,
          googleBot: { index: true, follow: true, "max-image-preview": "large" },
        },
    verification,
    openGraph: {
      type,
      siteName: options?.title || "YooApp",
      title,
      description,
      url: canonical,
      locale: lang === "ru" ? "ru_RU" : lang === "kk" ? "kk_KZ" : "en_US",
      images: [{ url: imageUrl, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}
