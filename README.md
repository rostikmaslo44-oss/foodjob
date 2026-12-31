# Smak

Прототип сервісу доставки їжі для України.

## Стек

- Frontend: Next.js, React, TypeScript, Tailwind CSS
- Backend: FastAPI
- База даних: PostgreSQL
- Авторизація: телефон і SMS
- Зображення: Next.js image optimization або окреме CDN-сховище

## Кольори

- Фон: `#FBFAF4`
- Основний текст: `#171915`
- Акцент: `#315FE7`
- Акцент наведення: `#2448BE`
- Жовтий фон: `#F6E8A8`
- Персиковий: `#F3D39A`
- Лаймовий: `#DCE8B3`

## План MVP

1. Головна, пошук і геолокація.
2. Категорії, фільтри та видача закладів.
3. Сторінка закладу і повне меню.
4. Кошик, адреса доставки та оформлення.
5. Авторизація за номером телефону та SMS.
6. Профіль, адреси, обране та історія замовлень.
7. Адмін-панель закладу для меню і замовлень.
8. Кур’єрський контур: нові замовлення, маршрут і статус.
9. Інтеграція оплати і онлайн-відстеження.

## Структура frontend

```text
src/app/
  layout.tsx
  page.tsx
  globals.css
src/components/
  header/
  search/
  categories/
  restaurants/
  cart/
src/features/
  auth/
  catalog/
  checkout/
  orders/
src/lib/
  api/
  validation/
```

## Структура backend

```text
backend/
  app/
    api/routes/
    core/
    models/
    schemas/
    services/
  tests/
```

## Основні API-контракти

- `GET /restaurants`
- `GET /restaurants/{id}`
- `GET /categories`
- `POST /auth/send-code`
- `POST /auth/verify-code`
- `GET /cart`
- `POST /cart/items`
- `POST /orders`
- `GET /orders/{id}`
- `GET /orders/history`

## Запуск прототипу

```bash
nvm use 22
npm install
npm run dev
```
