import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { languageCode } from "./all";

/**
 * Определение языка без clientjs: модуль может исполняться на сервере при SSR
 * клиентских компонентов, поэтому обращаемся к navigator только в браузере.
 */
export const detectLanguage = () => {
  if (typeof navigator === "undefined") return "ru";
  return languageCode(navigator.language || navigator.userLanguage || "ru");
};

const languageDetector = {
  type: "languageDetector",
  async: false,
  init: () => {},
  detect: () => detectLanguage(),
  cacheUserLanguage: () => {},
};

/**
 * Инициализация с фиксированным "ru" (fallback проекта): первый клиентский
 * рендер совпадает с серверным HTML. Язык браузера/конфига применяется
 * в AppBootstrap после монтирования — как это делал SPA после загрузки options.
 */
if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init({
    compatibilityJSON: "v3",
    lng: "ru",
    resources: {
      kk: { translation: require("./locale/kk.json") },
      en: { translation: require("./locale/en.json") },
    },
    debug: false,
    keySeparator: false,
    initImmediate: false,
    load: "all",
    preload: ["kk", "en"],
    fallbackLng: "ru",
    returnEmptyString: false,
    interpolation: { escapeValue: false },
  });
}

export { languageDetector };

export default i18n;
