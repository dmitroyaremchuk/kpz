# Вантажні перевезення

Монолітний застосунок для курсової: планування рейсів, призначення транспорту і водіїв, контроль доставки вантажів.

@AGENTS.md

## Стек
- Next.js 16 (App Router, TypeScript), SSR-first. Cache Components вимкнено, сторінки динамічні
- Server components читають дані через `repositories/` / `services/`; client components лише для форм і кнопок дій
- Дані: `json-server` 0.17 (live, `--watch`) над файлом `db.json` у корені; Next ходить до нього по HTTP (`JSON_SERVER_URL`), зміни одразу пишуться в `db.json`
- JSON API застосунку: Route Handlers у `src/app/api/**/route.ts`, відповідь `{ data }` або `{ error }`
- Tailwind CSS v4: всі кольори, відступи, радіуси, шрифти задані CSS-змінними в `@theme` у `src/app/globals.css`; у компонентах лише семантичні класи (`bg-surface`, `text-muted`, `bg-primary`), без сирих кольорів
- Валідація: `zod`
- Авторизація: `bcryptjs` + підписана cookie-сесія (`jose`), ролі `dispatcher` і `driver`

## Команди
- `npm run dev` — одночасно json-server (:4000) і Next (:3000)
- `npm run api` — лише json-server
- `npm run seed` — перестворити `db.json` з тестовими даними (зупинити сервер перед запуском)
- `npm run build` / `npm start`
- `npm run typecheck`, `npm run lint`

Тестові користувачі: `dispatcher` / `dispatcher123`, `driver1` / `driver123`, `driver2` / `driver123`.

## Змінні середовища (`.env.local`)
- `SESSION_SECRET` — ключ підпису сесії
- `JSON_SERVER_URL` — адреса json-server (за замовчуванням `http://127.0.0.1:4000`)

## Структура
```
db.json                     дані (drivers, vehicles, users, trips, deliveries, trip_events)
src/
  app/
    layout.tsx, globals.css
    login/                  вхід
    (app)/                  захищена зона: layout з навігацією
      page.tsx              дашборд
      trips/ [id]/ new/     рейси
      vehicles/ [id]/       транспорт
      drivers/ [id]/        водії
      deliveries/           доставки
    api/
      auth/{login,logout}
      trips, trips/[id], trips/[id]/assign, trips/[id]/status
      vehicles, drivers, deliveries (+ [id], deliveries/[id]/status)
  lib/                      jsonServer.ts (HTTP-клієнт), session.ts, http.ts, env.ts, types.ts, labels.ts
  repositories/             увесь доступ до json-server, по файлу на сутність
  services/                 бізнес-логіка (призначення, переходи статусів, доставки)
  schemas/                  zod-схеми запитів
  components/api.ts         fetch-обгортка для client components
  components/ui/            Button, Card, Badge, Table, PageHeader, JsonForm, ActionButton, LogoutButton
proxy.ts                    оптимістичний редірект на /login
scripts/seed.ts
```

## Модель даних
- `users` (login, password_hash, role, driver_id)
- `drivers` (full_name, phone, license_category, active)
- `vehicles` (plate, model, capacity_kg, status: available | in_use | maintenance)
- `trips` (origin, destination, depart_at, arrive_at, vehicle_id, driver_id, status: planned | in_transit | completed | cancelled)
- `deliveries` (trip_id, cargo_description, weight_kg, recipient, address, status: pending | in_transit | delivered | failed, delivered_at)
- `trip_events` (trip_id, delivery_id, type, note, created_at) — журнал контролю доставки

## Бізнес-правила
- Призначення рейсу: транспорт не на обслуговуванні, `capacity_kg` ≥ сумарної ваги вантажів, водій активний, водій і авто без перетину за часом з іншими активними рейсами
- Переходи статусів рейсу: planned → in_transit → completed; planned | in_transit → cancelled
- Старт рейсу переводить доставки в `in_transit`; завершення можливе лише коли всі доставки `delivered` або `failed`
- Водій бачить і змінює лише свої рейси та доставки; скасовувати рейс і керувати довідниками може лише диспетчер

## Правила коду
- Без коментарів
- Звернення до json-server лише в `repositories/`, бізнес-логіка лише в `services/`, route handlers і сторінки тонкі
- Помилки домену — `AppError(status, message)` з `lib/http.ts`, обробляється в обгортці `handler()`
- Зв'язки (join, каскадне видалення) робляться в коді репозиторіїв/сервісів, json-server їх не знає
- Нові стилі лише через токени в `@theme`; не використовувати довільні значення на кшталт `bg-[#fff]`
- Перед використанням API Next.js звіряти з `node_modules/next/dist/docs/`
