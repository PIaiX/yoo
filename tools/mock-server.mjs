/**
 * Локальный мок бэкенда (только для проверки, в сборку не входит).
 *
 * Умеет два тенанта:
 *   - default (любой projectName, кроме itle) — прежние тестовые данные;
 *   - itle.ru — данные стейк-кафе ИТЛЕ и `options.template = "itle"`.
 *
 * Запуск:
 *   node tools/mock-server.mjs
 *   API_BASE_URL=http://127.0.0.1:4010 FILE_BASE_URL=http://127.0.0.1:4010/file PROJECT_NAME=itle.ru npm run dev
 *
 * Картинки: на /file/* отдаётся сгенерированный SVG-плейсхолдер, чтобы демо
 * выглядело цельно без реальных фотографий.
 */
import http from "node:http";
import { readFileSync, existsSync } from "node:fs";
import nodePath from "node:path";

const ITLE_PHOTOS = nodePath.join(process.cwd(), "public", "itle", "photos");
const MIME_BY_EXT = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
};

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
    { value: "menu", items: [CATEGORY] },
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
    { value: "popular", title: "Популярное", items: [PRODUCT] },
    { value: "sales", title: "Акции", items: [SALE] },
    {
      value: "categories",
      title: "Категории",
      items: [{ id: 1, title: "Пицца", media: [{ media: "pizza-category.jpg" }] }],
    },
    { value: "blogs", title: "Новости", items: [BLOG] },
    { value: "text", title: "О доставке", desc: "Работаем каждый день с 9 до 22" },
  ],
  categories: [CATEGORY],
};

/* ------------------------------------------------------------------ */
/* Тенант ИТЛЕ                                                         */
/* ------------------------------------------------------------------ */

const dish = ({ id, title, price, weight, subtitle, description, media, tag }) => ({
  id,
  title,
  description,
  price,
  discount: 0,
  priority: id,
  type: "product",
  status: true,
  medias: [{ media, main: true }],
  energy: { kkal: 320, protein: 24, fat: 18, carbohydrate: 8, weight, weightType: "г" },
  tags: tag ? [{ name: tag.key, title: tag.title, value: tag.value }] : [],
  modifiers: [],
  additions: [],
  wishes: [],
  productOptions: [],
  options: { subtitle, modifierPriceSum: false },
});

const ITLE_PRODUCTS = {
  grill1: dish({
    id: 2063,
    title: "СТЕЙК Рибай L (350-400 гр)",
    price: 1940,
    weight: 400,
    subtitle: "400 г",
    description: "Сочный стейк рибай с аппетитной корочкой и узнаваемым рисунком гриля, подается с чесноком конфи, который подчеркивает насыщенный вкус мяса. Идеальная степень прожарки на ваш выбор! Основные ингредиенты:стейк, соль, перец черный дробленый, ч",
    media: "real-grill-1.png",
  }),
  grill2: dish({
    id: 4233,
    title: "Филе Миньон",
    price: 1440,
    weight: 240,
    subtitle: "240 г",
    description: "Нежное филе миньон с маслом чили, соусом чимичурри и чесноком конфи. Яркий вкус в каждой детали! Основные ингредиенты: миньон, соль, специи, соус чимичурри, масло чили, чеснок конфи",
    media: "real-grill-2.png",
  }),
  grill3: dish({
    id: 4265,
    title: "Стейк Топ Блейд",
    price: 1590,
    weight: 291,
    subtitle: "291 г",
    description: "Стейк из самой нежной части лопатки. Мясо с ярким ароматом и насыщенным слегка сладковатым вкусом говядины. Непревзойденный вкус, по праву считается фаворитом среди любителей стейков. Подается с соусом чимичури и чесноком конфи.",
    media: "real-grill-3.png",
  }),
  grill4: dish({
    id: 4726,
    title: "Стейк Мачете",
    price: 1740,
    weight: 202,
    subtitle: "202 г",
    description: "Брутальный альтернативный стейк из вырезки тонкого диафрагменного края. Обладает мощным, ярко выраженным мясным вкусом и волокнистой текстурой. Подается с классическим латиноамериканским соусом Чимичурри на основе зелени и чеснока, который ",
    media: "real-grill-4.png",
  }),
  burger1: dish({
    id: 4838,
    title: "Чикенбургер",
    price: 640,
    weight: 320,
    subtitle: "320 г",
    description: "Бургеры для тебя и твоих любимых",
    media: "real-burger-1.png",
  }),
  burger2: dish({
    id: 4837,
    title: "Искандер Бургер с бараниной",
    price: 920,
    weight: 360,
    subtitle: "360 г",
    description: "Бургеры для тебя и твоих любимых",
    media: "real-burger-2.png",
  }),
  burger3: dish({
    id: 4840,
    title: "Двойной чизбургер",
    price: 840,
    weight: 360,
    subtitle: "360 г",
    description: "Бургеры для тебя и твоих любимых",
    media: "real-burger-3.png",
  }),
  burger4: dish({
    id: 4841,
    title: "Говяжий бургер с сырным соусом",
    price: 840,
    weight: 370,
    subtitle: "370 г",
    description: "Бургеры для тебя и твоих любимых",
    media: "real-burger-4.png",
  }),
  salad1: dish({
    id: 4918,
    title: "Салат с хрустящими баклажанами и томатами",
    price: 640,
    weight: 317,
    subtitle: "317 г",
    description: "Изысканные салаты, в которых прекрасно все",
    media: "real-salad-1.png",
  }),
  salad2: dish({
    id: 4087,
    title: "Цезарь с креветками",
    price: 790,
    weight: 206,
    subtitle: "206 г",
    description: "Хрустящий салат с креветками, покрытый нежным соусом Цезарь. Листья романо и лолло россо создают свежую основу, дополненную золотистыми гренками, сочными помидорами черри и тертым пармезаном. Основные ингредиенты: креветки, соус цезарь, гре",
    media: "real-salad-2.png",
  }),
  salad3: dish({
    id: 4720,
    title: "Гриль салат с ростбифом",
    price: 880,
    weight: 260,
    subtitle: "260 г",
    description: "Теплый, сытный салат. Сочные слайсы ростбифа сочетаются с запеченными на гриле перцами и томатами, пропитанными ароматным маслом, под ярким медово-горчичным соусом",
    media: "real-salad-3.png",
  }),
  salad4: dish({
    id: 4088,
    title: "Цезарь с курицей",
    price: 640,
    weight: 259,
    subtitle: "259 г",
    description: "Хрустящий салат с обжаренной курицей, покрытый нежным соусом цезарь. Листья романо и лолло россо создают свежую основу, дополненную золотистыми гренками, сочными помидорами черри и тертым пармезаном. Основные ингредиенты: курица, соус цезар",
    media: "real-salad-4.png",
  }),
  soup1: dish({
    id: 2302,
    title: "Суп Том Ям",
    price: 890,
    weight: 420,
    subtitle: "420 г",
    description: "Ароматный острый суп Том Ям с вешенками, тигровыми креветками, кальмарами, мидиями и кусочками рыбы, подается с отварным рисом, лаймом и свежей кинзой для пикантности и яркости. Основные ингредиенты: основа для том яма, грибы вешенки, рис о",
    media: "real-soup-1.png",
  }),
  soup2: dish({
    id: 4729,
    title: "Борщ татарский",
    price: 790,
    weight: 554,
    subtitle: "554 г",
    description: "Заготовка (филе говядины, свекла, картофель, капуста, перец болгарский, морковь, репчатый лук, чеснок, томатная паста, соль, перец), хлеб бородинский, сало конское (грива), зеленая горчица (горчица, мята, укроп/ петрушка, кинза), каймак (гу",
    media: "real-soup-2.png",
  }),
  soup3: dish({
    id: 4831,
    title: "Суп с копченой кониной 2026",
    price: 720,
    weight: 330,
    subtitle: "330 г",
    description: "Из хорошего мяса — хороший суп",
    media: "real-soup-3.png",
  }),
  soup4: dish({
    id: 4920,
    title: "Бульон костный с треугольником",
    price: 540,
    weight: 481,
    subtitle: "481 г",
    description: "Из хорошего мяса — хороший суп",
    media: "real-soup-4.png",
  }),
  side1: dish({
    id: 4932,
    title: "Сладкие томаты с маринованным луком",
    price: 440,
    weight: 100,
    subtitle: "100 г",
    description: "Идеальное дополнение к мясному",
    media: "real-side-1.png",
  }),
  side2: dish({
    id: 2116,
    title: "Молодой картофель",
    price: 380,
    weight: 150,
    subtitle: "150 г",
    description: "Обжариваем со сливочным маслом.",
    media: "real-side-2.png",
  }),
  side3: dish({
    id: 2118,
    title: "Овощи по-деревенски",
    price: 580,
    weight: 320,
    subtitle: "320 г",
    description: "Болгарский перец, кабачки,цукини, шампиньоны,брокколи,баклажаны кукуруза, соус чемичури (томаты, болгарский перец, красный лук, перец Халапеньо, чеснок, уксус, оливковое масло, петрушка/укроп, кинза).",
    media: "real-side-3.png",
  }),
  side4: dish({
    id: 2732,
    title: "Батат фри",
    price: 480,
    weight: 150,
    subtitle: "150 г",
    description: "Батат, трюфельное масло, соль.",
    media: "real-side-4.png",
  }),
  dessert1: dish({
    id: 4929,
    title: "Эклер с маком",
    price: 470,
    weight: 160,
    subtitle: "160 г",
    description: "Сладкая точка вечера",
    media: "real-dessert-1.png",
  }),
  dessert2: dish({
    id: 2133,
    title: "Фирменный Щербет",
    price: 560,
    weight: 127,
    subtitle: "127 г",
    description: "Основные ингредиенты: арахис жареный, печенье, изюм, сливки 33%, сахарный песок, белый шоколад.",
    media: "real-dessert-2.png",
  }),
  dessert3: dish({
    id: 4931,
    title: "Наполеон с фисташковым кремом и малиной",
    price: 610,
    weight: 187,
    subtitle: "187 г",
    description: "Сладкая точка вечера",
    media: "real-dessert-3.png",
  }),
  dessert4: dish({
    id: 4930,
    title: "Морковный торт с карамельным мороженым",
    price: 510,
    weight: 218,
    subtitle: "218 г",
    description: "Сладкая точка вечера",
    media: "real-dessert-4.png",
  }),
};

const itleCategory = (id, title, description, items) => ({
  id,
  title,
  description,
  media: [{ media: "site-category-3.jpg" }],
  products: { items },
});

const ITLE_CATEGORIES = [
  itleCategory(31, "Гриль", "При доставке может перейти в следующую степень прожарки!", [
    ITLE_PRODUCTS.grill1,
    ITLE_PRODUCTS.grill2,
    ITLE_PRODUCTS.grill3,
    ITLE_PRODUCTS.grill4,
  ]),
  itleCategory(23, "Бургеры", "Бургеры для тебя и твоих любимых", [
    ITLE_PRODUCTS.burger1,
    ITLE_PRODUCTS.burger2,
    ITLE_PRODUCTS.burger3,
    ITLE_PRODUCTS.burger4,
  ]),
  itleCategory(2, "Салаты", "Изысканные салаты, в которых прекрасно все", [
    ITLE_PRODUCTS.salad1,
    ITLE_PRODUCTS.salad2,
    ITLE_PRODUCTS.salad3,
    ITLE_PRODUCTS.salad4,
  ]),
  itleCategory(3, "Супы", "Из хорошего мяса — хороший суп", [
    ITLE_PRODUCTS.soup1,
    ITLE_PRODUCTS.soup2,
    ITLE_PRODUCTS.soup3,
    ITLE_PRODUCTS.soup4,
  ]),
  itleCategory(7, "Гарниры", "Идеальное дополнение к мясному", [
    ITLE_PRODUCTS.side1,
    ITLE_PRODUCTS.side2,
    ITLE_PRODUCTS.side3,
    ITLE_PRODUCTS.side4,
  ]),
  itleCategory(8, "Десерты", "Сладкая точка вечера", [
    ITLE_PRODUCTS.dessert1,
    ITLE_PRODUCTS.dessert2,
    ITLE_PRODUCTS.dessert3,
    ITLE_PRODUCTS.dessert4,
  ]),
];


const ITLE_AFFILIATE = {
  id: 20,
  title: "ITLЕ на Меридианной",
  full: "Казань, Меридианная, дом 1",
  main: true,
  phone: ["+7 (843) 202-33-20"],
  media: [{ media: "site-rest-1.png" }],
  options: {
    city: "Казань",
    street: "Меридианная",
    house: "1",
    coordinates: { lat: 55.7825, lon: 49.1236 },
    work: Array.from({ length: 7 }, () => ({ start: "11:00", end: "23:00" })),
    discountPickup: "10%",
  },
};

const ITLE_AFFILIATE_2 = {
  id: 21,
  title: "ITLЕ на Спартаковской",
  full: "Казань, Спартаковская, дом 6",
  main: false,
  phone: ["+7 (843) 202-33-20"],
  media: [{ media: "site-rest-2.png" }],
  options: {
    city: "Казань",
    street: "Спартаковская",
    house: "6",
    coordinates: { lat: 55.7795, lon: 49.1355 },
    work: Array.from({ length: 7 }, () => ({ start: "11:00", end: "23:00" })),
  },
};

const ITLE_OPTIONS = {
  options: {
    title: "ИТЛЕ — стейк-кафе",
    name: "itle.ru",
    lang: "ru",
    themeType: "dark",
    template: "itle",
    multiBrand: false,
    cart: true,
    qrApp: false,
    promoVisible: true,
    branding: false,
    colorMain: "#e21a00",
    colorBtn: "#e21a00",
    colorText: "#f5f5f5",
    colorTextTitle: "#f5f5f5",
    colorTextSubtitle: "#9a9a9a",
    delivery: { status: true },
    pickup: { status: true },
    hall: { status: true },
    feedback: { status: false },
    menu: [
      { title: "Меню", page: "/categories", order: 1, status: true },
      { title: "Интерьер", page: "/info", order: 2, status: true },
      { title: "События", page: "/blogs", order: 3, status: true },
      { title: "Контакты", page: "/contact", order: 4, status: true },
    ],
    seo: {
      home: {
        title: "ИТЛЕ — стейк-кафе в Казани",
        description:
          "Сочные стейки и бургеры на угольном гриле. Халяль 360° на всех этапах. Стейк-кафе ИТЛЕ, Казань.",
      },
      category: {
        title: "{{name}} — ИТЛЕ, стейк-кафе",
        description: "{{name}} в стейк-кафе ИТЛЕ. Казань, Меридианная, дом 1.",
      },
      product: {
        title: "{{name}} — ИТЛЕ",
        description: "{{name}} в стейк-кафе ИТЛЕ. Заказать с доставкой или в зале.",
      },
    },
    info: {
      phone: { value: "+7 (843) 202-33-20", status: true },
      whatsapp: { value: "https://wa.me/78432023320", status: true },
      telegram: { value: "https://t.me/itle_steak", status: true },
      instagram: { value: "https://instagram.com/itle_steak", status: true },
      youtube: { value: "https://youtube.com/@itle_steak", status: true },
    },
    app: {
      name: "itle",
      nameAndroid: "ru.itle.app",
      titleIos: "itle",
      accountApple: "987654",
    },
    brand: { id: 2, options: { priceAffiliateType: false } },
    logo: null,
    favicon: null,
  },
  token: "itle-site-token",
  cities: [
    {
      id: 2,
      title: "Казань",
      country: "Россия",
      region: "Татарстан",
      relationCities: [
        { affiliateId: ITLE_AFFILIATE.id, affiliate: ITLE_AFFILIATE },
        { affiliateId: ITLE_AFFILIATE_2.id, affiliate: ITLE_AFFILIATE_2 },
      ],
    },
  ],
  zones: [
    {
      id: 2,
      affiliateId: ITLE_AFFILIATE.id,
      title: "Центр",
      desc: "Центральный район",
      color: "#e21a00",
      data: [
        [49.1, 55.7],
        [49.2, 55.7],
        [49.2, 55.8],
      ],
      minPrice: 1500,
      price: 0,
      priceFree: 5000,
      time: 60,
    },
  ],
  statuses: [
    { id: 1, title: "Новый", main: true, order: 1 },
    { id: 2, title: "Готовится", main: false, order: 2 },
  ],
};

const itleBlogs = [
  {
    id: 20,
    title: "Пять главных ценностей команды ИТLE",
    content: "<p>Команда ИТЛЕ — это люди, которые разделяют ценности бренда.</p>",
    media: [{ media: "site-event-1.png" }],
    date: "19 февраля 2025",
  },
  {
    id: 27,
    title: "Мы открыли собственный пекарный цех",
    content: "<p>Свежий хлеб и выпечка теперь готовятся на собственной пекарне.</p>",
    media: [{ media: "site-event-2.jpg" }],
    date: "23 февраля 2026",
  },
  {
    id: 28,
    title: "Новое меню бизнес-ланчей",
    content: "<p>Сбалансированные обеды по будням с 11:00 до 16:00.</p>",
    media: [{ media: "site-event-3.jpg" }],
    date: "01 апреля 2026",
  },
  {
    id: 2,
    title: "Президент Татарстана посетил фабрику ИТLЕ Kitchen",
    content: "<p>Гостям показали производство готовой еды полного цикла.</p>",
    media: [{ media: "site-event-4.jpg" }],
    date: "01 января 2024",
  },
  {
    id: 21,
    title: "Новое специальное меню в ИТLE",
    content: "<p>Сезонные блюда от шефа уже в меню.</p>",
    media: [{ media: "site-event-5.png" }],
    date: "18 февраля 2025",
  },
];

const itleSale = {
  id: 91,
  title: "Запустили программу лояльности",
  desc: "Бонусы за каждый заказ и подарки к праздникам.",
  medias: [{ media: "site-category-8.jpg", main: true }],
  options: { start: "2024-01-01", end: "2030-01-01" },
};

const ITLE_HOME = {
  widgets: [
    {
      value: "hello",
      title: "Сочные стейки и бургеры, приготовленные на угольном гриле",
      desc:
        "Стейки и бургеры из мяса, приготовленного на угольном гриле, — это сочно, вкусно и по-домашнему.",
      btnText: "Забронировать стол",
      btnLink: "/categories",
      media: [{ media: "site-atmosphere-2.jpg", main: true }],
    },
    {
      value: "about",
      title: "Halal 360° на всех этапах",
      desc:
        "В своей деятельности мы придерживаемся принципа Halal 360° — принцип, сформированный на честности, справедливости и общечеловеческих ценностях.",
      media: [{ media: "site-halal-collage.png", main: true }],
    },
    { value: "menu", items: ITLE_CATEGORIES },
    {
      value: "banners",
      items: [
        {
          id: 91,
          title: "Запустили программу лояльности",
          desc: "Бонусы за каждый заказ и подарки к праздникам.",
          medias: [{ media: "site-category-8.jpg", main: true }],
          options: { linkType: "categories", start: "2024-01-01", end: "2030-01-01" },
        },
        {
          id: 92,
          title: "Заказ в Яндекс Еде",
          desc: "Доставка из стейк-кафе ИТЛЕ теперь в приложении.",
          medias: [{ media: "site-category-6.jpg", main: true }],
          options: { linkType: "categories", start: "2024-01-01", end: "2030-01-01" },
        },
      ],
    },
    {
      value: "text",
      title: "Halal еда — это осознанный выбор",
      desc:
        "Дозволенная пища — это прежде всего залог чистоты и пользы для вашего здоровья, гарантия соблюдения сроков хранения и правил приготовления продуктов, отсутствие вредных и опасных веществ в составе. Халяльные продукты могут употребляться в пищу людьми любой национальности и вероисповедания.",
      media: [{ media: "site-halal-food.png", main: true }],
    },
    { value: "blogs", title: "События", items: itleBlogs },
  ],
  categories: ITLE_CATEGORIES,
};


const send = (res, status, payload) => {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(payload));
};

const escapeXml = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const PALETTES = [
  ["#160f0b", "#8f4526"],
  ["#10140f", "#5a6a42"],
  ["#171013", "#6f3d4b"],
  ["#151008", "#94713a"],
  ["#0f1114", "#3f5a63"],
];

/** Сгенерированная обложка вместо реальных фото — для локального демо. */
const placeholderSvg = (pathname) => {
  const file = decodeURIComponent(pathname.split("/").pop() || "image");
  const label = file
    .replace(/\.(jpe?g|png|webp|svg|gif)$/i, "")
    .replace(/^itle-/, "")
    .replace(/[-_]+/g, " ");

  const hash = [...file].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const [from, to] = PALETTES[hash % PALETTES.length];
  const cx = 200 + (hash % 800);
  const cy = 180 + (hash % 500);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${from}"/>
      <stop offset="0.55" stop-color="${from}"/>
      <stop offset="1" stop-color="${to}"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="${to}" stop-opacity="0.85"/>
      <stop offset="1" stop-color="${to}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="ember" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#c2452c" stop-opacity="0.55"/>
      <stop offset="1" stop-color="#c2452c" stop-opacity="0"/>
    </radialGradient>
    <filter id="soft"><feGaussianBlur stdDeviation="26"/></filter>
  </defs>
  <rect width="1200" height="900" fill="url(#g)"/>
  <circle cx="${cx}" cy="${cy}" r="330" fill="url(#glow)" filter="url(#soft)"/>
  <circle cx="${1100 - (hash % 300)}" cy="${760 - (hash % 200)}" r="260" fill="url(#ember)" filter="url(#soft)"/>
  <path d="M-40 660 Q 260 560 560 650 T 1240 600" fill="none" stroke="rgba(242,233,221,0.10)" stroke-width="2"/>
  <path d="M-40 700 Q 300 610 600 690 T 1240 640" fill="none" stroke="rgba(242,233,221,0.06)" stroke-width="2"/>
  <circle cx="1010" cy="150" r="86" fill="none" stroke="rgba(200,161,91,0.22)" stroke-width="1"/>
  <circle cx="1010" cy="150" r="120" fill="none" stroke="rgba(200,161,91,0.10)" stroke-width="1"/>
  <text x="64" y="112" fill="rgba(242,233,221,0.55)" font-family="Georgia, serif" font-size="22" letter-spacing="7">ИТЛЕ</text>
  <text x="64" y="140" fill="rgba(242,233,221,0.3)" font-family="Arial, sans-serif" font-size="11" letter-spacing="4">СТЕЙК-КАФЕ · КАЗАНЬ</text>
  <text x="64" y="840" fill="rgba(242,233,221,0.32)" font-family="Arial, sans-serif" font-size="11" letter-spacing="3" text-transform="uppercase">${escapeXml(label)}</text>
</svg>`;
};

const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");
  const path = url.pathname;
  const id = Number(url.searchParams.get("id"));
  const link = url.searchParams.get("link");
  const projectName = url.searchParams.get("projectName") || "";
  const isItle = /itle/i.test(projectName);

  // CORS: браузер на localhost:3000 обращается к моку на :4010 напрямую.
  const origin = req.headers.origin || "*";
  res.setHeader("access-control-allow-origin", origin);
  res.setHeader("vary", "origin");
  res.setHeader("access-control-allow-credentials", "true");
  res.setHeader(
    "access-control-allow-headers",
    "content-type, accept, authorization, token, ip, device, versionapi, x-requested-with"
  );
  res.setHeader("access-control-allow-methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  // Изображения (Next проксирует /file/* на FILE_BASE_URL).
  if (path.startsWith("/file/")) {
    const fileName = decodeURIComponent(path.split("/").pop() || "");
    const photoPath = nodePath.join(ITLE_PHOTOS, fileName);

    // Реальные фото из макета: /file/product/product-g1-1.jpg и т.п.
    if (
      fileName &&
      !fileName.includes("/") &&
      !fileName.includes("\\") &&
      photoPath.startsWith(ITLE_PHOTOS + nodePath.sep) &&
      existsSync(photoPath)
    ) {
      const ext = nodePath.extname(fileName).toLowerCase();
      res.writeHead(200, {
        "content-type": MIME_BY_EXT[ext] || "application/octet-stream",
        "cache-control": "public, max-age=3600",
      });
      res.end(readFileSync(photoPath));
      return;
    }

    res.writeHead(200, {
      "content-type": "image/svg+xml; charset=utf-8",
      "cache-control": "public, max-age=3600",
    });
    res.end(placeholderSvg(path));
    return;
  }

  const options = isItle ? ITLE_OPTIONS : OPTIONS;
  const home = isItle ? ITLE_HOME : HOME;
  const categories = isItle ? ITLE_CATEGORIES : [CATEGORY];
  const products = isItle ? Object.values(ITLE_PRODUCTS) : [PRODUCT];
  const sales = isItle ? [itleSale] : [SALE];
  const blogs = isItle ? itleBlogs : [BLOG];

  // Клиентские запросы (axios) не передают projectName — бэкенд в проде
  // определяет тенанта по домену. В моке ищем сущность по всем тенантам,
  // иначе корзина/карточка на локальном демо получают 404.
  const allCategories = [...ITLE_CATEGORIES, CATEGORY];
  const allProducts = [...Object.values(ITLE_PRODUCTS), PRODUCT];
  const allSales = [itleSale, SALE];
  const allBlogs = [...itleBlogs, BLOG];

  if (path === "/catalog/options") return send(res, 200, options);
  if (path === "/catalog/home") return send(res, 200, home);

  if (path === "/catalog/categoryList") {
    return send(
      res,
      200,
      categories.map(({ id: categoryId, title, media }) => ({ id: categoryId, title, media }))
    );
  }

  if (path === "/catalog/category") {
    const category = allCategories.find((item) => Number(item.id) === id);
    if (category) return send(res, 200, category);
    return send(res, 404, { status: "error", error: "Категория не найдена" });
  }

  if (path === "/catalog/products") {
    return send(res, 200, {
      items: allProducts,
      pagination: { total: allProducts.length },
    });
  }

  if (path === "/catalog/product") {
    const product = allProducts.find((item) => Number(item.id) === id);
    if (product) return send(res, 200, product);
    return send(res, 404, { status: "error", error: "Товар не найден" });
  }

  if (path === "/sale") return send(res, 200, { items: sales });

  if (path === "/sale/one") {
    const sale = allSales.find((item) => Number(item.id) === id);
    if (sale) return send(res, 200, sale);
    return send(res, 404, { status: "error", error: "Акция не найдена" });
  }

  if (path === "/blog") return send(res, 200, { items: blogs });

  if (path === "/blog/one") {
    const blog = allBlogs.find((item) => Number(item.id) === id);
    if (blog) return send(res, 200, blog);
    return send(res, 404, { status: "error", error: "Новость не найдена" });
  }

  if (path === "/document") {
    return send(res, 200, {
      documents: {
        items: [
          { id: 1, title: "Политика конфиденциальности", link: "policy" },
          { id: 2, title: "Доставка и оплата", link: "delivery" },
        ],
        pagination: {},
      },
    });
  }

  if (path === "/document/one") {
    if (link === "policy") {
      return send(res, 200, { content: "<p>Политика конфиденциальности</p>" });
    }
    if (link === "delivery") {
      return send(res, 200, { content: "<p>Доставка и оплата</p>" });
    }
    return send(res, 404, { status: "error", error: "Документ не найден" });
  }

  return send(res, 404, { status: "error", error: "not found" });
});

const port = Number(process.env.MOCK_PORT || 4010);
server.listen(port, "127.0.0.1", () => {
  console.log(`[mock] http://127.0.0.1:${port}`);
  console.log(`[mock] default и itle.ru (options.template = "itle")`);
});
