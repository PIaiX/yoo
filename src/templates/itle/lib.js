import { getImageURL, sortMain } from "@/helpers/all";

/** Бренд (слово) — используется в шапке и подвале, если бэкенд не дал title. */
export const BRAND = "ИТЛЕ";
export const BRAND_SUB = "СТЕЙК-КАФЕ";

/** Дизайн-ассеты шаблона (public/itle). */
export const IMG = {
  hero: "/itle/photos/site-atmosphere-2.jpg",
  heroFood: "/itle/photos/site-category-2.jpg",
  halalCollage: "/itle/photos/site-category-6.jpg",
  halalFood: "/itle/photos/site-category-4.jpg",
  halal360: "/itle/photos/site-category-3.jpg",
  classic: "/itle/photos/site-category-6.jpg",
  menuClassic: "/itle/photos/menu-classic.jpg",
  interior: [
    "/itle/photos/site-atmosphere-3.webp",
    "/itle/photos/site-atmosphere-4.jpg",
    "/itle/photos/site-atmosphere-1.jpg",
    "/itle/photos/site-atmosphere-2.jpg",
  ],
  events: [
    "/itle/photos/site-event-1.png",
    "/itle/photos/site-event-2.jpg",
    "/itle/photos/site-event-3.jpg",
  ],
  venues: ["/itle/photos/site-rest-1.png", "/itle/photos/site-rest-2.png"],
  bonuses: "/itle/photos/site-atmosphere-1.jpg",
  jobs: "/itle/photos/site-event-4.jpg",
  brandCluster: "/itle/photos/brand-cluster.png",
};

/** Иконки из макета. */
export const ICON = {
  steak: "/itle/icons/steak.svg",
  burger: "/itle/icons/burger.svg",
  salad: "/itle/icons/salad.svg",
  soup: "/itle/icons/soup.svg",
  spaghetti: "/itle/icons/spaghetti.svg",
  cake: "/itle/icons/cake.svg",
  fire: "/itle/icons/fire.svg",
  bbq: "/itle/icons/bbq.svg",
  bear: "/itle/icons/bear.svg",
  medal: "/itle/icons/medal.svg",
  meatGrinder: "/itle/icons/meat-grinder.svg",
  meat: "/itle/icons/meat.svg",
  diversity: "/itle/icons/diversity.svg",
  halal: "/itle/icons/halal.svg",
  fork: "/itle/icons/fork-knife.svg",
  bag: "/itle/icons/bag.svg",
  location: "/itle/icons/location.svg",
  star: "/itle/icons/star.svg",
  close: "/itle/icons/close.svg",
  diamondFork: "/itle/icons/diamond-fork.svg",
  diamondHalal: "/itle/icons/diamond-halal.svg",
  instagram: "/itle/icons/instagram.svg",
  telegram: "/itle/icons/telegram.svg",
  youtube: "/itle/icons/youtube.svg",
  wallet: "/itle/icons/wallet.svg",
  car: "/itle/icons/car.svg",
  creditCard: "/itle/icons/credit-card.svg",
  payment: "/itle/icons/payment.svg",
  calendar: "/itle/icons/calendar.svg",
  like: "/itle/icons/like.svg",
};

const CATEGORY_ICONS = [
  [/грил|стейк|мясо|шашлык/i, ICON.steak],
  [/бургер/i, ICON.burger],
  [/салат/i, ICON.salad],
  [/суп|бощ|борщ/i, ICON.soup],
  [/горяч|паст|гарнир/i, ICON.spaghetti],
  [/десерт|сладк|торт|морож/i, ICON.cake],
  [/напит|кофе|чай/i, ICON.cake],
];

/** Иконка категории по названию с бэкенда (fallback — «вилка»). */
export const categoryIcon = (title = "") => {
  const found = CATEGORY_ICONS.find(([re]) => re.test(String(title)));
  return found ? found[1] : ICON.fork;
};

/** Первое изображение из массива media или строка — в полный URL файла. */
export const mediaUrl = (medias, type = "product", size = "full") => {
  const first = Array.isArray(medias) ? sortMain(medias)[0]?.media : medias;
  return first ? getImageURL({ path: first, type, size }) : null;
};

/** Фото для карточки: сначала бэкенд, затем дизайн-ассет. */
export const dishImage = (product, fallback = null) =>
  mediaUrl(product?.medias, "product") || fallback;

export const phoneHref = (phone) => {
  const value = Array.isArray(phone) ? phone[0] : phone;
  if (!value) return null;
  return `tel:${String(value).replace(/[^\d+]/g, "")}`;
};

export const toPhoneText = (phone) => {
  const value = Array.isArray(phone) ? phone[0] : phone;
  return value ? String(value) : null;
};

export const productsOf = (category) =>
  category?.products?.items ?? category?.products ?? [];

export const affiliatesOf = (context) =>
  (context?.affiliates ?? []).filter((item) => item && item.status !== 0);

/** Адрес филиала: options.street/house или title/full. */
export const affiliateAddress = (affiliate) => {
  const street = affiliate?.options?.street;
  const house = affiliate?.options?.house;
  if (street) return [street, house].filter(Boolean).join(", ");
  return affiliate?.title || affiliate?.full || "";
};

export const affiliateCity = (affiliate) =>
  affiliate?.options?.city || affiliate?.city || "";

export const affiliateFullAddress = (affiliate) => {
  const city = affiliateCity(affiliate);
  const address = affiliateAddress(affiliate);
  return [city, address].filter(Boolean).join(", ");
};

/**
 * Режим работы: массив из 7 дней (как в конфиге филиала).
 * Строка не зависит от текущего дня — SSR и клиент совпадают.
 */
export const weekHours = (work) => {
  if (!Array.isArray(work) || work.length === 0) return null;
  const first = work[0];
  if (!first?.start || !first?.end) return null;
  return `Ежедневно ${first.start}—${first.end}`;
};

/** Дни недели для карточки заведения (Пн..Вс). */
export const WEEK_LABELS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

export const weekSchedule = (work) => {
  if (!Array.isArray(work) || work.length < 7) return [];
  return work.slice(0, 7).map((day, index) => ({
    label: WEEK_LABELS[index],
    start: day?.start || null,
    end: day?.end || null,
    closed: !day?.start || !day?.end,
  }));
};

const RU_MONTHS = [
  "января",
  "февраля",
  "марта",
  "апреля",
  "мая",
  "июня",
  "июля",
  "августа",
  "сентября",
  "октября",
  "ноября",
  "декабря",
];

/** Дата вида «9 февраля» из ISO/таймстемпа. Без зависимости от локали клиента. */
export const eventDate = (value) => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return `${date.getDate()} ${RU_MONTHS[date.getMonth()]}`;
};

/** Часы работы: берём расписание филиала с бэкенда. */
export const affiliateWork = (affiliate) => {
  const work = affiliate?.options?.work;
  return weekSchedule(work);
};

export const isMenuLink = (link) =>
  typeof link === "string" && link.trim().startsWith("#");

/** Навигация по макету (структура бренда). */
export const NAVIGATION = [
  { title: "О проекте", to: "/info" },
  { title: "Блюда", to: "/categories" },
  { title: "Новинки", to: "/categories" },
  { title: "Сеты", to: "/categories" },
  { title: "Интерьер", to: "/interior" },
  { title: "Отзывы", to: "/reviews" },
  { title: "Контакты", to: "/contact" },
  { title: "Акции", to: "/promo" },
  { title: "Бонусы", to: "/bonuses" },
  { title: "События", to: "/events" },
  { title: "Вакансии", to: "/jobs" },
  { title: "Доставка", to: "/delivery" },
];

export const NAV_COLUMNS = [
  [
    { title: "О проекте", to: "/info" },
    { title: "Бонусы", to: "/bonuses" },
    { title: "Акции", to: "/promo" },
    { title: "Отзывы", to: "/reviews" },
  ],
  [
    { title: "События", to: "/events" },
    { title: "Вакансии", to: "/jobs" },
    { title: "Доставка", to: "/delivery" },
    { title: "Контакты", to: "/contact" },
  ],
  [
    { title: "Интерьер", to: "/interior" },
    { title: "Блюда", to: "/categories" },
    { title: "Новинки", to: "/categories" },
    { title: "Сеты", to: "/categories" },
  ],
];

/** Мега-меню в шапке: две колонки как в макете. */
export const MEGA_NAV = [NAV_COLUMNS[0], NAV_COLUMNS[1]];

/** Подвал: три колонки как в макете. */
export const FOOTER_NAV = [
  [
    { title: "О проекте", to: "/info" },
    { title: "Интерьер", to: "/interior" },
    { title: "Отзывы", to: "/reviews" },
    { title: "Контакты", to: "/contact" },
  ],
  [
    { title: "Акции", to: "/promo" },
    { title: "Блюда", to: "/categories" },
    { title: "Новинки", to: "/categories" },
    { title: "Сеты", to: "/categories" },
  ],
  [
    { title: "Бонусы", to: "/bonuses" },
    { title: "События", to: "/events" },
    { title: "Вакансии", to: "/jobs" },
    { title: "Доставка", to: "/delivery" },
  ],
];

export const MAIN_NAV = [
  { title: "Меню", to: "/categories" },
  { title: "Интерьер", to: "/interior" },
];

export const BRANDS = [
  {
    title: "ИТЛЕ BISTRO",
    subtitle: "Семейное бистро",
    color: "orange",
    glyph: "fork",
    icon: ICON.fork,
  },
  {
    title: "ИТЛЕ KITCHEN",
    subtitle: "Фабрика готовой еды",
    color: "green",
    glyph: "hat",
    icon: ICON.fork,
  },
  {
    title: "ИТЛЕ ДОСТАВКА",
    subtitle: "Быстрая доставка халяль",
    color: "blue",
    glyph: "box",
    icon: ICON.car,
  },
];

export const SOCIALS = [
  { title: "WhatsApp", icon: ICON.like, href: "https://wa.me/78432023320" },
  { title: "Telegram", icon: ICON.telegram, href: "https://t.me/itle" },
  { title: "Instagram", icon: ICON.instagram, href: "https://instagram.com/itle" },
  { title: "VK", icon: ICON.like, href: "https://vk.com/itle" },
  { title: "YouTube", icon: ICON.youtube, href: "https://youtube.com/@itle" },
];

export const RATINGS = [
  { brand: "Яндекс", value: "309", href: "https://yandex.ru/maps" },
  { brand: "Google", value: "217", href: "https://google.com/maps" },
  { brand: "2ГИС", value: "182", href: "https://2gis.ru" },
  { brand: "Tripadvisor", value: "442", href: "https://tripadvisor.ru" },
  { brand: "ZOON", value: "209", href: "https://zoon.ru" },
  { brand: "Фламп", value: "115", href: "https://flamp.ru" },
];

export const FEATURES = [
  {
    icon: ICON.fire,
    title: "Готовим на открытом огне на углях",
    text: "Живой огонь и угольный гриль вместо газа и электричества",
  },
  {
    icon: ICON.bear,
    title: "Своя детская комната и вкусное детское меню",
    text: "Игровая зона, комната для намаза и меню для детей",
  },
  {
    icon: ICON.meatGrinder,
    title: "Собственный мясной цех",
    text: "Разделка и вызревание мяса на месте",
  },
  {
    icon: ICON.medal,
    title: "Сертификация ISO 22000, HACCP, HALAL",
    text: "Качество и безопасность на всех этапах",
  },
  {
    icon: ICON.diversity,
    title: "Более 500 сотрудников в группе компаний",
    text: "Большая команда одного бренда",
  },
  {
    icon: ICON.meat,
    title: "Камера влажного вызревания стейков",
    text: "Стейки с идеальной текстурой и вкусом",
  },
];

export const HALAL_STATS = [
  { value: "1 060 000", label: "гостей накормили" },
  { value: "253 000", label: "стейков и авторских бургеров приготовили" },
];

export const ATMOSPHERE_TEXT =
  "Атмосферу создают открытая кухня, которая позволяет наблюдать за всеми процессами приготовления блюд, уникальная детская игровая зона, комната для намаза, разнообразное меню, а также уютный интерьер, выполненный в природных текстурах камня и дерева. Обстановка заведения отсылает нас к ощущениям тёплого домашнего очага для всей семьи.";

export const HALAL_LEAD =
  "Дозволенная пища — это прежде всего осознанный выбор человека в пользу натуральной, чистой, благой еды.";

export const HALAL_TEXT = [
  "Сегодня маркировка Халяль служит дополнительным свидетельством качества для покупателей. Данный знак свидетельствует о качестве продукта, о его соответствии самым высоким стандартам и об отсутствии вредных добавок и примесей. Так, например, все продукты Халяль должны производиться только из высококачественного сырья, без использования алкоголя, ГМО, вредных синтетических консервантов.",
  "Поэтому халяльную продукцию сегодня выбирают не только мусульмане, но и люди, не имеющие прямого отношения к исламу, но стремящиеся покупать продукты, произведённые с особым вниманием или дополнительным контролем. Немаловажный фактор в выборе продукта — его качество. Мы уверены, человеку не должно быть безразлично то, что он ест, ведь от этого напрямую зависит его самоощущение и здоровье.",
];

/** Второй блок «Халяль 360° на всех этапах»: принципы ведения бизнеса. */
export const HALAL_PRINCIPLES = [
  "Принцип Халаль 360° — это образ жизни и модель ведения бизнеса. Мы соблюдаем правила дозволенности и разрешенности во всех процессах и на всех этапах работы. Начиная от договоров (отсутствие пени и судных процентов), финансирования и выбора сырья, до взаимоотношений с сотрудниками, заботы о госте и других процессах. Насквозь, на 360° мы придерживаемся принципов Халяль.",
];

export const DEPARTMENTS = [
  {
    title: "Отдел доставки",
    note: "Всегда готовы помочь по вашему вопросу с доставкой из стейк-кафе",
    phone: "+7 (917) 287-46-47",
    email: "dostavka@itle.pro",
  },
  {
    title: "Отдел кадров",
    note: "Менеджер",
    person: "Мирослава",
    phone: "+7 (927) 457-45-72",
    email: "hr@itle.pro",
  },
  {
    title: "Отдел качества",
    note: "Руководитель отдела",
    person: "Роксана",
    phone: "+7 (927) 678-06-66",
    email: "r.khasyanova@itlekitchen.ru",
  },
  {
    title: "Отдел маркетинга",
    note: "Менеджер",
    person: "Венера",
    phone: "+7 (967) 772-29-13",
    email: "venera@itle.pro",
  },
];

export const BONUS_STEPS = [
  {
    title: "Перейдите на страницу регистрации",
    text: "Создайте личный кабинет на сайте или в приложении ИТЛЕ",
  },
  {
    title: "Введите ваш актуальный номер телефона",
    text: "На него придёт код подтверждения, а карта привяжется к номеру",
  },
  {
    title: "Готово! Новая виртуальная wallet-карта ИТЛЕ",
    text: "Начисляем 500 приветственных баллов и 5% кэшбэка с каждого заказа",
  },
];

export const BONUS_FAQ = [
  {
    q: "Как начисляются бонусы?",
    a: "5% кэшбэка от суммы заказа в зале и в доставке. Баллы приходят на виртуальную wallet-карту после оплаты заказа.",
  },
  {
    q: "Как списать бонусы?",
    a: "На этапе оформления заказа: выберите «Списать бонусы» и укажите количество баллов. Списать можно до 50% от суммы заказа.",
  },
  {
    q: "Сколько живут бонусы?",
    a: "Баллы действуют 12 месяцев с момента начисления. Срок действия указан в личном кабинете.",
  },
  {
    q: "Где работает карта?",
    a: "Во всех заведениях сети ИТЛЕ Bistro, ИТЛЕ Kitchen и в доставке ИТЛЕ.",
  },
];

export const VACANCIES = [
  {
    city: "Казань, Меридианная, дом 1",
    title: "Продавец-кассир в кафе",
    description:
      "Работа продавцом-кассиром в кафе Итле. Требования: порядочность и трудолюбие. Условия: работа в кафе, проезд до места работы городским автобусом 40 маршрута. Выход на стажировку только после собеседования. Стажировка (не оплачивается) длится от 1 рабочего дня, всё зависит от ваших профессиональных навыков.",
    salary: "от 45 000 ₽",
    experience: "От 3 до 6 лет",
    employment: "Полная занятость",
    schedule: "Сменный график",
    cityShort: "Казань",
  },
  {
    city: "Казань, Спартаковская, дом 6",
    title: "Курьер, подработка с ежедневными выплатами",
    description:
      "Доставка заказов из стейк-кафе по городу. Своя или наша термосумка, выплаты каждый день. Требования: аккуратность, пунктуальность, знание города. Гибкий график: можно совмещать с учёбой.",
    salary: "от 40 000 ₽",
    experience: "Без опыта",
    employment: "Подработка",
    schedule: "Свободный график",
    cityShort: "Казань",
  },
  {
    city: "Казань, Меридианная, дом 1",
    title: "Повар на угольный гриль",
    description:
      "Готовим на живом огне: стейки, бургеры, гриль. Обучаем работе с камерой вызревания и угольным грилем. Требования: опыт работы на кухне от года, аккуратность, командная работа.",
    salary: "от 60 000 ₽",
    experience: "От 1 года",
    employment: "Полная занятость",
    schedule: "Сменный график",
    cityShort: "Казань",
  },
];

export const INTERIOR_GALLERY = [
  "/itle/photos/site-atmosphere-1.jpg",
  "/itle/photos/site-atmosphere-2.jpg",
  "/itle/photos/site-atmosphere-3.webp",
  "/itle/photos/site-atmosphere-4.jpg",
  "/itle/photos/site-rest-1.png",
  "/itle/photos/site-rest-2.png",
];

export const DELIVERY_CARDS = [
  {
    icon: ICON.bag,
    title: "Самовывоз",
    text: "Заказ из кафе: две точки самовывоза в Казани — Меридианная, дом 1 и Спартаковская, дом 6.",
  },
  {
    icon: ICON.car,
    title: "Доставка вашего заказа",
    text: "Доставим ваш заказ при сумме от 500 ₽. Бесплатная доставка заказа при сумме от 1 500 ₽.",
  },
  {
    icon: ICON.creditCard,
    title: "Оплата банковской картой",
    text: "Онлайн-оплата на сайте при оформлении заказа. Visa, Mastercard, МИР.",
  },
  {
    icon: ICON.wallet,
    title: "Оплата при получении",
    text: "Оплата картой или наличными курьеру при получении заказа. Подготовьте сумму без сдачи.",
  },
];

export const RESERVE_PHONE = "+7 (843) 202-33-20";

export const formatPrice = (value) => {
  const number = Number(value);
  if (!Number.isFinite(number)) return "";
  return `${Math.round(number).toLocaleString("ru-RU")} ₽`;
};

/**
 * Вес/порция: те же правила, что в customWeight ядра, но с округлением
 * до десятых (570.001г → 570г, 200.996г → 201г).
 */
export const WEIGHT_UNITS = {
  мл: "мл",
  л: "л",
  гр: "гр",
  кг: "кг",
  т: "т",
  шт: "шт",
  м: "м",
  см: "см",
};

export const formatWeight = (weight, weightType) => {
  if (weight === null || weight === undefined || weight === "") return null;
  const unit = WEIGHT_UNITS[weightType] || "г";
  let value = Number(weight);
  if (!Number.isFinite(value) || value <= 0) return null;
  if (value < 1 && unit === "г") {
    const decimals = String(value).split(".")[1]?.length ?? 0;
    value = Math.pow(10, decimals) * value;
  }
  value = Math.round(value * 10) / 10;
  return `${value}${unit}`;
};

export const productWeight = (product) =>
  formatWeight(
    product?.energy?.weight ?? product?.enegry?.weight,
    product?.energy?.weightType ?? product?.enegry?.weightType
  );
