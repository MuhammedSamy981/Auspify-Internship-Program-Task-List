# Expense Tracker Web Application

A MERN-stack app for tracking income, expenses and financial summaries.

**Stack:** React (Vite) · Node.js · Express.js · MongoDB (Mongoose) · JWT authentication · Recharts

## Project structure

```
expense-tracker/
├── server/                 Express API
│   ├── config/db.js        MongoDB connection
│   ├── models/             User, Transaction (Mongoose schemas)
│   ├── middleware/auth.js  JWT route protection
│   ├── routes/             auth, transactions, reports
│   └── server.js
└── client/                 React app
    └── src/
        ├── pages/          Login, Register, Dashboard, Transactions, Reports
        ├── components/     Layout, ProtectedRoute, TransactionForm, StatCard
        ├── context/        AuthContext (session handling)
        └── api.js          fetch wrapper that attaches the JWT
```

## Running it

Requires Node 18+ and a MongoDB instance (local, or a free MongoDB Atlas cluster).

```bash
# 1. API
cd server
cp .env.example .env        
npm install
npm run seed
npm run dev                 # http://localhost:5001

# 2. Client (new terminal)
cd client
npm install
npm run dev                 # http://localhost:5173
```

The Vite dev server proxies `/api` to port 5001, so no extra client config is needed.
Open http://localhost:5173, create an account, and start adding transactions
or Log in with demo@example.com and password demo1234.

## How it maps to the five steps

1. **Dashboard screens** – Login/Register, Dashboard (stat cards, charts, recent list), Transactions (filter, search, paginate, add/edit/delete in a modal), Reports.
2. **Expense management APIs** – full CRUD on `/api/transactions`, with filtering by type, category, date range and title search.
3. **Database** – `User` and `Transaction` collections; every transaction belongs to a user and is indexed by `(user, date)`. Categories are validated per type (income vs expense).
4. **Reports and summaries** – MongoDB aggregation pipelines for totals/balance/savings rate, spending by category, and month-by-month income vs expense (empty months are zero-filled for continuous charts).
5. **Authentication** – bcrypt-hashed passwords (cost 12), JWT bearer tokens, a `protect` middleware on all transaction/report routes, and a `ProtectedRoute` guard in React. Users can only ever read or modify their own records.

## API reference

All routes except register/login require `Authorization: Bearer <token>`.

| Method | Route | Purpose |
| --- | --- | --- |
| POST | `/api/auth/register` | `{name, email, password}` → `{token, user}` |
| POST | `/api/auth/login` | `{email, password}` → `{token, user}` |
| GET | `/api/auth/me` | Current user |
| GET | `/api/transactions` | List. Query: `type, category, from, to, search, page, limit` |
| POST | `/api/transactions` | Create `{type, title, amount, category, date, note}` |
| GET / PUT / DELETE | `/api/transactions/:id` | Read, update, delete one |
| GET | `/api/transactions/categories` | Allowed categories per type |
| GET | `/api/reports/summary` | Income, expense, balance, savings rate (`from`/`to` optional) |
| GET | `/api/reports/by-category` | Totals per category (`type=expense\|income`) |
| GET | `/api/reports/monthly` | Income vs expense per month (`months=1..24`) |
| GET | `/api/reports/recent` | Latest transactions (`limit`) |

## Notes for production

- Set a strong `JWT_SECRET`, and set `CLIENT_ORIGIN` to your real front-end URL.
- Add rate limiting (e.g. `express-rate-limit`) on `/api/auth/*` and security headers (`helmet`).
- Tokens are stored in `localStorage` for simplicity; for higher security use httpOnly cookies.
- Currency is hard-coded to USD in `client/src/utils.js`; change it there.
