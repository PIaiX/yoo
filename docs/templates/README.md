# Шаблоны клиентов: архитектура, контракт и эксплуатация

Документ описывает систему, которая уже реализована в этом репозитории:
каждый клиент может получить собственный дизайн, не превращая конструктор
в 50 форков. Здесь — архитектура, контракт, правила изоляции, раскатка,
тестирование и эксплуатация.

> Коротко: бэкенд отдаёт `options.template`, сервер лениво грузит модуль
> `src/templates/<id>`, клиент получает **только свой** шаблон и **только свой**
> CSS. Нет шаблона/ошибка/опечатка → default + структурированный лог.
> Существующие тенанты не меняют поведение: у них `template` отсутствует.

---

## 0. Два уровня кастомизации и правило перехода

| Уровень | Что меняется | Где живёт | Деплой | Пример |
| --- | --- | --- | --- | --- |
| **Тема** (config-driven) | цвета, шрифтовые классы, лого, favicon, радиусы через CSS-переменные | `options.*` с бэкенда → `resolveTheme()` | нет | «сделайте кнопку зелёной» |
| **Шаблон** (code-driven) | каркас, состав/порядок секций, разметка, свои виджеты, типографика и анимации | папка `src/templates/<id>` | да | «хочу другой дизайн, как в Figma» |

**Правило перехода (одно предложение):**
если изменение выражается значением в конфиге и не требует новой разметки
или JS — это тема; если нужна другая структура/компонент/поведение — это
шаблон; если правка нужна трём и более клиентам — это изменение shared-слоя,
а не новый шаблон.

| Запрос клиента | Решение |
| --- | --- |
| Другой цвет кнопки, ссылок, фона | тема (`colorMain`, `colorBtn`, `themeType`) |
| Другой логотип/фавикон | конфиг (`logo`, `favicon`) |
| Другой шрифт из поддерживаемых | тема (`themeFont*`) |
| «Сделайте карточки круглыми» | тема, если это CSS-переменная шаблона; иначе шаблон |
| Другая сетка меню, другой hero, порядок блоков | шаблон |
| Свой header/footer | шаблон |
| Новая страница с особым дизайном | шаблон (`pages`) |
| Правка, нужная всем клиентам | shared-компонент/движок |

Антипаттерн: заводить шаблон ради цвета. Это удваивает стоимость поддержки
дизайна и ломает статистику. И наоборот: пытаться сделать «другой каркас»
через конфиг — это скрытый шаблон с плохим DX.

---

## 1. Архитектура

### Слои

```
┌─────────────────────────────────────────────────────────────────────┐
│ Backend                                                             │
│   GET /catalog/options?projectName=<домен>                          │
│   options.template = "itle" | "" | отсутствует                      │
└───────────────────────────────┬─────────────────────────────────────┘
                                │ SSR, fetch с revalidate + tags
┌───────────────────────────────▼─────────────────────────────────────┐
│ Engine (не знает про конкретных клиентов)                           │
│  src/lib/server/template.js   getActiveTemplate / style href         │
│                               / health; ТОЛЬКО манифест              │
│  src/lib/templates/registry.js    id → () => import(manifest.mjs)    │
│  src/lib/templates/selection.js   чистая логика выбора + fallback    │
│  src/lib/templates/schema.js      Zod-валидация контракта             │
│  src/lib/templates/load.js        ленивое чтение манифеста           │
│  src/lib/templates/telemetry.js   структурированные логи             │
│  src/components/app/TemplateShell.jsx  lazy-карта Layout (клиент)    │
│  src/components/app/TemplatePage.jsx   lazy-карта Home (клиент)      │
│  src/components/app/template-maps.generated.js  генерируется из      │
│                               реестра + файлов Layout/Home           │
│  app/layout.jsx               <html data-template> + CSS + Shell     │
│  app/page.jsx                 <TemplatePage templateId={…}>          │
└───────────────┬─────────────────────────────────┬───────────────────┘
                │                                 │
┌───────────────▼──────────────┐   ┌──────────────▼───────────────────┐
│ Contract                     │   │ Shared layer                     │
│  manifest (id/version/…)     │   │  src/templates/shared/HomeScreen │
│  Layout? pages? widgets?     │   │  src/templates/shared/WidgetList │
│  contractVersion = 1         │   │  src/templates/shared/widgets.js │
└───────────────┬──────────────┘   │  (общие виджеты поверх           │
                │                  │   src/components/widget/*)       │
┌───────────────▼──────────────────▼───────────────────────────────────┐
│ Templates (по папке на клиента)                                     │
│  default  — текущий дизайн (100% обратная совместимость)            │
│  itle     — полностью независимый дизайн + свой каркас              │
│  demo-theme    — только CSS (демо нижней границы)                   │
│  demo-override — extends default + один свой виджет (демо середины) │
└─────────────────────────────────────────────────────────────────────┘
```

### Жёсткие правила зависимостей

1. **Движок → шаблоны**: только реестр манифестов. Сервер не импортирует
   React-компоненты шаблонов: иначе Next включает их в клиентский манифест
   layout и тенант грузит чужой JS.
2. **Шаблон → движок/shared/components/helpers**: можно.
3. **Шаблон → другой шаблон**: нельзя. Исключение: `extends: "default"`
   (наследование default-каркаса/виджетов) — и это проверяется скриптом.
4. **Shared → шаблон**: нельзя (иначе общий код начнёт зависеть от клиента).
5. **Контент**: данные приходят с бэкенда одинаково; шаблон не ходит в API
   за «своими» данными. Он получает те же `widgets/categories` и только
   отображает их. Это ключ к тому, что новый дизайн не требует нового бэкенда.
6. **Компоненты шаблона грузятся только клиентскими lazy-картами**
   (`TemplateShell`/`TemplatePage`), которые генерируются из реестра.
   Серверный layout вообще не видит компоненты клиентов.

### Куда класть общие виджеты

- **`src/components/widget/*`, `src/components/ProductCard*`** — базовые
  реализации, существовавшие до шаблонов. Их использует `shared`-слой.
- **`src/templates/shared/widgets.js`** — единая карта «виджет → компонент»
  для default-подобных дизайнов. Сюда добавляется виджет, если он нужен
  **двум и более** тенантам.
- **`src/templates/<id>/sections/*`** — виджет конкретного клиента. Если
  через месяц он понадобился второму клиенту — переносим в shared и
  подключаем обоим (не копируем).
- **`src/components/`** — только то, что не является виджетом главной
  (кнопки, инпуты, модалки, cart-логика).

Путь промоушена: `template A/sections/x` → `shared/widgets` → при общей
структуре ещё и `components/widget`. Обратный путь (из shared в шаблон) —
  запрещён: это признак того, что shared перестал быть общим.

---

## 2. Структура папок (реальная, под 10–50 шаблонов)

```
src/
  templates/
    shared/                     # общее для default-подобных шаблонов
      widgets.js                # карта виджетов (default-реализации)
      WidgetList.jsx            # порядок, поиск, skip + boundary
      WidgetBoundary.jsx
      HomeScreen.jsx            # универсальная главная (не для Itle)
    default/
      manifest.mjs
      index.js                  # контракт модуля (manifest + pages)
      Layout.jsx                # обёртка над SiteFrame для lazy-карты
      Home.jsx
    itle/                       # первый клиент с полностью своим дизайном
      manifest.mjs
      index.js
      Layout.jsx
      ItleHeader.jsx
      ItleFooter.jsx
      Home.jsx
      lib.js
      styles.css                # отдаётся /api/template-style/itle
      sections/
        Hero.jsx  Menu.jsx  DishCard.jsx  Popular.jsx  About.jsx
        Banners.jsx  Sales.jsx  Journal.jsx  Categories.jsx  TextBlock.jsx
        Empty.jsx
    demo-theme/                 # только тема: manifest + styles.css
      manifest.mjs
      index.js
      styles.css
    demo-override/              # partial override
      manifest.mjs
      index.js
      Home.jsx
      Hero.jsx
      styles.css
  lib/
    templates/                  # движок (не зависит от клиентов)
    server/template.js          # серверный резолв (только манифест)
  components/
    app/
      TemplateShell.jsx         # lazy-карта Layout (клиент)
      TemplatePage.jsx          # lazy-карта Home (клиент)
      template-maps.generated.js # генерируется из реестра
  components/                   # общие компоненты, не виджеты
app/
  layout.jsx                    # <html data-template>, тема, CSS шаблона
  page.jsx                      # <TemplatePage active.id>
  product/[productId]/page.jsx
  api/template-style/[templateId]/route.js
  api/template-health/route.js
tools/
  generate-template-maps.mjs    # генерирует клиентские lazy-карты
  check-templates.mjs           # CI: изоляция, CSS-скоуп, манифесты
  mock-server.mjs               # локальные тенанты (default + itle)
docs/templates/
  README.md                     # этот файл
  AUTHORING.md                  # как добавить шаблон
```

Плоская структура `src/templates/<id>` выбрана осознанно: поиск папки по
id из лога, CODEOWNERS на папку, удаление одной директорией.

---

## 3. Контракт шаблона

### 3.1 Manifest (обязателен)

`src/templates/<id>/manifest.mjs` — чистый ESM-объект, импортируется и
сервером, и CI-скриптом:

```js
export default {
  id: "itle",                 // = имя папки
  name: "ИТЛЕ — стейк-кафе",
  version: "2.0.0",           // semver шаблона
  contractVersion: 1,         // под какую версию контракта написан
  extends: null,              // null | "default"
  status: "active",           // active | draft | example | deprecated
  owner: "design@yooapp.ru",  // кто отвечает
  styles: "styles.css",       // подключается через /api/template-style
  theme: {                    // дефолты темы; бэкенд важнее
    themeType: "dark",
    colorMain: "#e21a00",
    colorBtn: "#e21a00",
    colorText: "#f5f5f5",
    tokens: { "--it-bg": "#111111", "--it-red": "#e21a00" },
  },
  previewHosts: ["itle.ru", "www.itle.ru"],
};
```

Zod-схема: `src/lib/templates/schema.js`. Правила:
`id` совпадает с папкой; `version` — semver; `contractVersion` не выше
поддерживаемого движком; неизвестные поля запрещены (`strict`), чтобы
опечатка не жила молча.

### 3.2 Модуль: `index.js` и файлы Layout/Home

```js
// index.js — контракт модуля для утилит/CI (runtime его не импортирует)
export { default as manifest } from "./manifest.mjs";
export { default as Layout } from "./Layout";     // необязательно
export const pages = { home: Home };              // необязательно
```

Фактическая загрузка компонентов идёт **по файлам**, а не через `index.js`:

- `templates/<id>/Layout.jsx` → попадает в `TEMPLATE_LAYOUTS`;
- `templates/<id>/Home.jsx` → попадает в `TEMPLATE_HOMES`.

Карты генерирует `tools/generate-template-maps.mjs` из реестра и наличия
файлов. Это сделано сознательно: если сервер импортирует `index.js`
шаблона, Next регистрирует компоненты всех клиентов в клиентском
манифесте layout — и тенант грузит чужой JS. Поэтому сервер видит только
`manifest.mjs`, а компоненты — ленивые карты на клиенте.

| Артефакт | Обязателен | Что делает | Если отсутствует |
| --- | --- | --- | --- |
| `manifest.mjs` | да | id, тема, стили, версия | шаблон невалиден → default |
| `Layout.jsx` | нет | свой header/footer/shell | берётся default (`SiteFrame`) |
| `Home.jsx` | нет | полностью своя главная | берётся default `HomeScreen` |
| `index.js` | да (CI) | контракт модуля для утилит | CI-ошибка |
| `widgets` (в Home) | нет | карта виджетов для композиции | берётся shared |

`widgets` — часть авторского контракта: шаблон передаёт карту в
`HomeScreen`/`WidgetList`, и тот ищет реализацию в порядке
**шаблон → shared**. Сам движок не сериализует карту компонентов через
RSC-границу — это принципиально: компоненты живут в клиентском графе
своего шаблона.

### 3.3 Пропсы виджетов

Единый контракт: виджет получает **узел конфига** с бэкенда как плоский
объект.

```jsx
// конфиг: { value: "hello", title: "...", desc: "...", media: [...] }
<Hero {...widget} />
// Hero({ title, desc, media, btnText, btnLink })
```

Это совпадает с тем, как устроены существующие виджеты (`WidgetHello` и др.),
поэтому default-слой — тонкие адаптеры. Исключение — `menu`: в конфиге это
категории, а `Catalog` ждёт `data`; адаптер лежит в
`src/templates/shared/widgets.js`:

```jsx
const MenuWidget = ({ items }) => <Catalog data={items} />;
```

Новый шаблон, который переопределяет `menu`, получает `{ items }` — то есть
то же, что и конфиг. Никаких «особых» пропсов, которые надо угадывать.

### 3.4 Partial override: `extends: "default"`

Три уровня стоят одинаково дешево и используют один контракт:

**a) Только тема (без JS).** `demo-theme`: manifest + CSS, нет ни `Layout`,
ни `pages`. Движок берёт default-каркас и default-главную.

**b) Частичный override.** `demo-override`: свой `Home`, который берёт
shared-карту и заменяет один виджет:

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

Остальные виджеты не копируются. `Layout` не переопределён → default.

**c) Полностью независимый.** `itle`: свой `Layout.jsx`, своя `Home.jsx`, свои
виджеты, свой CSS. Default-код в клиентский бандл не попадает.

### 3.5 Как типы гарантируют совместимость пропсов

Проект осознанно на JSX (см. README), поэтому в рантайме работают Zod +
структурная проверка, а на уровне типов контракт выглядит так (готов к
переносу в TS / отдельный `contract.d.ts`):

```ts
import type { ComponentType, ReactNode } from "react";

export interface TemplateManifest {
  id: string;
  name: string;
  version: `${number}.${number}.${number}`;
  contractVersion: 1;
  extends?: "default" | null;
  status?: "active" | "draft" | "example" | "deprecated";
  styles?: `${string}.css`;
  theme?: TemplateTheme;
}

export type WidgetProps<T = Record<string, unknown>> = T & { value: string };
export type WidgetMap = Record<string, ComponentType<any>>;

export interface HomeProps {
  initial: { catalog: HomeCatalog } | null;
  heading?: string | null;
}

export interface TemplateModule<W extends WidgetMap = WidgetMap> {
  manifest: TemplateManifest;
  Layout?: ComponentType<{ children: ReactNode }>;
  pages?: { home?: ComponentType<HomeProps> };
  widgets?: W;
}
```

Гарантия «нельзя подменить виджет несовместимой сигнатурой» достигается
через `satisfies` и контравариантность пропсов:

```ts
type DefaultWidgets = {
  hello: ComponentType<HelloProps>;
  menu: ComponentType<MenuProps>;
};

type Overrides = Partial<DefaultWidgets>;

// ✔ компилируется: CustomHero принимает всё, что даёт движок
const ok = { hello: CustomHero } satisfies Overrides;

// ✘ ошибка компиляции: { items } не совместим с HelloProps
const bad = { hello: OnlyItemsHero } satisfies Overrides;
```

`Partial<DefaultWidgets>` требует, чтобы компонент был **совместим** с
базовым: принимал те же (или более широкие) пропсы. Это ровно то свойство,
которое нужно при partial override: замена не может сузить вход.

Если проект переедет на TS, файл `src/templates/contract.d.ts` станет
источником истины, а `check:templates` дополнится `tsc --noEmit`
для `src/templates/**`. В JS-режиме те же инварианты держат:
Zod-валидация манифеста, структурная проверка экспортов, изоляционный
скрипт и ревью (чек-лист в `AUTHORING.md`).

### 3.6 Версионирование контракта

`contractVersion` — версия API движка, а не версия дизайна. Движок
поддерживает текущую и предыдущую; шаблон с более новой версией не
загружается (fallback + лог). Политика описана в разделе 14.

---

## 4. Реестр и резолв по домену

### Реестр

`src/lib/templates/registry.js` — единственная точка знания о шаблонах:

```js
export const TEMPLATES = {
  default: { manifest: () => import("@/templates/default/manifest.mjs") },
  itle: { manifest: () => import("@/templates/itle/manifest.mjs") },
  "demo-theme": { manifest: () => import("@/templates/demo-theme/manifest.mjs") },
  "demo-override": { manifest: () => import("@/templates/demo-override/manifest.mjs") },
};
```

Здесь только манифесты (чистые данные). Компоненты подключаются
клиентскими картами, которые генерируются автоматически:

```bash
npm run templates:maps   # src/components/app/template-maps.generated.js
```

Генератор смотрит на реестр и наличие `Layout.jsx`/`Home.jsx`, поэтому
добавление шаблона = папка + строка в реестре (карты обновятся в
`predev`/`prebuild`). Удаление = строка + папка. Больше движок нигде не
перечисляет клиентов — `if (tenant === ...)` физически негде написать.

### Выбор

`src/lib/templates/selection.js` — чистая функция без Next/React:

```js
resolveTemplateSelection({
  backendValue: options.template,  // из бэкенда
  overrideValue: cookie || env,    // превью/аварийный переключатель
  knownIds: TEMPLATE_IDS,
});
// → { id, requestedId, source: "backend"|"override"|"default",
//     fallback, reason, invalidOverride }
```

Приоритет: **override → backend → default**. Override применяется только
к известному id. Неизвестный id из бэкенда **всегда** уходит в default и
пишет `template.fallback` в лог, а не роняет страницу.

### Поведение при неизвестном/пустом `template`

| Ситуация | Результат | Лог |
| --- | --- | --- |
| `options.template` отсутствует | default | нет (штатно) |
| `options.template = ""` | default | нет |
| `options.template = "itlex"` | default | `template.fallback`, reason `unknown-id` |
| `manifest.mjs` упал при импорте | default | `template.load-error` + `template.fallback` |
| манифест не прошёл Zod | default | `template.load-error` (issues) |
| `default` тоже сломан | минимальная оболочка `SiteFrame` | `template.fallback`, reason `default-broken` |
| битый cookie/env override | конфиг бэкенда (не default!) | `template.invalid-override` |

Логи структурированные (JSON в строке), их подхватывает любой коллектор:

```
[template] {"event":"template.fallback","level":"warn","at":"…","requested":"itlex",
"active":"default","reason":"unknown-id","source":"backend","projectName":"client.ru"}
```

Диагностика на лету:

```bash
curl -H "X-Forwarded-Host: itle.ru" https://site/api/template-health
# {"ok":true,"active":"itle","source":"backend","fallback":false, …}
```

В HTML шаблон виден как `<html data-template="itle">` — удобно для
синтетических проверок и RUM-разрезов.

---

## 5. Система виджетов

Порядок блоков задаёт бэкенд (`catalog.widgets[]`). Шаблон не сортирует
их по-своему: он реализует отображение, а не контент-план. Это позволяет
менять порядок через админку без деплоя.

### Рендер

`src/templates/shared/WidgetList.jsx`:

```jsx
data.map((widget) => {
  const Component = widgets?.[widget.value] ?? sharedWidgets[widget.value];
  if (!Component) return null;            // skip
  return (
    <WidgetBoundary name={widget.value} key={…}>
      <Component {...widget} />
    </WidgetBoundary>
  );
});
```

Порядок поиска: **карта шаблона → shared → skip**. В dev печатается
`template.widget-missing`, в prod — тихо: отсутствующий блок не должен
ломать страницу и засорять логи каждого запроса.

`WidgetBoundary` — React error boundary: падение одного виджета (битые
данные, ошибка в кастомном компоненте) скрывает только этот блок.
Остальная страница и SSR-статус остаются валидными.

### Частные случаи

- Неизвестное имя виджета, которого нет ни у кого, — пропуск. Это норма:
  бэкенд может отдать новый тип раньше, чем его реализуют.
- Шаблон может реализовать **новый** виджет, которого нет в default:
  достаточно ключа в его карте и такого же `value` в конфиге.
- `menu` — единственный адаптер с переименованием пропса (`items → data`);
  он инкапсулирован в shared и не протекает в шаблоны.
- Ключи блоков — `value + id/index`; дубликаты `value` не склеиваются.

---

## 6. Стилизация при 50 шаблонах в одном билде

### Почему не «просто импортировать CSS»

Проверено на этом проекте: если шаблон импортирует `./styles.css` в JS,
Next собирает **все** глобальные CSS-импорты в общий `layout.css`. При
четырёх шаблонах в нём оказались стили всех четырёх (≈468 КБ в dev),
то есть каждый посетитель грузил CSS всех клиентов. Скоуп `[data-template]`
спасал от визуальных протечек, но не от веса.

### Варианты

| Вариант | Изоляция | Код-сплиттинг CSS | Сборка при 50 | DX | Вердикт |
| --- | --- | --- | --- | --- | --- |
| Глобальный CSS-импорт в шаблоне | только по селекторам | **нет** (всё в layout.css) | +50 файлов в общий бандл | простой | ❌ |
| Tailwind preset на шаблон | по классам/префиксу | частично (JIT-классы) | +50 конфигов, медленный скан | средний | ❌ для 50 |
| CSS-переменные + scoped root | по `[data-template]` | да, если отдельным файлом | O(N), но лениво | простой | ✅ |
| CSS Modules | по хешу классов | да | O(N), лениво | средний | ✅ для сложных шаблонов |
| Shadow DOM | полная | да | O(N) | сложно с bootstrap/SSR | ⚠️ ниша |

### Рекомендация (она же реализация)

**Один CSS-файл на шаблон + жёсткий скоуп + отдельный URL + CSS-переменные.**

1. Файл лежит в папке шаблона: `src/templates/itle/styles.css`.
2. Подключается не импортом, а `<link>` в `<head>` только активному тенанту:
   `manifest.styles` → `/api/template-style/itle?v=1.0.0`.
   Роут читает файл с диска (в standalone включён
   `outputFileTracingIncludes`), отдаёт `text/css` с `immutable`-кэшем.
   При правке CSS поднимайте `manifest.version` — иначе браузер оставит
   старый файл.
3. Каждый селектор обязан начинаться со скоупа:
   `:root[data-template="itle"] …`. Это проверяется CI.
4. Значения бренда — CSS-переменные в корне скоупа; конфиг-тема
   перекрывает их (`--main-color` и т.д.) без деплоя.
5. Для больших шаблонов допустимы CSS Modules **внутри** шаблона для
   локальных компонентов; глобальным остаётся только токен-файл.

Почему не Tailwind-пресет на клиента: 50 пресетов увеличивают время
сборки и требуют держать общий набор классов, а уникальный дизайн всё
равно упирается в кастомные компоненты. Токены + scoped CSS дают тот же
результат дешевле. Если команда уже на Tailwind — допустим один общий
пресет + per-template CSS для уникального, но не 50 пресетов.

### Как не допустить глобальных селекторов клиента А

- CI-скрипт `tools/check-templates.mjs` парсит CSS и падает, если хотя бы
  один селектор не содержит `[data-template="<id>"]` (включая вложенные
  в `@media`/`@supports`). `@keyframes`/`@font-face` пропускаются.
- Запрещён импорт CSS в JS (иначе снова общий бандл).
- В `AUTHORING.md` — правило «новый селектор = префикс скоупа».
- Ревью: диф CSS без скоупа виден сразу.

### Что осталось глобальным

`bootstrap.min.css`, `style.min.css` (легаси-дизайн), `ui.css` — базовый
слой. Шаблон может переопределять его элементы только под своим скоупом.
Это осознанный компромисс: переписывать 130 КБ легаси-стилей в CSS Modules
дороже, чем держать дисциплину скоупа.

---

## 7. Серверный резолвинг: middleware vs layout vs route handler

| Подход | Плюсы | Минусы | Вердикт |
| --- | --- | --- | --- |
| Middleware | рано, можно переписать URL/заголовок | нет доступа к конфигу без запроса; дублирование запросов; сложно кэшировать | ❌ |
| Route handler-обёртка | можно отдать готовый HTML | второй слой маршрутизации, ломает App Router-навигацию | ❌ |
| **Root layout (RSC)** | один запрос конфига на рендер, доступ к `cookies/headers`, шаблон и тема в первом HTML | layout становится динамическим (уже был) | ✅ |

Реализация:

```jsx
// app/layout.jsx (server)
const context = await getSiteContext();               // cached fetch
const active = await getActiveTemplate();             // cached per request
const href = getTemplateStyleHref(active);            // только активный CSS

<html data-template={active.id} style={style}>
  <head>{href && <link rel="stylesheet" href={href} />}</head>
  <body>
    <Providers>
      <AppBootstrap />
      <GlobalEffects />
      <TemplateShell templateId={active.id}>{children}</TemplateShell>
    </Providers>
  </body>
</html>
```

`TemplateShell`/`TemplatePage` — клиентские lazy-карты. Сервер не импортирует
компоненты шаблонов; он передаёт только id и данные. Поэтому в HTML
попадает только чанк активного шаблона.

Почему нет мерцания и лишних запросов:

- `getSiteConfig()` — `React.cache` + fetch с `revalidate` и тегами
  `options`, `site`, `options:<домен>`; один запрос на рендер, даже если
  layout, page и `generateMetadata` его вызывают.
- Тема (`resolveTheme`) и `data-template` вычисляются на сервере и
  попадают в первый HTML — клиент не перекрашивает страницу.
- Клиентские компоненты получают уже выбранный шаблон; никакого
  «сначала default, потом подгрузим настоящий».
- CSS шаблона — один `<link>` в `<head>`, не запрос из JS.

Кэш и переключение:

- `GET /catalog/options?projectName=<домен>` кэшируется на 300 с
  (`OPTIONS_REVALIDATE_SECONDS`).
- После смены `template` в админке вызвать вебхук:
  `POST /api/revalidate?secret=…&tags=options` — следующий запрос увидит
  новый шаблон. Без вебхука — до 5 минут.
- Город/филиал — cookie, поэтому кэш конфига безопасен per-city.

SSR/ISR: HTML рендерится на сервере по запросу (домен + cookies), данные
кэшируются на уровне `fetch` с тегами. Это даёт SSR-контент и мгновенную
ревалидацию контента без деплоя; полноценный ISR «одна HTML-страница на
домен» здесь не нужен и невозможен без отдельного маршрута на домен.

---

## 8. Код-сплиттинг под 50 шаблонов

Что попадает в бандл клиента А (проверено на production-сборке):

| Часть | default-тенант | тенант itle |
| --- | --- | --- |
| Providers, AppBootstrap, GlobalEffects | + | + |
| default Layout (Header/Footer/MobileDock) | + `tpl-default` (~108 КБ) | — |
| shared widgets (swiper/slick/react-slick) | + внутри `tpl-default` | — |
| itle Layout + sections + DishCard | — | + `tpl-itle` (~43 КБ) |
| CSS шаблона | — | ~41 КБ, отдельный `/api/template-style` |
| demo-theme / demo-override | — | — |

Механика:

- `registry.js` на сервере содержит **только манифесты**; компоненты
  шаблонов сервер не импортирует.
- Клиентские карты (`template-maps.generated.js`) собраны из `lazy()`
  импортов. В HTML попадает только чанк активного шаблона; остальные
  лежат отдельными файлами и не запрашиваются.
- CSS — отдельный URL (см. раздел 6), поэтому стили 49 других клиентов
  не грузятся никогда.

Почему именно `lazy`, а не `next/dynamic`: `next/dynamic` с SSR-режимом
заставляет Next прелоадить чанки **всех** записей карты — проверено:
в HTML оказывался общий чанк со всеми шаблонами. `React.lazy` грузит
только реально отрендеренный компонент; SSR-контент при этом остаётся
в первом HTML (проверено по `view-source` и headless-браузером).

Проверка на конкретной странице:

```bash
# какие чанки реально запрашивает браузер
# (DevTools → Network → фильтр tpl-)
curl -s http://127.0.0.1:3000/api/template-style/itle?v=1.0.0 | head -c 200
```

В production-сборке для `itle.ru` браузер запрашивает только
`/_next/static/chunks/tpl-itle.<hash>.js` и
`/api/template-style/itle?v=1.0.0`; `tpl-default` не запрашивается.
Для тенанта без шаблона — только `tpl-default`.

При 50 шаблонах `next build` компилирует все зарегистрированные модули —
время растёт линейно. Как держать под контролем:

- не тянуть в шаблон тяжёлые библиотеки без нужды; не импортировать
  default-виджеты ради одного блока (берите shared-компонент);
- удалять мёртвые шаблоны (раздел 14), а не хранить «на всякий случай»;
- черновики держать в ветке/PR до активации, а не в `main` месяцами;
- измерять `next build` время и размер `tpl-*` чанков в CI (можно добавить
  порог: предупреждение, если новый шаблон > N КБ initial JS);
- CSS-файл шаблона — один, без импортов чужих CSS.

---

## 9. Раскатка нового шаблона

### Шаг 1. Код в репозитории, не активирован

- папка `src/templates/<id>` + manifest + `status: "draft"`;
- строка в `registry.js`;
- `npm run check:templates` и `npm run build` зелёные;
- шаблон существует в коде, но ни один домен его не получает.

### Шаг 2. Превью до активации

```bash
# локально: свой бэкенд-конфиг + подмена шаблона
PROJECT_NAME=client.ru TEMPLATE_OVERRIDE=client_x npm run dev
```

Или в браузере (dev/localhost):

```
http://localhost:3000/?__template=client_x     # cookie на 7 дней
http://localhost:3000/?__template=reset        # вернуть как в конфиге
```

`__template` работает только в dev, на localhost или при
`ALLOW_TEMPLATE_OVERRIDE=true` — как и `__tenant`. В продакшене домен и
конфиг остаются единственным источником правды.

Ревью: скриншоты desktop/mobile, проверка контента из реального конфига,
404/пустые состояния, товар/корзина.

### Шаг 3. Активация на домене

В бэкенд-конфиге тенанта:

```json
{
  "options": {
    "template": "itle"
  }
}
```

Затем `POST /api/revalidate?secret=…&tags=options`. Деплой кода не нужен:
модуль уже в сборке. Следующий SSR-запрос отдаёт новый дизайн.

Проверка:

```bash
curl -sI https://client.ru | grep -i x-template   # если добавите заголовок
curl -s https://client.ru | grep -o 'data-template="[^"]*"'
curl -s https://client.ru/api/template-health
```

### Откат

1. Вернуть `template: "default"` (или удалить поле) в конфиге домена —
   это основной путь, без деплоя.
2. `revalidate` тега `options`.
3. Аварийно и глобально: `TEMPLATE_OVERRIDE=default` + рестарт процесса
   (медленнее и влияет на всех — только для инцидента).

Если сломан сам default — откат приложения на предыдущий релиз; шаблон
клиента при этом не затрагивается.

### Чек-лист активации

- [ ] `check:templates` и `build` зелёные
- [ ] превью на реальном конфиге (desktop/mobile)
- [ ] SEO: title/description, canonical, JSON-LD, 404
- [ ] корзина/товар/оформление не сломаны
- [ ] `api/template-health` показывает `ok: true`
- [ ] понятен ответственный (`owner`) и план отката

---

## 10. Миграция текущего состояния (что уже сделано)

Цель — ноль изменений для работающих тенантов. Порядок:

1. **Вынесли тему** из `App.jsx`/`AppBootstrap` в `src/lib/theme.js`
   (серверный расчёт + `data-theme` на `<html>`). Уже было при переходе
   на Next — сохранили.
2. **Ввели контракт и реестр**, ничего не подключая: `src/lib/templates/*`.
3. **Сделали default-шаблон**: `Layout` = существующий `SiteFrame`,
   `Home` = существующий экран, но с картой виджетов вместо `switch`
   в `components/Widgets.jsx`. DOM и поведение — 1:1.
4. **Переключили точки входа**: `app/layout.jsx` рендерит `TemplateShell`,
   `app/page.jsx` и `app/product/[productId]/page.jsx` — `TemplatePage`.
   Остальные страницы не тронуты: они рендерятся внутри выбранного каркаса.
5. **Добавили fallback**: нет `options.template` → default, как раньше.
6. **Удалили дубль** `components/Widgets.jsx`; `screens/Home.jsx` оставлен
   тонким ре-экспортом для совместимости.
7. **Развели сервер и клиент по компонентам**: сервер читает только
   `manifest.mjs`, компоненты грузятся lazy-картами (иначе Next складывал
   все шаблоны в один клиентский чанк — это проверено и исправлено).
   Карты генерируются `tools/generate-template-maps.mjs`.
8. **Добавили `check:templates` и `prebuild`** — регрессии изоляции,
   стилей и контракта ловятся до сборки.

Как проверить, что default не изменился:

```bash
# до/после релиза, один и тот же тенант
curl -s https://client.ru/ > before.html
curl -s https://client.ru/ > after.html
# сравнить нормализованный HTML (без хэшей чанков)
```

Практика: сравнение ключевых селекторов (`site-header`, `hello`,
`product-card-mini`, `site-footer`), скриншот-регрессия, проверка
корзины и карточки товара. В этом репозитории default-путь оставлен
единственным источником старой разметки — шаблонные обёртки не добавляют
DOM-узлов.

---

## 11. Минимальный рабочий скелет: три варианта рядом

В репозитории лежат все три уровня. Локальный запуск:

```powershell
# терминал 1
node tools/mock-server.mjs

# терминал 2 (PowerShell)
$env:API_BASE_URL="http://127.0.0.1:4010"
$env:FILE_BASE_URL="http://127.0.0.1:4010/file"
$env:PROJECT_NAME="itle.ru"
$env:NEXT_PUBLIC_PROJECT_NAME="itle.ru"
node node_modules/next/dist/bin/next dev
```

| Вариант | Как посмотреть | Файлы |
| --- | --- | --- |
| только тема | `?__tenant=dreamsushi.ru&__template=demo-theme` (cookie) | `templates/demo-theme/{manifest.mjs,styles.css}` |
| partial override | `?__template=demo-override` | `templates/demo-override/{Home.jsx,Hero.jsx,styles.css}` |
| полностью свой | `PROJECT_NAME=itle.ru` (в конфиге `template: "itle"`) | `templates/itle/**` |
| default | `?__template=reset` | `templates/default/**` |

`demo-theme` — 2 файла, ноль React-компонентов. `demo-override` — один
компонент поверх shared. `itle` — свой каркас, 10+ секций, собственный CSS.
Все три используют один `TemplateModule` и один механизм выбора.

### Itle: что реализовано

Шаблон собран по экспорту Figma (`Главная.png`, `Меню.png`,
`Шапка - Меню*.png`, `Мобильные*`), а не по приблизительному
арт-направлению:

- собственные `Layout`, `Header` (лого-диамонд, halal-бейдж, адрес доставки,
  телефон, «Забронировать», корзина, профиль, полноэкранное меню),
  `Footer` (два адреса, телефон/часы, колонки, соцсети, три бренда)
  и мобильный док на 5 иконок;
- секции: hero с фото и CTA, `HALAL 360°` + цифры + 6 преимуществ,
  атмосфера (мозаика + красные карточки), меню с чипсами категорий и
  карточками блюд, промо-баннеры, `HALAL ЕДА`, события, рейтинги,
  блок «Приходите в наши стейк-кафе»;
- данные синхронизированы с действующим `itle.pro`: реальное меню
  (Гриль, Бургеры, Салаты, Супы, Гарниры, Десерты) с названиями, ценами,
  весом и прозрачными фото блюд, реальные события, два адреса и часы
  `11:00–23:00`, 20 000 гостей и 5 000 стейков в месяц;
- все секции — настоящая DOM-вёрстка: фото — чистые исходники, бейджи,
  карточки, CTA и стрелки hero собраны элементами, а не вставлены
  скриншотом макета;
- ассеты: `public/itle/photos` (чистые фото и прозрачные PNG),
  `public/itle/icons` (SVG из Figma); карточки блюд используют прозрачные
  фото из меню `itle.pro`;
- CSS полностью под `[data-template="itle"]`; шрифты Oswald/Inter;
- тема по умолчанию — тёмная с красным `#e21a00`, но `colorMain`/`colorBtn`
  из конфига перекрываются без деплоя.

Скриншоты локального мока (реальные фото и данные `itle.pro`):

![ИТЛЕ — первый экран](./screens/itle-hero.png)

![ИТЛЕ — главная, desktop](./screens/itle-desktop.png)

![ИТЛЕ — главная, mobile](./screens/itle-mobile.png)

![default-шаблон — текущий дизайн](./screens/default-desktop.png)

> Правки дизайна локальны: `itle/styles.css`, `manifest.theme` и секции;
> движок и реестр трогать не нужно.

---

## 12. Антипаттерны этой модели

| Антипаттерн | Почему плохо | Чем предотвращено |
| --- | --- | --- |
| Форк всего шаблона ради одного виджета | 50 копий кода, баг чинится 50 раз | `extends: "default"` + `HomeScreen`/`shared`; чек-лист ревью |
| `if (tenant === "x")` внутри движка | движок начинает знать клиентов, каждое изменение — риск для всех | реестр + выбор по id; CI запрещает импорт шаблонов вне реестра |
| Глобальный CSS клиента | стили клиента А ломают Б и default | скоуп `[data-template]`, CI-проверка селекторов, отдельный CSS URL |
| Шаблон как отдельный репозиторий/деплой | 50 деплоев, рассинхрон контракта, дорогая эксплуатация | шаблон = папка в общем репо и общем билде |
| Дублирование shared-виджетов по клиентам | одинаковые баги и разный UX | shared-слой; промоушен после второго клиента |
| CSS-импорт в JS шаблона | все стили в общем `layout.css` | запрещено проверкой; `manifest.styles` + `/api/template-style` |
| Шаблон ходит в API за своими данными | два контракта данных, рассинхрон | данные приходят в `initial`, шаблон только отображает |
| Шаблон сортирует виджеты по-своему | контент-план перестаёт работать из админки | порядок задаёт `widgets[]`, шаблон реализует блоки |
| `default`-импорт без `extends` | скрытая связь, ломает изоляцию | CI разрешает `default` только при `extends: "default"` |
| Удаление шаблона без чистки реестра | мёртвый код и падение импорта | CI: папка без регистрации = ошибка; реестр без папки = ошибка |

---

## 13. DX и тестирование

### 13.1 Изоляция и контракт: `npm run check:templates`

`tools/check-templates.mjs` (запускается в `prebuild`):

- импортирует реестр и сверяет `id ↔ папка ↔ manifest-loader`;
- проверяет наличие `manifest.mjs`/`index.js`;
- валидирует manifest Zod-схемой (та же, что в рантайме);
- падает на кросс-шаблонных импортах (разрешены только свой, `shared`,
  `default` при `extends`);
- падает на CSS-селекторе без `[data-template="<id>"]`;
- падает на импорте CSS в JS;
- проверяет `manifest.styles` и наличие файла;
- сверяет `template-maps.generated.js` с реестром и файлами Layout/Home;
- падает на папке без регистрации в реестре;
- прогоняет юнит-кейсы `selection.js` (backend/override/unknown/empty).

Перед проверкой `npm run check:templates` прогоняет
`generate-template-maps --check`: если карты устарели, CI падает с
подсказкой запустить `npm run templates:maps`.

Пример вывода:

```
✔ шаблоны в порядке: 4 зарегистрировано, 4 папок, изоляция и CSS-скоуп соблюдены
```

### 13.2 Runtime-валидация манифеста

`validateManifest` вызывается в `loadTemplateManifest` при каждом холодном
резолве. Битый манифест не роняет сайт: fallback + `template.load-error`
с issues. В dev — подробно, в prod — в лог.

### 13.3 Локальное переключение

- `TEMPLATE_OVERRIDE=<id>` (server env) — глобально для процесса;
- `?__template=<id>` → cookie на 7 дней (dev/localhost/ALLOW);
- `?__template=reset` — сброс;
- `?__tenant=<домен>` — подмена тенанта (как раньше).

### 13.4 Visual regression по шаблону

Рекомендуемая схема (Playwright + mock/seed-тенант):

```ts
// tests/visual.spec.ts
const templates = ["default", "itle", "demo-theme", "demo-override"];
for (const template of templates) {
  test(`home: ${template}`, async ({ page }) => {
    await page.context().addCookies([
      { name: "__tenant", value: "dreamsushi.ru", url: baseURL },
      { name: "__template", value: template, url: baseURL },
    ]);
    await page.goto("/");
    await expect(page).toHaveScreenshot(`home-${template}.png`, {
      fullPage: true,
      maxDiffPixelRatio: 0.01,
    });
  });
}
```

Плюс прогон `/product/1101`, `/category/102`, `/cart`, `/promo` для
шаблонов с кастомным каркасом. Базлайны складывать по
`<template>/<route>/<viewport>.png`.

### 13.5 Проверка, что шаблон реализует контракт

- Zod-схема манифеста + структурная проверка `pages`/`Layout`;
- CI `check:templates`;
- при переезде на TS — `tsc --noEmit` + `satisfies TemplateModule`
  (см. 3.5);
- контрактные тесты: рендер с пустым `widgets`, с неизвестным виджетом,
  с битым `media` — не должно быть исключений (проверяется smoke-тестами
  или error boundary).

### 13.6 CI

```yaml
- run: npm ci
- run: npm run check:templates
- run: npm run build
```

`build` уже включает `prebuild`-проверку, но отдельный шаг даёт быстрый
фидбэк без полной сборки.

---

## 14. Эксплуатация при росте до 50+

### Мониторинг перформанса per-template

`<html data-template="…">` — готовый разрез. Рекомендуется:

1. RUM (Web Vitals) с атрибутом `template`: LCP/INP/CLS по шаблону и домену.
2. Lighthouse/синтетика по репрезентативному домену каждого шаблона
   (не по всем 50 — по одному на шаблон + топ-домены).
3. Алерты: p75 LCP вырос/shifted относительно предыдущей недели;
   `template-health.fallback = true`; доля 5xx на домене.
4. Бандл-бюджет: initial JS активного шаблона; предупреждение при
   превышении, сравнение с default.

### Мёртвые шаблоны

1. Перевод в `status: "deprecated"` (CI предупреждает, но не блокирует).
2. Сбор статистики `template` из логов/RUM за 30–90 дней.
3. Если трафика нет — удалить строку из `registry.js` в одном PR,
   папку — следующим (CI требует чистоты).
4. Если домен ещё ссылается на удалённый id — он безопасно уедет в
   default с логом `unknown-id`; после этого почистить конфиг.

### Версионирование контракта

- `contractVersion` в манифесте; движок поддерживает N и N-1.
- Новый контракт: bump `CONTRACT_VERSION`, адаптер для старых
  (`src/lib/templates/compat/v1.js`), окно миграции 1–2 месяца.
- Шаблон с версией выше поддерживаемой не грузится (fallback + лог) —
  лучше, чем непредсказуемый рендер.
- Ломающие изменения API движка — только мажорной версией контракта,
  с чек-листом миграции и списком затронутых шаблонов (реестр даёт точный
  список).
- Не удалять старый контракт, пока в проде есть шаблоны на нём.

### Владение

- `owner` в манифесте + CODEOWNERS на `src/templates/<id>/`.
- Новый шаблон без owner не проходит ревью.
- Дизайн-ревью — по `previewHosts` и скриншотам, не по коду CSS.

### Runbook инцидента «у клиента не тот дизайн»

1. `GET /api/template-health` на домене → `active`, `requested`, `source`,
   `fallback`, `reason`.
2. Если `unknown-id` — проверить `options.template` в конфиге; исправить
   или вернуть default.
3. Если `fallback: false`, но дизайн старый — проверить кэш: вызвать
   `POST /api/revalidate?tags=options`, повторить.
4. Если шаблон упал — в логах `template.load-error`; откатить на default
   в конфиге (без деплоя) и разбирать в обычном порядке.
5. Если default сломан — откат релиза.

---

## Приложение: карта файлов

| Файл | Роль |
| --- | --- |
| `src/lib/templates/contract.js` | константы, JSDoc-типы, нормализация id |
| `src/lib/templates/selection.js` | чистая логика выбора и fallback |
| `src/lib/templates/schema.js` | Zod-схемы манифеста/темы + структурная проверка |
| `src/lib/templates/registry.js` | реестр манифестов (только данные) |
| `src/lib/templates/load.js` | чтение манифеста + валидация + мемоизация |
| `src/lib/templates/telemetry.js` | структурированные события |
| `src/lib/server/template.js` | серверный резолв, CSS URL, health |
| `src/lib/theme.js` | тема: конфиг + дефолты шаблона + токены |
| `src/components/app/TemplateShell.jsx` | клиентская lazy-карта Layout |
| `src/components/app/TemplatePage.jsx` | клиентская lazy-карта Home |
| `src/components/app/template-maps.generated.js` | сгенерированные карты |
| `app/layout.jsx` | `data-template`, тема, CSS, каркас |
| `app/page.jsx` | `<TemplatePage templateId>` |
| `app/api/template-style/[templateId]/route.js` | отдача CSS шаблона |
| `app/api/template-health/route.js` | диагностика |
| `middleware.js` | `?__tenant`, `?__template` для превью |
| `src/templates/shared/*` | общий HomeScreen, WidgetList, boundary, карта виджетов |
| `src/templates/default/*` | текущий дизайн (fallback) |
| `src/templates/itle/*` | первый полностью кастомный клиент |
| `src/templates/demo-theme/*` | пример «только тема» |
| `src/templates/demo-override/*` | пример partial override |
| `tools/generate-template-maps.mjs` | генератор клиентских lazy-карт |
| `tools/check-templates.mjs` | CI-изоляция |
| `tools/mock-server.mjs` | локальные тенанты + картинки |

---

## Приложение: команды

```bash
npm run dev
npm run templates:maps    # пересобрать клиентские карты (обычно автоматом)
npm run check:templates
npm run build
node tools/mock-server.mjs
TEMPLATE_OVERRIDE=itle npm run dev
```

PowerShell:

```powershell
$env:TEMPLATE_OVERRIDE="itle"; npm run dev
$env:PROJECT_NAME="itle.ru"; $env:NEXT_PUBLIC_PROJECT_NAME="itle.ru"; npm run dev
```
