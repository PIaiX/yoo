/**
 * Локальный мок бэкенда (только для проверки миграции, в сборку не входит).
 * Повторяет фактические контракты SPA: /catalog/options, /catalog/home,
 * /catalog/categoryList, /catalog/category, /catalog/product, /sale, /sale/one,
 * /blog, /blog/one, /document, /document/one.
 */
import http from "node:http";

const AFFILIATE = {
  id: 10,
  title: "Филиал на Баумана",
  full: "Казань, Баумана 1",
  main: true,
  phone: ["+79990000001", "+79990000002"],
  media: [{ media: "affiliate.jpg" }],
  options: {
    city: "Казань",
    street: "Баумана",
    house: "1",
    coordinates: { lat: 55.7903, lon: 49.1216 },
    work: Array.from({ length: 7 }, () => ({ start: "09:00", end: "22:00" })),
  },
};

const PRODUCT = {
  id: 5,
  title: "Пицца Маргарита",
  description: "Томатный соус, моцарелла, базилик",
  price: 590,
  discount: 0,
  priority: 1,
  type: "product",
  status: true,
  medias: [{ media: "pizza.jpg", main: true }],
  energy: { kkal: 250, protein: 10, fat: 8, carbohydrate: 30, weight: 450, weightType: "г" },
  tags: [{ name: "vegetarian", title: "Вегетарианское", value: "/imgs/tags/vegetarian.png" }],
  modifiers: [],
  additions: [],
  wishes: [],
  productOptions: [],
  options: { subtitle: "Классика", modifierPriceSum: false },
};

const CATEGORY = {
  id: 1,
  title: "Пицца",
  description: "Свежая пицца на тонком тесте",
  media: [{ media: "pizza-category.jpg" }],
  products: { items: [PRODUCT] },
};

const SALE = {
  id: 7,
  title: "Скидка 20% на пиццу",
  desc: "Только сегодня",
  medias: [{ media: "sale.jpg", main: true }],
};

const BLOG = {
  id: 3,
  title: "Новая пицца в меню",
  content: "<p>Попробуйте нашу новую пиццу с томатами.</p>",
  media: [{ media: "blog.jpg" }],
};

const OPTIONS = {
  options: {
    title: "Тестовая доставка",
    name: "ru.yooapp.app",
    lang: "ru",
    themeType: "light",
    multiBrand: false,
    cart: true,
    qrApp: false,
    promoVisible: true,
    colorMain: "#222222",
    colorBtn: "#222222",
    delivery: { status: true },
    pickup: { status: true },
    hall: { status: false },
    feedback: { status: false },
    menu: [
      { title: "Контакты", page: "/contact", order: 1, status: true },
      { title: "Акции", page: "/promo", order: 2, status: true },
    ],
    seo: {
      home: {
        title: "Доставка еды в Казани — Тестовая доставка",
        description: "Горячая еда с доставкой за 60 минут.",
      },
      category: {
        title: "{{name}} с доставкой — {{site}}",
        description: "Заказать {{name}} с доставкой по городу.",
      },
      product: {
        title: "{{name}} — заказать с доставкой",
        description: "{{name}} с доставкой на дом.",
      },
    },
    info: {
      phone: { value: "+79990000001", status: true },
      whatsapp: { value: "https://wa.me/79990000001", status: true },
    },
    app: {
      name: "yooapp",
      nameAndroid: "ru.yooapp.app",
      titleIos: "yooapp",
      accountApple: "123456",
    },
    brand: { id: 1, options: { priceAffiliateType: false } },
    logo: [{ media: "logo.svg" }],
    favicon: [{ media: "favicon.ico" }],
  },
  token: "test-site-token",
  cities: [
    {
      id: 1,
      title: "Казань",
      country: "Россия",
      region: "Татарстан",
      relationCities: [{ affiliateId: AFFILIATE.id, affiliate: AFFILIATE }],
    },
  ],
  zones: [
    {
      id: 1,
      affiliateId: AFFILIATE.id,
      title: "Центр",
      desc: "Центральный район",
      color: "#f56057",
      data: [
        [49.1, 55.7],
        [49.2, 55.7],
        [49.2, 55.8],
      ],
      minPrice: 500,
      price: 100,
      priceFree: 1500,
      time: 60,
    },
  ],
  statuses: [{ id: 1, title: "Новый", main: true, order: 1 }],
};

const HOME = {
  widgets: [
    {
      value: "hello",
      title: "Доставка еды в Казани",
      desc: "Готовим и привозим за 60 минут",
      btnText: "Смотреть меню",
      btnLink: "/categories",
      media: [{ media: "hello.jpg" }],
    },
    {
      value: "menu",
      items: [CATEGORY],
    },
    {
      value: "banners",
      size: "big",
      items: [
        {
          id: 1,
          title: "Баннер",
          medias: [{ media: "banner.jpg" }],
          options: { linkType: "categories", start: "2024-01-01", end: "2030-01-01" },
        },
      ],
    },
    {
      value: "popular",
      title: "Популярное",
      items: [PRODUCT],
    },
    {
      value: "sales",
      title: "Акции",
      items: [SALE],
    },
    {
      value: "categories",
      title: "Категории",
      items: [{ id: 1, title: "Пицца", media: [{ media: "pizza-category.jpg" }] }],
    },
    {
      value: "blogs",
      title: "Новости",
      items: [BLOG],
    },
    {
      value: "text",
      title: "О доставке",
      desc: "Работаем каждый день с 9 до 22",
    },
  ],
  categories: [CATEGORY],
};

const send = (res, status, payload) => {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(payload));
};

const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  const path = url.pathname;
  const id = Number(url.searchParams.get("id"));
  const link = url.searchParams.get("link");

  if (path === "/catalog/options") return send(res, 200, OPTIONS);
  if (path === "/catalog/home") return send(res, 200, HOME);
  if (path === "/catalog/categoryList")
    return send(res, 200, [{ id: 1, title: "Пицца", media: [{ media: "pizza-category.jpg" }] }]);
  if (path === "/catalog/category") {
    if (id === 1) return send(res, 200, CATEGORY);
    return send(res, 404, { status: "error", error: "Категория не найдена" });
  }
  if (path === "/catalog/products")
    return send(res, 200, { items: [PRODUCT], pagination: { total: 1 } });
  if (path === "/catalog/product") {
    if (id === 5) return send(res, 200, PRODUCT);
    return send(res, 404, { status: "error", error: "Товар не найден" });
  }
  if (path === "/sale") return send(res, 200, { items: [SALE] });
  if (path === "/sale/one") {
    if (id === 7) return send(res, 200, SALE);
    return send(res, 404, { status: "error", error: "Акция не найдена" });
  }
  if (path === "/blog") return send(res, 200, { items: [BLOG] });
  if (path === "/blog/one") {
    if (id === 3) return send(res, 200, BLOG);
    return send(res, 404, { status: "error", error: "Новость не найдена" });
  }
  if (path === "/document")
    return send(res, 200, {
      documents: { items: [{ id: 1, title: "Политика", link: "policy" }], pagination: {} },
    });
  if (path === "/document/one") {
    if (link === "policy") return send(res, 200, { content: "<p>Политика конфиденциальности</p>" });
    if (link === "delivery") return send(res, 200, { content: "<p>Доставка и оплата</p>" });
    return send(res, 404, { status: "error", error: "Документ не найден" });
  }

  return send(res, 404, { status: "error", error: "not found" });
});

const port = Number(process.env.MOCK_PORT || 4010);
server.listen(port, "127.0.0.1", () => {
  console.log(`[mock] http://127.0.0.1:${port}`);
});
