# Как добавить шаблон клиента

Практическое руководство для дизайнера/фронтендера. Теория и trade-off —
в [README.md](./README.md).

> Золотое правило: **движок не трогаем**. Новый клиент = папка
> `src/templates/<id>` + строка в реестре + опционально CSS.

---

## 0. Сначала выберите уровень

| Что нужно | Уровень | Сколько файлов |
| --- | --- | --- |
| Другие цвета/шрифт/лого | тема в админке | 0 |
| Цвета + скругления/тени/типографика поверх текущего дизайна | theme-only шаблон | 2 (`manifest.mjs`, `styles.css`) |
| Другой hero или 1–2 блока, остальное как сейчас | partial override | 3–4 |
| Другой каркас и все блоки | полный шаблон | 8+ |

Если сомневаетесь — начните с theme-only. Всегда можно дорастить до
partial override, не меняя id и не переключая конфиг.

---

## 1. Общая структура папки

```
src/templates/<id>/
  manifest.mjs      # обязателен: id, версия, тема, styles
  index.js          # обязателен: контракт модуля (manifest + pages)
  Layout.jsx        # необязателен: свой каркас
  Home.jsx          # необязателен: своя главная
  styles.css        # если нужен свой CSS (manifest.styles = "styles.css")
  ...               # компоненты шаблона
```

`id` — латиница/цифры/дефис, начинается с буквы, совпадает с именем папки
(например, `belka`, `steak-house`).

---

## 2. Theme-only (2 файла, без JS)

### `manifest.mjs`

```js
export default {
  id: "belka",
  name: "Белка — кофейня",
  version: "1.0.0",
  contractVersion: 1,
  extends: "default",
  status: "draft",
  owner: "you@yooapp.ru",
  styles: "styles.css",
  theme: {
    themeType: "light",
    colorMain: "#8a5a2b",
    colorBtn: "#8a5a2b",
    tokens: { "--belka-radius": "14px" },
  },
};
```

### `index.js`

```js
export { default as manifest } from "./manifest.mjs";
```

Всё. `Layout.jsx` и `Home.jsx` не нужны — движок возьмёт default-каркас
и default-главную.

### `styles.css`

```css
:root[data-template="belka"] {
  --belka-radius: 14px;
}

:root[data-template="belka"] .product-card-mini {
  border-radius: var(--belka-radius);
  border: 1px solid rgba(138, 90, 43, 0.16);
}

:root[data-template="belka"] .btn-primary {
  border-radius: 999px;
}

@media (max-width: 767px) {
  :root[data-template="belka"] .product-card-mini {
    border-radius: 10px;
  }
}
```

**Правила CSS:**

- каждый селектор содержит `[data-template="<id>"]`;
- `:root[data-template="<id>"]` — для переменных и `body`;
- `@keyframes`/`@font-face` можно без скоупа, но имена делайте
  префиксными (`belka-fade`);
- нельзя `body { … }`, `.container { … }`, `* { … }` без скоупа;
- нельзя `@import` чужих локальных CSS; внешние шрифты — можно
  (`@import url("https://fonts.googleapis.com/...")` первой строкой).

---

## 3. Partial override (extends default)

Цель: заменить один блок, не копируя остальные.

### `index.js`

```js
import Home from "./Home";
export { default as manifest } from "./manifest.mjs";
export const pages = { home: Home };
```

`Home.jsx` рядом — именно его подхватит сгенерированная клиентская карта
(сервер `index.js` не импортирует). `index.js` остаётся контрактом модуля
для утилит и CI.

```jsx
"use client";

import HomeScreen from "@/templates/shared/HomeScreen";
import sharedWidgets from "@/templates/shared/widgets";
import Hero from "./Hero";

const widgets = { ...sharedWidgets, hello: Hero };

export default function Home(props) {
  return <HomeScreen {...props} widgets={widgets} />;
}
```

`HomeScreen` берёт на себя загрузку/состояния/QR/пустые состояния —
вы отвечаете только за карту виджетов.

### `Hero.jsx`

```jsx
import { Link } from "react-router-dom";
import { getImageURL } from "@/helpers/all";

export default function Hero({ title, desc, media, btnText, btnLink }) {
  const image = media
    ? getImageURL({ path: media, type: "all/web/hello", size: "full" })
    : null;

  return (
    <section className="belka-hero">
      <div>
        <h1>{title}</h1>
        {desc && <p>{desc}</p>}
        <Link className="btn btn-primary" to={btnLink || "/categories"}>
          {btnText || "Меню"}
        </Link>
      </div>
      {image && <img src={image} alt={title || ""} />}
    </section>
  );
}
```

Компонент получает **те же пропсы, что узел конфига** (`title`, `desc`,
`media`, `btnText`, `btnLink`, `items`, …). Никаких дополнительных
обёрток.

Если нужен `menu` — помните: в конфиге это `items` (категории), а
`<Catalog data={items} />` ждёт `data`. Адаптер уже есть в shared; при
своей реализации просто читайте `items`.

---

## 4. Полный шаблон (свой каркас и все блоки)

### `index.js`

```js
import Home from "./Home";
export { default as manifest } from "./manifest.mjs";
export { default as Layout } from "./Layout";
export const pages = { home: Home };
```

### `Layout.jsx`

```jsx
"use client";

import Header from "./Header";
import Footer from "./Footer";
import MobileDock from "@/components/app/MobileDock";

export default function Layout({ children }) {
  return (
    <div className="belka-shell">
      <Header />
      <main>{children}</main>
      <Footer />
      <MobileDock />
    </div>
  );
}
```

`AppBootstrap`, метрика, cookie-баннер и сезонные эффекты уже подключены
в корневом layout — их дублировать не нужно.

### `Home.jsx`

```jsx
"use client";

import { useSelector } from "react-redux";
import ProductRouteModal from "@/components/product/ProductRouteModal";
import Hero from "./sections/Hero";
import Menu from "./sections/Menu";

const SECTIONS = { hello: Hero, menu: Menu };

export default function Home({ initial = null, heading = null }) {
  const storeCatalog = useSelector((state) => state.catalog);
  const catalog = initial?.catalog ?? storeCatalog;
  const widgets = catalog?.widgets ?? [];

  return (
    <>
      {widgets.map((widget, index) => {
        const Section = SECTIONS[widget.value];
        return Section ? <Section key={index} {...widget} /> : null;
      })}
      <ProductRouteModal />
    </>
  );
}
```

Порядок блоков — из конфига, не хардкодьте. `ProductRouteModal` нужен,
если карточки товара открываются по `/product/:id` (как в Itle).

### Manifest

```js
export default {
  id: "belka",
  name: "Белка — кофейня",
  version: "1.0.0",
  contractVersion: 1,
  extends: null,
  status: "draft",
  owner: "you@yooapp.ru",
  styles: "styles.css",
  theme: { themeType: "light", colorMain: "#8a5a2b" },
};
```

---

## 5. Регистрация

`src/lib/templates/registry.js`:

```js
belka: {
  manifest: () => import("@/templates/belka/manifest.mjs"),
},
```

Больше ничего вручную: клиентские lazy-карты (`TemplateShell`/`TemplatePage`)
генерируются из реестра и наличия `Layout.jsx`/`Home.jsx`:

```bash
npm run templates:maps     # обычно не нужно: predev/prebuild делают сами
```

Если добавили `Layout.jsx` или `Home.jsx` — просто перезапустите `npm run dev`
(или `npm run build`), карты обновятся. Никаких `if` в движке и страницах.

Проверить:

```bash
npm run check:templates
```

Скрипт упадёт, если:

- папка не зарегистрирована;
- id ≠ папка;
- манифест не проходит схему;
- есть импорт из чужого шаблона;
- CSS без скоупа;
- CSS импортируется в JS;
- `manifest.styles` не существует;
- клиентские карты устарели (запустите `npm run templates:maps`).

---

## 6. Локальный предпросмотр

### Вариант А: подмена шаблона

```powershell
$env:TEMPLATE_OVERRIDE="belka"
$env:PROJECT_NAME="client.ru"
npm run dev
```

или в браузере (dev/localhost):

```
http://localhost:3000/?__template=belka
http://localhost:3000/?__template=reset
```

### Вариант Б: полный тенант

```powershell
$env:PROJECT_NAME="client.ru"
npm run dev
```

Если бэкенд уже отдаёт `options.template = "belka"` — шаблон включится
сам, как в проде.

### Мок без бэкенда

```powershell
node tools/mock-server.mjs
# в другом терминале
$env:API_BASE_URL="http://127.0.0.1:4010"
$env:FILE_BASE_URL="http://127.0.0.1:4010/file"
$env:PROJECT_NAME="itle.ru"
npm run dev
```

`itle.ru` в моке отдаёт `template: "itle"`, `dreamsushi.ru` — тенант без
шаблона (default). `?__tenant=dreamsushi.ru` переключает тенанта.

---

## 7. Чек-лист перед PR

- [ ] `npm run check:templates` — зелёный
- [ ] `npm run build` — зелёный
- [ ] шаблон открывается на реальном конфиге (не только на моке)
- [ ] desktop + mobile + 320px
- [ ] пустые состояния: нет меню, нет акций, битые картинки
- [ ] карточка товара открывается, добавление в корзину работает
- [ ] корзина/оформление не сломаны (каркас их оборачивает)
- [ ] SEO: `<h1>` ровно один, title/description, canonical
- [ ] CSS только под `[data-template="<id>"]`
- [ ] нет импортов из других шаблонов
- [ ] `owner` указан, `status: "draft"` до активации
- [ ] скриншоты в PR

---

## 8. Активация и откат

1. PR: папка + registry, `status: "draft"`.
2. Ревью/QA через `?__template=<id>`.
3. В админке тенанта: `options.template = "<id>"`.
4. `POST /api/revalidate?secret=…&tags=options`.
5. Проверить `GET /api/template-health` → `active: "<id>", ok: true`.
6. Откат: `template: "default"` или удалить поле + revalidate.

Никаких деплоев на шагах 3–6.

> При изменении `styles.css` поднимите `version` в `manifest.mjs`.
> CSS отдаётся с `Cache-Control: immutable` и версией в query — иначе
> браузеры продолжат использовать старый файл.

---

## 9. Частые ошибки

| Симптом | Причина | Решение |
| --- | --- | --- |
| Стили не применились | нет `manifest.styles` или скоуп не тот | проверить `styles.css` и `data-template` в `<html>` |
| Стили «протекли» на другой сайт | селектор без `[data-template]` | обернуть; CI это ловит |
| Виджет не отображается | имя в `value` не совпадает с ключом карты | сверить конфиг и `SECTIONS`; в dev будет warning |
| `default` грузится у кастомного шаблона | шаблон импортирует default-виджеты | использовать shared или свои |
| Пустая страница | шаблон упал | смотреть `template.load-error`, error boundary, SSR-лог |
| Дизайн старый после активации | кэш `options` | вебхук `revalidate?tags=options` |
| `manifest` не принят | лишние поля/не semver | прогнать `npm run check:templates` |
| Секция обёрнута в `<header>`/`<footer>` | легаси-стили базового слоя (`style.min.css`) рассчитаны на теги и ломают секцию | использовать `<div>`; теги сбрасывать только в своём скоупе (см. reset в `itle/styles.css`) |

---

## 10. Правила дизайна внутри шаблона

- **Токены — в `:root[data-template]`.** Цвета/радиусы/шрифты не
  размазывать по компонентам.
- **Не переопределять base-классы вне скоупа.** Никаких `.btn-primary`
  без префикса.
- **Не использовать `!important`** без причины: скоуп и так даёт
  специфичность.
- **Шрифты** — `@import` первой строкой CSS или `next/font` внутри
  шаблона; не менять глобальный `font-family` вне скоупа.
- **Картинки** — только через `getImageURL()` (учитывает `/file` и
  fallback), не хардкодить домен бэкенда.
- **Деньги/вес** — `customPrice()`/`customWeight()` из `helpers/all`.
- **Ссылки** — `Link` из `react-router-dom` (адаптер Next).
- **SSR**: не читать `window`/`document` в рендере; побочные эффекты —
  в `useEffect`. Для дат/режима работы, зависящих от текущего времени,
  используйте `useMounted()`, иначе hydration mismatch.

---

## 11. Шаблон PR

```md
## Шаблон: belka (Белка — кофейня)

- Уровень: theme-only / partial override / full
- Домен: belka.ru
- Owner: @…
- Скриншоты: desktop / mobile / 320
- Проверки: check:templates ✓, build ✓
- Активация: `options.template = "belka"` после мержа
- Откат: `options.template = "default"`
```
