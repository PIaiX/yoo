# yooapp-web — Next.js (App Router)

Проект перенесён с Create React App (SPA) на Next.js 14 App Router без изменения
дизайна и бизнес-логики. Сайт остаётся конструктором: структура главной страницы,
навигация, тема и SEO-поля приходят с бэкенда в виде JSON-конфига, но теперь
конфиг загружается **на сервере** и попадает в первый HTML-ответ.

## Команды

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
npm start
```

## Переменные окружения

Скопируйте `.env.example` в `.env.local`. Публичные переменные (`NEXT_PUBLIC_*`)
доступны в браузере, серверные (`API_BASE_URL`, `FILE_BASE_URL`,
`REVALIDATE_SECRET`, `*_REVALIDATE_SECONDS`) — только в серверном рантайме.

`NEXT_PUBLIC_SITE_URL` используется для canonical/OG/sitemap; если не задан,
адрес берётся из заголовков запроса.

### Определение проекта (тенанта)

Бэкенд отдаёт конфиг только при `?projectName=<домен>`:

```
GET /catalog/options?projectName=dreamsushi.ru
```

- **production**: `projectName` = домен, на котором открыт сайт
  (`x-forwarded-host`/`host`, без порта; для `www.example.ru` пробуются оба
  написания). Неизвестный домен НЕ подменяется чужим конфигом — показывается
  экран загрузки и пишется предупреждение в лог.
- **локальная разработка** (`localhost`, `127.0.0.1`, приватные IP):
  `projectName` = `PROJECT_NAME` / `NEXT_PUBLIC_PROJECT_NAME` из env.
- `projectName` подставляется во все запросы конфига и контента, входит в теги
  кэша (`options:<домен>`, `project:<домен>`) и в sitemap.

```bash
# локально: смотрим сайт конкретного клиента
PROJECT_NAME=dreamsushi.ru NEXT_PUBLIC_PROJECT_NAME=dreamsushi.ru npm run dev
```

### Как посмотреть конкретный сайт на localhost

Приоритет источников `projectName`: cookie `__tenant` (только dev) → домен запроса
→ `PROJECT_NAME` из env.

1. **Переключатель в браузере (быстрее всего)**

   ```
   http://localhost:3000/?__tenant=dreamsushi.ru
   ```

   middleware ставит cookie `__tenant` и редиректит на `/`; дальше весь сайт
   (все страницы, SSR, метаданные, тема, sitemap) рендерится как этот тенант.

   Вернуться к значению из env / к обычному поведению:

   ```
   http://localhost:3000/?__tenant=reset
   ```

2. **Через env** — `.env.local`:

   ```
   PROJECT_NAME=dreamsushi.ru
   NEXT_PUBLIC_PROJECT_NAME=dreamsushi.ru
   ```

   Нужен перезапуск `npm run dev`.

3. **Как в проде — по реальному домену** (без правки кода): добавьте в
   `C:\Windows\System32\drivers\etc\hosts` (от администратора)

   ```
   127.0.0.1 dreamsushi.ru
   ```

   и откройте `http://dreamsushi.ru:3000` — порт отбрасывается, тенант
   определяется по домену. Удобно проверять сразу несколько сайтов:
   `site-a.ru:3000`, `site-b.ru:3000`.

4. **Проверка SSR без браузера**:

   ```bash
   curl -H "X-Forwarded-Host: dreamsushi.ru" http://127.0.0.1:3000/ | head -c 800
   curl -H "Host: dreamsushi.ru" http://127.0.0.1:3000/robots.txt
   ```

В production `?__tenant` игнорируется (домен — единственный источник правды);
включается только явно: `ALLOW_TENANT_OVERRIDE=true`.

## Два слоя бэкенд-конфига

| Слой | Эндпоинт | Что содержит | Где используется |
| --- | --- | --- | --- |
| Конфиг тенанта | `GET /catalog/options` | `options` (тема, лого, меню, `seo.*`, `info`, `app`, флаги доставки), `token`, `cities`, `zones`, `statuses` | `src/lib/server/site.js` → layout, шапка, подвал, метаданные |
| Конфиг страницы | `GET /catalog/home?affiliateId&multiBrand&type=site` | `widgets[]` (блоки главной: `hello`, `banners`, `menu`, `popular`, `sales`, `blogs`, `text`, `stories`, `about`, `services`, `projects`, `categories`) и `categories[]` | `app/page.jsx` → `src/components/Widgets.jsx` |

Реестр блоков сохранён 1:1: switch по `value` в
`src/components/Widgets.jsx` (для главной) и компоненты предметных страниц.

## Структура

```
app/                            # маршруты App Router (Server Components)
  layout.jsx                    # <html>, шрифты, стили, Providers, SiteFrame, JSON-LD
  providers.jsx                 # Redux Provider + persistor + i18n ('use client')
  page.jsx                      # главная: конфиг блоков с сервера
  category/[categoryId]/…       # и остальные публичные страницы
  account/(shell|plain)/…       # личный кабинет (route groups)
  sitemap.js, robots.js, manifest.js
  api/revalidate/route.js       # вебхук ревалидации по тегам
src/
  lib/server/{api,site,content,page-meta}.js   # серверная загрузка конфига + Zod
  lib/{seo,jsonld,schemas}.js                  # метаданные, schema.org, схемы
  components/app/                              # SiteFrame, AppBootstrap, AccountShell, AuthGuard
  components/seo/JsonLd.jsx
  screens/                                     # экраны, перенесённые из src/pages (иначе Next
                                               # принял бы каталог за Pages Router)
  components/, helpers/, hooks/, services/, store/, config/, assets/
  compat/react-router-dom.jsx                  # адаптер Link/useParams поверх next/*
```

`next.config.mjs` подменяет пакет `react-router-dom` на адаптер, поэтому
компоненты не переписывались: `Link`, `NavLink`, `useParams`, `useSearchParams`,
`useLocation`, `useNavigate`, `Navigate` работают поверх App Router.
`react-helmet` заменён заглушкой — метаданные формирует `generateMetadata`.

## Рендеринг и кэш

- Все публичные страницы рендерятся на сервере: в `view-source` есть `<h1>`,
  карточки товаров, блоки, меню и подвал; `<div id="root">` отсутствует.
- `loading.jsx` добавлен только в клиентские разделы (`/cart`, `/checkout`,
  `/search`, `/account`). На публичных CMS-страницах он отключён намеренно:
  стриминг фиксирует статус 200 до того, как страница вызовет `notFound()`,
  и отсутствующая категория/акция/новость вернула бы 200 вместо 404.
- Кэш конфигов (`src/lib/server/api.js`):
  - `options` — 300 c, теги `options`, `site`;
  - каталог/категории/товары/акции — 180 c, теги `catalog`, `category:<id>`,
    `product:<id>`, `sales`, `blogs`, `documents`;
  - документы — 600 c;
  - персональные данные (корзина, заказы, адреса) — только с клиента, `no-store`.
- Мгновенный сброс: `POST /api/revalidate?secret=<REVALIDATE_SECRET>&tags=options,catalog`.
- Город/филиал берётся из cookie `city`/`affiliate` (их выставляет выбор города),
  поэтому кэш безопасен per-city и цены не «смешиваются» между городами.

## SEO

- `generateMetadata` на каждой странице: заголовки и описания собираются из
  `options.seo.*` (шаблоны `{{name}}`, `{{site}}`) с теми же fallback-цепочками,
  что были в SPA (`src/lib/seo.js`).
- canonical, Open Graph, Twitter Cards, hreflang (ru/x-default — URL-локалей
  в проекте нет), `yandex-verification` из конфига.
- JSON-LD: Organization, WebSite+SearchAction, BreadcrumbList, Product, Offer,
  Article (`src/lib/jsonld.js`).
- `sitemap.xml` строится из реальных источников: `catalog/categoryList`,
  `catalog/products`, `sale`, `blog`, `document` + статические разделы.
- `robots.txt` закрывает кабинет, корзину, оформление, поиск, авторизацию, API.
- Отсутствующая сущность → `notFound()` → HTTP 404 + `robots: noindex`.
- Ошибка бэкенда/сети → мягкое пустое состояние с HTTP 200 (как в SPA).

## Отдельные решения

- **Оболочка сайта** (`src/assets/ui.css`): стеклянная шапка (`backdrop-filter`),
  современный подвал с блоками «бренд / навигация / информация / приложение»
  и мобильный нижний док на 5 разделов. Док рендерится на верхнем уровне
  оболочки (`SiteFrame`) — внутри подвала его перекрывал stacking context.
- **Первая загрузка без «двойного рендера»**: `persist/REHYDRATE` не перетирает
  серверный конфиг (`options`, `token` в `settingsSlice`; города/филиалы/зоны
  в `affiliateSlice`), на монтировании нет лишнего `dispatch(updateOptions)`,
  а браузерные блоки (QR, часы работы) вынесены в локальную границу
  `ClientOnly`, чтобы не перерисовывать всю страницу со слайдерами.

- **TypeScript не добавлялся**: проект на JSX, «сохранить текущий подход».
  Валидация ответов бэкенда — Zod-схемы в `src/lib/schemas.js` (`passthrough`,
  при несовпадении данные не теряются).
- **`<img>` оставлен как есть.** Массовый перевод на `next/image` требует
  переверстки контейнеров (у части изображений нет размеров и `position:
  relative`), это риск для дизайна 1:1. `next.config.mjs` уже содержит
  `images.remotePatterns` для файлов бэкенда — миграция может быть выполнена
  точечно.
- **Шрифты** остаются подключёнными через CSS (`@import` в скомпилированном
  `style.min.css`): `next/font` генерирует другие имена семейств и сломал бы
  типографику. Добавлены `preconnect`/`dns-prefetch`.
- **Город** синхронизируется в cookie клиентом (`AppBootstrap`), сервер читает
  его при каждом запросе.

## Совместимость и служебные шимы

- **Next.js 15**: `cookies()`, `headers()`, `params` асинхронные — весь серверный
  слой (`src/lib/server/*`, `app/**`) это учитывает.
- **`output: "standalone"`** + `npm run postbuild` (`tools/postbuild.mjs`)
  копирует `public` и `.next/static` в standalone-сборку. Скрипт кроссплатформенный
  (на Windows нет `cp`), поэтому `npm run build` проходит и на Windows, и на Linux.
- **`react-dom` shim** (`src/compat/react-dom.js`): Next 15 подставляет сборку
  React 19 без `findDOMNode`, из-за чего падали `react-input-mask` и
  `react-bootstrap`. Шим возвращает безопасный `findDOMNode`.
- **Маска телефона** — собственный компонент `src/components/utils/MaskedInput.jsx`
  (замена `react-input-mask`), форматирует значение в capture-фазе `input`,
  поэтому react-hook-form получает уже нормализованное значение.
- **Битые изображения**: глобальный capture-обработчик в `AppBootstrap` подменяет
  недоступную картинку на `/imgs/empty-product-image.png` (без ре-рендеров).

## Хедер и подвал

- Слева бургер-меню (`components/header/MenuDrawer.jsx`): ссылки из конфига,
  телефон, режим работы, блок приложения.
- Справа от логотипа — табы «Доставка/Самовывоз» и адрес с временем ожидания;
  окно `DeliveryModal` показывает филиалы (самовывоз) или адреса (доставка)
  и время. Кнопка «Скачай приложение» открывает `AppModal` с QR и маркетами.
- Подвал (`Footer.jsx`): стеклянная панель, ссылки только из конфига и рабочих
  разделов (без дублей), бейджи маркетов — просто изображения, соцсети — только
  если пришли в `options.info.*` с `status: true`.
- Мобильный док (`MobileDock.jsx`): Главная · Поиск · Корзина · Профиль.

## Проверка

```bash
npm run build     # сборка и проверка типов
npm start
curl -s localhost:3000/ | grep -o '<h1[^>]*>[^<]*'   # контент в SSR
curl -sI localhost:3000/category/999                 # 404
curl -s localhost:3000/sitemap.xml
curl -s localhost:3000/robots.txt
```

Локальный мок бэкенда для сквозной проверки: `node tools/mock-server.mjs`
(порт 4010), затем `API_BASE_URL=http://127.0.0.1:4010 npm run dev`.
