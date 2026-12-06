# Job Portal Application

A full-stack web platform that connects job seekers with employers. Employers post jobs, seekers search and apply, and admins moderate the platform.

**Stack:** React (Vite) · Node.js · Express.js · MongoDB (Mongoose) · JWT authentication

## Features

| Step | Feature | What it does |
|---|---|---|
| 1 | User dashboards | Separate dashboards for job seekers, employers and admins, plus an editable profile |
| 2 | Job posting | Employers create, edit, close and delete jobs; new or edited jobs wait for admin approval |
| 3 | Application workflow | Seekers apply with a cover letter and resume link, track status, and withdraw unreviewed applications; employers move applicants through `applied → reviewed → shortlisted → rejected / hired` |
| 4 | Search and filtering | Keyword search (title, company, description, skills), filters for location, job type, category and minimum salary, sorting, and pagination |
| 5 | Admin management | Approve or reject jobs, delete jobs, block, unblock or delete users, and view platform statistics |

## Roles

- **Job seeker:** browse jobs, apply, track applications, edit profile and skills
- **Employer:** post and manage jobs, review applicants and update their status
- **Admin:** approve or reject job postings, manage users and jobs, see platform stats

## Project structure

```
job-portal/
├── client/                 React app (Vite)
│   ├── src/
│   │   ├── pages/          Jobs, JobDetail, Seeker, Employer, Admin
│   │   ├── components/     AuthForm, Loader
│   │   ├── context/        AuthContext (login state)
│   │   ├── hooks/          useLoad (data fetching)
│   │   ├── api.js          fetch wrapper that sends the JWT
│   │   └── styles.css
│   └── vite.config.js      proxies /api to the server
└── server/                 Express API
    ├── models/             User, Job, Application (Mongoose)
    ├── routes/             auth, jobs, applications, admin
    ├── auth.js             JWT sign and role-based middleware
    ├── seed.js             test data
    └── server.js
```

## Getting started

### Prerequisites

- Node.js 18 or newer (the current LTS is recommended)
- MongoDB running locally, or a MongoDB Atlas connection string

### 1. Server

```bash
cd server
cp .env.example .env        # on Windows: copy .env.example .env
npm install
npm run seed                # optional: fills the database with test data
npm run dev
```

`.env` settings:

```
MONGO_URI=mongodb://127.0.0.1:27017/jobportal
JWT_SECRET=change_me_to_a_long_random_string
PORT=5000
```

### 2. Client

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173. The client proxies `/api` requests to http://localhost:5000, so start the server first.

## Test data

`npm run seed` **deletes all existing users, jobs and applications**, then creates 1 admin, 3 employers, 5 job seekers, 15 jobs (approved, pending, rejected and closed) and 10 applications at different stages. Do not run it against data you want to keep.

| Role | Email | Password |
|---|---|---|
| Admin | admin@portal.com | admin123 |
| Employer | nour@nilesoft.com | password123 |
| Job seeker | muhammad@test.com | password123 |

Change these passwords before deploying anywhere real.

## API overview

All routes are prefixed with `/api`. Protected routes expect `Authorization: Bearer <token>`.

**Auth**
- `POST /auth/register`, `POST /auth/login`
- `GET /auth/me`, `PUT /auth/me`

**Jobs**
- `GET /jobs`: public, approved jobs only. Query params: `q`, `location`, `type`, `category`, `minSalary`, `sort` (`new` or `salary`), `page`, `limit`
- `GET /jobs/:id`
- `GET /jobs/mine`: employer
- `POST /jobs`, `PUT /jobs/:id`, `PATCH /jobs/:id/close`, `DELETE /jobs/:id`: employer, own jobs only

**Applications**
- `POST /applications`: seeker applies (one application per job)
- `GET /applications/mine`: seeker
- `DELETE /applications/:id`: seeker withdraws, only while status is `applied`
- `GET /applications/job/:jobId`: employer, applicants for their own job
- `PATCH /applications/:id/status`: employer

**Admin**
- `GET /admin/stats`
- `GET /admin/users`, `PATCH /admin/users/:id/block`, `DELETE /admin/users/:id`
- `GET /admin/jobs`, `PATCH /admin/jobs/:id/status`, `DELETE /admin/jobs/:id`

If you changed a route path (for example `/users/me` instead of `/auth/me`), keep the client's `api(...)` calls and the server routes in sync.

## Job lifecycle

```
employer posts  →  pending  →  admin approves  →  approved (visible to everyone)
                           ↘  admin rejects   →  rejected
approved → employer edits → pending again (re-reviewed)
approved → employer closes → closed
```

## Security notes

- Passwords are hashed with bcrypt; sessions use JWTs that expire after 7 days
- Role checks run on the server for every protected route, so hiding buttons in the UI is not what protects data
- Blocked users cannot log in, and their existing tokens stop working
- Keep `.env` out of version control, and use a long random `JWT_SECRET` in production