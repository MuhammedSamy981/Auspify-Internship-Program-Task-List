# Student Records Manager (Laravel 11 + React)

A full-stack CRUD app: Laravel JSON API + React single-page frontend served through Vite.

## What's inside

| Layer | Files |
|---|---|
| Frontend (Step 1) | `resources/js/App.jsx`, `components/StudentTable.jsx`, `components/StudentForm.jsx`, `resources/css/app.css`, `resources/views/app.blade.php` |
| Backend API (Step 2) | `app/Http/Controllers/Api/StudentController.php`, `app/Http/Requests/StudentRequest.php`, `routes/api.php`, `routes/web.php` |
| Database (Step 3) | `database/migrations/*_create_students_table.php`, `app/Models/Student.php`, `database/factories/StudentFactory.php`, `database/seeders/DatabaseSeeder.php` |
| CRUD (Step 4) | `resources/js/api.js` + controller actions (index/show/store/update/destroy) |

## Setup

Requirements: Herd, PHP 8.2+, Composer, Node 18+, and MySQL/PostgreSQL/SQLite.

```bash
# 1. Install the Composer
composer global require laravel/installer
cd student-management-system
composer install

# 2. Enable API routes (Laravel 11+)
php artisan install:api

# 3. Generate Key
php artisan key:generate

# 4. Configure the database in .env, e.g. MySQL:
#    DB_CONNECTION=mysql
#    DB_DATABASE=student_manager
#    DB_USERNAME=root
#    DB_PASSWORD=
#    (Or keep the default DB_CONNECTION=sqlite for zero setup.)

# 5. Create tables and seed 35 sample students
php artisan migrate --seed

# 6. Install and run the frontend + backend
npm install
npm run dev          # terminal 1
php artisan serve    # terminal 2  → http://localhost:8000
```

Production build: `npm run build`.

## API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/students` | List. Query: `search`, `status`, `sort`, `dir`, `page`, `per_page` |
| GET | `/api/students/stats` | Totals by status and average GPA |
| POST | `/api/students` | Create (validated, 422 with field errors) |
| GET | `/api/students/{id}` | Show one |
| PUT | `/api/students/{id}` | Update |
| DELETE | `/api/students/{id}` | Delete (204) |

Example:

```bash
curl -X POST http://localhost:8000/api/students \
  -H 'Accept: application/json' -H 'Content-Type: application/json' \
  -d '{"student_number":"S100001","first_name":"Sara","last_name":"Ali","email":"sara@example.com","year":2,"status":"active"}'
```

## Notes

- Student number and email are unique; validation errors show inline in the form.
- The API is open (no auth). For real use, add Sanctum (installed by `install:api`) and wrap the routes in `auth:sanctum`.
