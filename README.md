# Homework Tracker

Минималистичный сайт для управления домашними заданиями: предметы, сроки, календарь и статистика.
React + TypeScript + Vite на фронтенде, локальный backend на localStorage,
публикация через Cloudflare Workers.

## Возможности

- **Регистрация и вход**: локальные аккаунты, сессия сохраняется после перезагрузки
- **Задания**: создание, редактирование, удаление, статусы, приоритеты, поиск и фильтры
- **Предметы**: CRUD, цвет и иконка, счётчики заданий
- **Календарь**: месячная сетка, цветные индикаторы предметов, добавление на дату
- **Статистика**: считается из реальных данных, не из фиктивных чисел
- **Настройки**: тема (светлая/тёмная), язык (ru/en), формат даты, пароль, удаление аккаунта
- **Адаптивность**: Desktop / Laptop / Tablet / Smartphone, боковое меню на мобильных

## Стек

| Слой | Технологии |
|---|---|
| Frontend | React 19, TypeScript, Vite, React Router, Lucide Icons, обычный CSS |
| Backend | localStorage: аккаунты, профиль, предметы и задания — без сетевых запросов |
| Hosting | Cloudflare Workers (статические ассеты) |

## Структура проекта

```
homework-tracker/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/         # Sidebar, Header, HomeworkCard, HomeworkModal,
│   │                       # SubjectCard, SubjectModal, Calendar, ProgressBar,
│   │                       # Modal, ConfirmDialog, Loading/Empty/ErrorState
│   ├── pages/              # Dashboard, Homework, CalendarPage, Subjects,
│   │                       # Statistics, Settings, Login, Register
│   ├── hooks/              # useAuth, useData, useI18n (контексты)
│   ├── services/           # localBackend (данные и auth), authService,
│   │                       # homeworkService, subjectService, errors
│   ├── i18n/               # словари ru/en
│   ├── types/              # общие типы
│   ├── utils/              # date, stats
│   └── styles/             # base, layout, pages
├── wrangler.jsonc          # конфиг деплоя в Cloudflare Workers (SPA-режим)
└── vite.config.ts          # base: /
```

## Локальный запуск

```bash
npm install
npm run dev        # http://localhost:5173
```

Backend не требуется: аккаунты, профиль, предметы и задания хранятся в
localStorage текущего браузера (`src/services/localBackend.ts`). Данные
изолированы по пользователю и живут только в этом браузере.

## Команды

```bash
npm run dev        # dev-сервер
npm run typecheck  # проверка TypeScript
npm run build      # production-сборка в dist/
npm run preview    # предпросмотр production-сборки
```

## Публикация на Cloudflare Workers

Сайт — статические ассеты (Vite → `dist/`), задеплоены в Worker `homework-tracker`
по конфигу `wrangler.jsonc` (`assets.directory: ./dist`,
`not_found_handling: single-page-application` — SPA-фолбэк, прямые ссылки без 404).

**Адрес**: https://homework-tracker.mihailovskaanna93.workers.dev

Код хранится в GitHub: `mihailovskaanna93-prog/homework-tracker` (ветка `main`).

```bash
npx wrangler login   # один раз: авторизация в браузере
npm ci
npm run build        # собрать dist/
npx wrangler deploy  # загрузить ассеты в Worker
```

## Данные и безопасность

- Все данные хранятся только в localStorage браузера — сетевых запросов нет
- Каждый аккаунт имеет свой изолированный набор данных (`ht.data.<userId>`)
- Удаление аккаунта в настройках удаляет его данные вместе с ним
- Пароли хранятся в localStorage этого браузера: это демо-backend,
  не используйте для него реальные пароли

> 💡 Данные привязаны к браузеру и устройству: очистка данных сайта удалит
> аккаунты. Это осознанный компромисс «простого backend» без сервера.

## Статусы и приоритеты

| Поле | Значения |
|---|---|
| Статус | `not_started` (Не начато), `in_progress` (В процессе), `completed` (Выполнено) |
| Приоритет | `low` (Низкий), `medium` (Средний), `high` (Высокий) |

## Дизайн

- Фон `#F3F5F8`, карточки `#FFFFFF`, акцент `#2563EB`, текст `#172033`
- Вторичный текст `#64748B`, успех `#16A34A`, предупреждение `#D97706`, опасность `#DC2626`
- Шрифт Inter, скругления 8–12 px, минимум теней, без декоративных анимаций
- Светлая и тёмная темы переключаются в настройках
