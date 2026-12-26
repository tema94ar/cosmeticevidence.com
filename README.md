# Cosmetic Evidence — сайт (Next.js) + админка (WordPress)

Next.js (App Router) + TypeScript, SSG + ISR. Контент — headless WordPress (REST API плагина `ce-headless`).

```bash
npm install
cp .env.example .env.local   # WP_API_URL, WP_SHARED_SECRET, …
npm run dev                  # http://localhost:3000
npm run build                # production build
```

Без `WP_API_URL` сайт работает на статичном контенте из `lib/content` (утверждённая вёрстка).

Два режима выкладки:
- **Статика на dhosting (основной):** `npm run build:static` → папка `out/` (HTML), её заливает GitHub Actions (`.github/workflows/deploy.yml`) по FTPS в `public_html`. WordPress запускает сборку при каждом сохранении (≈2–3 мин). Формы идут напрямую в WP (`NEXT_PUBLIC_FORMS_URL`).
- **Node.js / Vercel (на будущее):** `npm run build` — ISR, `/api/revalidate`, `/api/forms` (файлы `route.dynamic.ts`); для новых страниц без пересборки поставить `dynamicParams = true` в динамических маршрутах.

## Страницы
- `/` — главная
- `/issues`, `/issues/[id]` — архив и страница выпуска (01–03)
- `/articles`, `/articles/[slug]` — библиотека (поиск + фильтры: тема / формат / выпуск) и статья
- `/topics`, `/topics/[slug]` — 8 дисциплин и страница дисциплины

Таксономия: 8 дисциплин + 4 формата (`lib/content/taxonomy.ts`).
Рекламные места: `lib/content/ads.ts` (HP-01…03, IS-01, AR-01/03, TP-01/02), компонент `AdSlot`.
Фильтр статей можно открыть ссылкой: `/articles#format-case-studies`, `/articles#topic-methods-validation`.
- `/about`, `/partners` (форма заявки)

Все динамические маршруты — SSG через `generateStaticParams` + ISR: новые статьи/выпуски/страницы из WP рендерятся при первом заходе (`dynamicParams = true`).

## Иконки
Библиотека клиента «COSMETIC EVIDENCE Icon Library Final v2.1» (50 иконок, сетка 24, stroke 1.25).
`lib/icons.ts` сгенерирован из `svg/currentColor/*.svg`, компонент `components/ui/Icon.tsx` (`<Icon name="search" />`), цвет через CSS `color`.
Раскладка по страницам — по `pages.json` из архива библиотеки.

## Кнопки и карточки
По «Button & Interaction System 1.0» и «CE Card Design System 1.0» клиента:
`btn--primary` (главное действие), `btn--secondary` (альтернатива), `btn--commercial` (только For partners),
`text-link`, `ExternalLink` (↗). Стрелки: → внутренний переход, ↓ скролл на странице, ← возврат, ↗ внешний сайт, ⌄ раскрытие.
Карточки: `ce-card--editorial` (дисциплина), `--format`, `--reader` (инфо), `--commercial` / `--featured` (кнопки на For partners), выбор дисциплины — radio.
Рекламные места — некликабельные заглушки.

## Типографика секций
По «Typography & Editorial Text System 1.0»: единый компонент `components/ui/Heading.tsx`
(метка → заголовок → вступление), раскладки `stack`, `split` (60/40), `hero`, `issue`, `article`, `newsletter`, `compact`.
Шрифты: Lato (sans) + Instrument Serif (курсивные акценты и заголовки статей). Токены — в конце `app/globals.css`.

## Структура
- `app/` — layout (шрифты Lato + Instrument Serif через next/font), страницы, globals.css
- `app/api/revalidate` — сброс кэша по вебхуку из WP; `app/api/forms/[form]` — прокси форм в WP; `app/[...path]` — страницы-конструктор из WP
- `components/layout` — шапка (бургер на мобиле), футер
- `components/sections` — секции главной
- `components/art` — SVG-заглушки обложек и иллюстраций (на этапе 2 → картинки из CMS)
- `lib/types.ts` — типы контента = группы полей в WP (ответы REST API в тех же формах)
- `lib/content/*` — статичный контент (fallback и источник стартового импорта в WP)
- `lib/api.ts` — единственная точка получения данных (WP или статика), `lib/wp.ts` — fetch-клиент WP, `lib/seo.ts` — метаданные из SEO-полей
- `lib/loaders.ts` — сборка пропсов для страниц
- `components/views` — шаблоны страниц, `components/cards` — карточки, `components/forms` — фильтр и форма заявки

Заголовки с курсивным акцентом: `*текст*` → `<em class="accent">`.

`scripts/preview.tsx` + `preview-client.js` — служебный рендер статичного превью, в сборку не входят.

---

# Этап 2: WordPress

Папка `wordpress/`:
- `plugins/ce-headless/` — плагин: типы записей, таксономии, поля, страницы настроек, REST API, формы, сброс кэша, импорт контента.
- `docker-compose.yml` + `setup.sh` — локальный WordPress за 2 команды.
- `tests/` — офлайн-тесты плагина (`npm run test:wp`).

## Что нужно на сервере WP
1. WordPress 6.4+, PHP 7.4+ (рекомендуется 8.2+).
2. Плагин **Secure Custom Fields** (бесплатный, wordpress.org) **или ACF PRO** — повторители, гибкий контент и страницы настроек.
3. Загрузить `wordpress/plugins/ce-headless` в `wp-content/plugins/` и активировать.
4. В `wp-config.php`:
   ```php
   define( 'CE_FRONTEND_URL', 'https://cosmeticevidence.com' ); // адрес сайта
   // статика (dhosting): пересборка через GitHub Actions
   define( 'CE_GITHUB_REPO', 'owner/repo' );
   define( 'CE_GITHUB_TOKEN', 'github_pat_…' );  // fine-grained, только этот репозиторий, Contents: read & write
   // или Node/Vercel: define( 'CE_SECRET', '…' ); // = WP_SHARED_SECRET в Next
   define( 'CE_TURNSTILE_SECRET', '…' );                         // необязательно, Cloudflare Turnstile
   ```
5. Настройки → Постоянные ссылки → «Название записи».
6. Инструменты → Cosmetic Evidence → **Import starter content** (или `wp ce seed`) — заливает весь утверждённый контент.
7. SMTP-плагин (например WP Mail SMTP) для надёжной доставки писем с форм.

## Где клиент что редактирует
| Меню WP | Что |
|---|---|
| Site content → Header & footer | меню, кнопка в шапке, колонки футера |
| Site content → Homepage | все блоки главной, избранные статьи, события, SEO |
| Site content → Inner page texts | тексты Issues / Articles / Topics / About / Partners + SEO каждой |
| Site content → Advertising spaces | рекламные места HP-01…TP-02; загрузка баннера, когда место продано |
| Site content → Forms | кому приходят заявки, автоответ (только админ) |
| Articles | статьи в блочном редакторе (H2 → «In this article»), отрывок = текст карточки, изображение записи, дисциплина, формат, выпуск, источники, SEO |
| Issues | номер (= URL), статус, обложка, состав выпуска, SEO |
| Articles → Disciplines / Formats | названия, иконки, подзаголовки, описание |
| Pages | **новые стандартные страницы без разработчика** — собираются из секций: hero, текст, rich text, карточки, принципы, цифры, CTA, дисциплины, статьи, реклама, рассылка |
| Submissions | копии всех заявок с форм |

## Как это работает
- Next берёт данные из `WP_API_URL` (`/wp-json/ce/v1/...`), кэширует (ISR).
- При сохранении в WP плагин запускает сборку на GitHub Actions (статика) или шлёт `POST /api/revalidate` (Node). Кнопка «Publish website now» в Tools → Cosmetic Evidence — на случай сбоя.
- Формы: браузер → WP `/wp-json/ce/v1/forms/{form}` (статика) или через прокси `/api/forms/{form}` (Node): серверная валидация, honeypot, лимит 5 отправок / 10 мин / IP, Turnstile (если задан ключ), запись в Submissions, письмо. CRM — через хук `ce_form_submitted`.
- Формы из ТЗ «Bid request», «Book 15 minutes», «Become a client» — эндпоинты готовы (`bid`, `book-call`, `become-client`), вёрстку добавим после макета.
- Картинки из медиатеки WP идут через `next/image` (AVIF/WebP, lazy); хост берётся из `WP_API_URL` / `WP_MEDIA_URL`.
- Фронт WP закрыт: любые публичные URL WordPress редиректят на сайт.

## Локально
```bash
cd wordpress && docker compose up -d && ./setup.sh   # http://localhost:8080/wp-admin  admin/admin
cd .. && WP_API_URL=http://localhost:8080/wp-json/ce/v1 WP_SHARED_SECRET=local-dev-secret npm run dev
```

## Обновить стартовый контент
`npm run export:wp` — пересобирает `wordpress/plugins/ce-headless/data/seed.json` из `lib/content`.
