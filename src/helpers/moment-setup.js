import moment from "moment-timezone";
import momentRu from "moment/locale/ru";

/**
 * Единая настройка moment и на сервере, и в браузере: иначе SSR отдаёт
 * английские названия дней (moment.weekdaysShort в шапке), а клиент — русские,
 * и React сообщает о рассинхроне гидрации.
 */
moment.updateLocale("ru", momentRu);
moment.locale("ru");

export default moment;
