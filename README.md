# Homework Tracker

Минималистичный сайт для управления домашними заданиями: предметы, сроки, календарь и статистика.
React + TypeScript + Vite на фронтенде, Supabase (PostgreSQL + Auth + RLS) как backend,
публикация через Cloudflare Workers.

## Возможности

- **Регистрация и вход** (Supabase Auth), сессия сохраняется после перезагрузки
- **Задания**: создание, редактирование, удаление, статусы, приоритеты, поиск и фильтры
- **Предметы**: CRUD, цвет и иконка, счётчики заданий
- **Календарь**: месячная сетка, цветные индикаторы предметов, добавление на дату
- **Статистика**: считается из базы данных, не из фиктивных чисел
- **Настройки**: тема (светлая/тёмная), язык (ru/en), формат даты, пароль, удаление аккаунта
- **Адаптивность**: Desktop / Laptop / Tablet / Smartphone, боковое меню на мобильных

## Стек

| Слой | Технологии |
|---|---|
| Frontend | React 19, TypeScript, Vite, React Router, Lucide Icons, обычный CSS |
| Backend | Supabase: PostgreSQL, Auth, Row Level Security |
| Hosting | Cloudflare Workers (frontend) + Supabase Cloud (backend) |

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
│   ├── services/           # supabase, authService, homeworkService,
│   │                       # subjectService, localBackend (preview), errors
│   ├── i18n/               # словари ru/en
│   ├── types/              # общие типы
│   ├── utils/              # date, stats
│   └── styles/             # base, layout, pages
├── supabase/migrations/    # SQL-миграции
├── .env.example
├── wrangler.jsonc           # конфиг деплоя в Cloudflare Workers (SPA-режим)
└── vite.config.ts          # base: /
```

## Локальный запуск

```bash
npm install
npm run dev        # http://localhost:5173
```

Без переменных окружения dev-сервер работает в **режиме предпросмотра**: данные
хранятся в localStorage текущего браузера (аккаунт, предметы, задания) — удобно
для разработки UI. В production-режиме без Supabase показывается экран настройки.
Демо-данные в production не используются.

## Настройка Supabase

1. Создайте проект на [supabase.com/dashboard](https://supabase.com/dashboard).
2. Откройте **SQL Editor** и выполните содержимое `supabase/migrations/0001_init.sql`.
   Миграция создаёт таблицы `profiles`, `subjects`, `homework`, индексы, триггеры
   и политики Row Level Security (каждый пользователь видит только свои данные).
3. **Project Settings → API** → скопируйте `Project URL` и `anon public` key.
4. Создайте файл `.env` по образцу `.env.example`:

   ```
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
   ```

5. Перезапустите dev-сервер.

> ⚠️ `service_role` key никогда не передаётся во frontend. Доступ к чужим данным
> закрыт на уровне RLS, а не проверками клиента.
>
> 💡 По умолчанию Supabase требует подтверждения e-mail при регистрации.
> Для теста можно отключить это: **Authentication → Sign In / Providers → Email →
> Confirm email = off**.

## Environment variables

| Переменная | Назначение |
|---|---|
| `VITE_SUPABASE_URL` | Project URL из Supabase API settings |
| `VITE_SUPABASE_ANON_KEY` | Публичный anon/publishable key |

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

Переменные сборки `VITE_SUPABASE_URL` и `VITE_SUPABASE_ANON_KEY` подставляются
в `.env` перед `npm run build` (пока проект Supabase не создан — сайт показывает
экран настройки, а не демо-данные). После добавления переменных пересоберите
и задеплойте повторно.

## Безопасность

- RLS включён на всех трёх таблицах; политики `auth.uid() = user_id`
- При вставке/обновлении задания проверяется, что `subject_id` принадлежит тому же пользователю
- Каскадное удаление: аккаунт → профиль, предметы и задания (`ON DELETE CASCADE`)
- Удаление аккаунта — SQL-функция `delete_my_account()` (security definer), без service_role key
- Пароли хранит только Supabase Auth

## Статусы и приоритеты

| Поле | Значения |
|---|---|
| Статус | `not_started` (Не начато), `in_progress` (В процессе), `completed` (Выполнено) |
| Приоритет | `low` (Низкий), `medium` (Средний), `high` (Высокий) |

Значения ограничены `CHECK`-ограничениями в базе данных.

## Дизайн

- Фон `#F3F5F8`, карточки `#FFFFFF`, акцент `#2563EB`, текст `#172033`
- Вторичный текст `#64748B`, успех `#16A34A`, предупреждение `#D97706`, опасность `#DC2626`
- Шрифт Inter, скругления 8–12 px, минимум теней, без декоративных анимаций
- Светлая и тёмная темы переключаются в настройках
