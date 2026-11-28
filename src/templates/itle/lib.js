import { getImageURL, sortMain } from "@/helpers/all";

export const BRAND = "ITLЕ";
export const BRAND_SUB = "СТЕЙК-КАФЕ";

/** Ассеты дизайна (экспорт из макета), лежат в public/itle. */
export const IMG = {
  hero: "/itle/photos/site-atmosphere-2.jpg",
  halalCollage: "/itle/photos/site-halal-collage.png",
  halalSide: "/itle/photos/site-halal-collage.png",
  halalFood: "/itle/photos/site-halal-food.png",
  halal360: "/itle/photos/site-category-6.jpg",
  menuClassic: "/itle/photos/site-category-8.jpg",
  atmosphere: [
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
  locations: ["/itle/photos/site-rest-1.png", "/itle/photos/site-rest-2.png"],
  dishSalad: "/itle/photos/real-salad-4.png",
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
  menu: "/itle/icons/menu.svg",
  location: "/itle/icons/location.svg",
  star: "/itle/icons/star.svg",
  plus: "/itle/icons/plus.svg",
  minus: "/itle/icons/minus.svg",
  check: "/itle/icons/check.svg",
  caret: "/itle/icons/caret-right.svg",
  instagram: "/itle/icons/instagram.svg",
  telegram: "/itle/icons/telegram.svg",
  youtube: "/itle/icons/youtube.svg",
  heart: "/itle/icons/heart.svg",
  wallet: "/itle/icons/wallet.svg",
  car: "/itle/icons/car.svg",
  creditCard: "/itle/icons/credit-card.svg",
  payment: "/itle/icons/payment.svg",
  calendar: "/itle/icons/calendar.svg",
  like: "/itle/icons/like.svg",
  close: "/itle/icons/close.svg",
  diamondFork: "/itle/icons/diamond-fork.svg",
  diamondHalal: "/itle/icons/diamond-halal.svg",
};

/** Иконка категории по её названию с бэкенда. */
const CATEGORY_ICONS = {
  гриль: ICON.steak,
  стейки: ICON.steak,
  бургеры: ICON.burger,
  салаты: ICON.salad,
  супы: ICON.soup,
  гарниры: ICON.spaghetti,
  десерты: ICON.cake,
  мороженое: ICON.cake,
  напитки: ICON.cake,
};

export const categoryIcon = (title = "") => {
  const key = String(title).trim().toLowerCase();
  return CATEGORY_ICONS[key] ?? ICON.steak;
};

/** Первое изображение из массива media или строка — в полный URL файла. */
export const mediaUrl = (medias, type = "product", size = "full") => {
  const first = Array.isArray(medias) ? sortMain(medias)[0]?.media : medias;
  return first ? getImageURL({ path: first, type, size }) : null;
};

/** Фото для карточки: сначала бэкенд, затем дизайн-ассет. */
export const dishImage = (product, fallback = IMG.dishSalad) =>
  mediaUrl(product?.medias, "product") || fallback;

export const phoneHref = (phone) => {
  const value = Array.isArray(phone) ? phone[0] : phone;
  if (!value) return null;
  return `tel:${String(value).replace(/[^\d+]/g, "")}`;
};

export const productsOf = (category) =>
  category?.products?.items ?? category?.products ?? [];

/**
 * Режим работы: массив из 7 дней (как в конфиге филиала).
 * Строка не зависит от текущего дня — SSR и клиент совпадают.
 */
export const weekHours = (work) => {
  if (!Array.isArray(work) || work.length === 0) return null;
  const first = work[0];
  if (!first?.start || !first?.end) return null;
  const same = work.every(
    (day) => day?.start === first.start && day?.end === first.end
  );
  return same
    ? `Ежедневно ${first.start}—${first.end}`
    : `Сегодня ${first.start}—${first.end}`;
};

export const isMenuLink = (link) =>
  typeof link === "string" && link.trim().startsWith("#");

export const toPhoneText = (phone) => {
  const value = Array.isArray(phone) ? phone[0] : phone;
  return value ? String(value) : null;
};

/** Навигация из макета (у бренда фиксированная структура). */
export const NAVIGATION = [
  { title: "О проекте", to: "/info" },
  { title: "События", to: "/blogs" },
  { title: "Бонусы", to: "/info#bonus" },
  { title: "Вакансии", to: "/info#vacancies" },
  { title: "Акции", to: "/promo" },
  { title: "Доставка и оплата", to: "/delivery" },
  { title: "Отзывы", to: "/info#reviews" },
  { title: "Контакты", to: "/contact" },
];

export const BRANDS = [
  {
    title: "ITLЕ BISTRO",
    subtitle: "Семейное бистро",
    color: "orange",
    icon: ICON.fork,
  },
  {
    title: "ITLЕ KITCHEN",
    subtitle: "Фабрика готовой еды",
    color: "green",
    icon: ICON.fork,
  },
  {
    title: "ITLЕ ДОСТАВКА",
    subtitle: "Быстрая доставка халяль",
    color: "blue",
    icon: ICON.car,
  },
];

export const RATINGS = [
  { brand: "Яндекс", value: "309", caption: "положительных отзывов" },
  { brand: "Google", value: "217", caption: "положительных отзывов" },
  { brand: "2GIS", value: "182", caption: "положительных отзывов" },
  { brand: "Tripadvisor", value: "442", caption: "положительных отзывов" },
  { brand: "Zoon", value: "209", caption: "положительных отзывов" },
  { brand: "Отзовик", value: "115", caption: "положительных отзывов" },
];

export const FEATURES = [
  {
    icon: ICON.bbq,
    title: "Готовим на угольном гриле",
    text: "Без газа и электричества, на живом огне",
  },
  {
    icon: ICON.bear,
    title: "Детская комната и меню",
    text: "Игровая зона и детское меню для семей",
  },
  {
    icon: ICON.medal,
    title: "Сертификация",
    text: "ISO 22000, HACCP и HALAL",
  },
  {
    icon: ICON.meat,
    title: "Камера вызревания",
    text: "Вакуумное вызревание стейков",
  },
  {
    icon: ICON.car,
    title: "Своя доставка",
    text: "Собственная доставка и курьеры",
  },
  {
    icon: ICON.diversity,
    title: "Более 500 сотрудников",
    text: "Большая команда одного бренда",
  },
];
