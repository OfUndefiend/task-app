# Task App

Приложение для управления задачами с регистрацией/авторизацией пользователей, CRUD‑операциями по задачам и простой SPA‑фронтенд‑частью.

## Стек

**Backend**

- TypeScript
- NestJS
- PostgreSQL
- Prisma ORM
- JWT (passport-jwt)
- class-validator / class-transformer
- Swagger (OpenAPI)

**Frontend**

- TypeScript
- React + Vite
- React Router
- Ant Design
- Axios
- jwt-decode

**Инфраструктура**

- Docker
- Docker Compose

---

## Архитектура проекта

```text
task-app/
├── backend/
│   ├── src/
│   │   ├── main.ts              # bootstrap + Swagger
│   │   ├── app.module.ts
│   │   ├── auth/                # регистрация, логин, JWT, guard/strategy, DTO
│   │   ├── tasks/               # CRUD задач, DTO, контроллер/сервис
│   │   └── prisma/              # PrismaService, PrismaModule
│   ├── prisma/
│   │   ├── schema.prisma        # схема БД (User, Task)
│   │   ├── migrations/          # миграции
│   │   └── seed.ts              # сидинг демо‑данных (пользователи/задачи)
│   ├── Dockerfile
│   └── ...
│
├── frontend/
│   ├── src/
│   │   ├── api/client.ts        # axios‑клиент, читает VITE_API_URL
│   │   ├── auth/AuthContext.tsx # контекст авторизации, хранение токена
│   │   ├── pages/
│   │   │   ├── LoginPage.tsx
│   │   │   ├── RegisterPage.tsx
│   │   │   └── TasksPage.tsx    # список + создание задач
│   │   └── App.tsx              # роутинг + PrivateRoute
│   ├── Dockerfile
│   └── ...
│
├── docker-compose.yml
└── README.md
```

---

## Бэкенд

### Требования

- Node.js >= 20
- npm
- Docker (для PostgreSQL / прод‑режима)
- Docker Compose

### Настройка окружения (локальная разработка)

1. Перейти в папку backend:

   ```bash
   cd backend
   ```

2. Создать файл `.env` (можно взять за основу `.env.example`), минимум:

   ```env
   DATABASE_URL="postgresql://postgres:postgres@localhost:5432/taskapp?schema=public"
   JWT_SECRET="super-secret-change-me"
   JWT_EXPIRES_IN="7d"
   ```

3. Установить зависимости:

   ```bash
   npm install
   ```

4. Поднять PostgreSQL через docker-compose (из корня проекта):

   ```bash
   cd ..
   docker compose up -d db
   ```

   База будет доступна по `localhost:5432`, логин/пароль `postgres/postgres`, база `taskapp`.

5. Применить миграции Prisma (из `backend`):

   ```bash
   cd backend
   npx prisma migrate dev --name init
   ```

6. (Опционально) заполнить базу сид‑данными:

   ```bash
   npx prisma db seed
   ```

### Запуск бэкенда (dev)

```bash
cd backend
npm run start:dev
```

По умолчанию сервер поднимается на `http://localhost:3000`.

### Swagger / документация API

После запуска бэкенда документация доступна по адресу:

- `http://localhost:3000/api`

Там можно интерактивно протестировать все эндпоинты:

- `POST /auth/register` — регистрация
- `POST /auth/login` — логин
- `GET /tasks` — список задач
- `GET /tasks/{id}` — просмотр одной задачи
- `POST /tasks` — создание
- `PATCH /tasks/{id}` — обновление
- `DELETE /tasks/{id}` — удаление

Кнопка **Authorize** позволяет ввести JWT‑токен (`Bearer <token>`) и вызывать защищённые эндпоинты.

### Модель данных

**User**

- `id` — первичный ключ
- `email` — уникальный email
- `passwordHash` — захешированный пароль
- `createdAt` — дата регистрации

**Task**

- `id`
- `title`
- `description`
- `createdAt`
- `authorId` — автор задачи (`User`)
- `assigneeId` — исполнитель (`User`)

### Бизнес‑правила

- Регистрация/логин доступны без авторизации.
- Создание, обновление и удаление задач доступно **только авторизованным** пользователям (JWT).
- При создании задачи:
  - автором задачи становится текущий пользователь;
  - исполнителем выбирается случайный пользователь из таблицы `User`, **отличный от автора**.
- При обновлении/удалении задачи выполняется проверка прав (как минимум автор должен совпадать).

### Валидация и обработка ошибок

- Все входящие DTO валидируются через `class-validator`.
- Включены опции `whitelist`, `forbidNonWhitelisted`, `transform` на глобальном уровне (`ValidationPipe`).
- В случае ошибки валидации возвращается 400 с подробным описанием полей.

---

## Фронтенд

### Требования

- Node.js >= 20
- npm

### Настройка окружения

1. Перейти в папку фронтенда:

   ```bash
   cd frontend
   ```

2. Создать `.env` (или `.env.local`) со ссылкой на API:

   ```env
   VITE_API_URL="http://localhost:3000"
   ```

   В контейнерном режиме значение задаётся через `docker-compose.yml`.

3. Установить зависимости:

   ```bash
   npm install
   ```

### Запуск фронтенда (dev)

```bash
cd frontend
npm run dev
```

По умолчанию Vite поднимает приложение на `http://localhost:5173`.

### Основные экран(ы)

- **/register** — регистрация пользователя
  - форма Email/Password, валидация
  - при успехе — автоматический логин, сохранение JWT, переход на `/tasks`
- **/login** — авторизация
  - форма Email/Password
  - при успехе — сохранение JWT, переход на `/tasks`
- **/tasks** — список задач (защищённый маршрут)
  - шапка: email пользователя + кнопка Logout
  - форма создания задачи (title + description)
  - список созданных задач (title, description, author, assignee)

### Авторизация на фронтенде

- JWT‑токен хранится в `localStorage` и в состоянии контекста (`AuthContext`).
- Axios‑клиент (`api`) добавляет `Authorization: Bearer <token>` ко всем запросам (если токен есть).
- `PrivateRoute` защищает `/tasks` — при отсутствии токена выполняется редирект на `/login`.

---

## Запуск всего приложения через Docker Compose

Для проверки “как в проде” достаточно одной команды из корня проекта:

```bash
docker compose up -d --build
```

Будут подняты сервисы:

- `db` — PostgreSQL
- `backend` — NestJS API на `http://localhost:3000`
- `frontend` — собранный React/Ant Design SPA за nginx на `http://localhost:5173`

Проверка:

- API Swagger: `http://localhost:3000/api`
- UI: `http://localhost:5173`

Для остановки и очистки контейнеров:

```bash
docker compose down
# или с удалением volume'ов БД:
docker compose down -v
```

---

## Типичный сценарий проверки (мануальный чек‑лист)

1. Запустить бэкенд и фронтенд (или поднять всё через Docker).
2. Открыть Swagger (`/api`) и фронт (`/register`).
3. Через фронт:
   - зарегистрировать нового пользователя;
   - убедиться, что после регистрации происходит логин и редирект на `/tasks`;
   - создать несколько задач, увидеть их в списке.
4. Через Swagger:
   - авторизоваться токеном (кнопка **Authorize**);
   - проверить `GET /tasks`, `GET /tasks/{id}`;
   - убедиться, что при создании задачи исполнителем выбирается случайный пользователь ≠ автор.
5. Разлогиниться на фронте, убедиться, что `/tasks` перестаёт быть доступной и происходит редирект на `/login`.
6. Попробовать вызывать защищённые эндпоинты без токена — получить 401.

---

## Замечания

- Проект ориентирован на демонстрацию чистой архитектуры, типобезопасности (strict TypeScript, строгий ESLint) и базовых практик работы с NestJS/Prisma/React.
- При необходимости можно расширить доменную модель (статусы задач, дедлайны, комментарии) без изменения базовой архитектуры.
