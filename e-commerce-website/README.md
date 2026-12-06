# E-Commerce Website

A full-stack store for browsing and managing products: a **Laravel** JSON API (Sanctum token auth) and a **React** (Vite) single-page front end.

```
backend/    Laravel API   (models, migrations, controllers, tests, seeder)
frontend/   React SPA     (Vite + react-router)
```

## Quick start

Requirements: Herd, PHP 8.2+, Composer, Node 18+.

```bash
# 1. API
composer global require laravel/installer
cd backend
composer install
php artisan key:generate
php artisan migrate --seed
php artisan serve                       # http://127.0.0.1:8000

# 2. Front end (second terminal)
cd frontend
npm install
npm run dev                             # http://localhost:5173  (proxies /api to :8000)
```

Demo accounts (password `password`): `admin@example.com` (administrator) and `customer@example.com`.

Run the API tests: `cd backend && php artisan test`

## How the four steps map to the code

| Step | Backend | Frontend |
|------|---------|----------|
| 1. Product listing pages | `GET /api/products` (search, category, price range, in-stock, sort, pagination), `GET /api/products/{slug}`, `GET /api/categories` | `pages/ProductList.jsx`, `pages/ProductDetail.jsx` (filters live in the URL) |
| 2. Product management APIs | `/api/admin/products` and `/api/admin/categories` CRUD, `/api/admin/stats`; admin-only via `EnsureAdmin` | `pages/admin/*` |
| 3. Shopping cart | `GET/POST/PATCH/DELETE /api/cart…` (per user, stock-checked) | `context/CartContext.jsx`, `pages/Cart.jsx` |
| 4. Orders & accounts | `register`, `login`, `logout`, `GET/PUT /api/user`, `PUT /api/user/password`; `POST /api/orders` (checkout), order history, cancel; admin order list + status updates | `AuthPages.jsx`, `Checkout.jsx`, `Orders.jsx`, `OrderDetail.jsx`, `Account.jsx`, `admin/AdminOrders.jsx` |

## Design notes

- **Checkout is transactional.** Product rows are locked, stock is verified, the order and its items are written, stock is decremented and the cart cleared — or nothing changes.
- **Order items snapshot** name and unit price, so history survives later product edits or deletion.
- **Cancelling** (by the customer while `pending`, or by an admin) returns stock. `delivered` and `cancelled` are final.
- **Roles:** `role` is not mass-assignable, so registration can never create an admin.
- Users can only see and modify their own cart and orders (other users' ids return 404).
- Payment is **cash on delivery** only; there is no payment gateway integration.

## API summary

Public: `POST /api/register`, `POST /api/login`, `GET /api/products`, `GET /api/products/{slug}`, `GET /api/categories`
Customer (Bearer token): `POST /api/logout`, `/api/user`, `/api/cart…`, `/api/orders…`
Admin: `/api/admin/{stats,products,categories,orders}`

Send `Authorization: Bearer <token>` and `Accept: application/json`.

## Production

Set `VITE_API_URL` for the front end build (`npm run build`), and `FRONTEND_URL` in the backend `.env` so CORS allows your site.
