# Atlas – Task Management System

Full-stack дадлагын даалгавар: **ReactJS + NestJS + MySQL + JWT**.

| Хэсэг | Технологи |
| --- | --- |
| Frontend | React 18, Vite, React Router, Axios, Tailwind CSS |
| Backend | NestJS 10, TypeScript, REST API, Swagger |
| Database | MySQL 8+, TypeORM (migration + seed) |
| Auth | JWT, bcrypt (bcryptjs), role guard, resource-level authorization |
| Validation | class-validator, class-transformer |



## Дэлгэцийн зургууд

### Нэвтрэх
![Нэвтрэх](screenshots/login.png)

### Тойм
![Тойм](screenshots/dashboard.png)

### Миний даалгавар
![Миний даалгавар](screenshots/tasks.png)

### Шинэ даалгавар
![Шинэ даалгавар](screenshots/new-task.png)

### Хэрэглэгчид (зөвхөн ADMIN)
![Хэрэглэгчид](screenshots/users.png)

### Swagger API
![Swagger](screenshots/swagger.png)

## 1. Урьдчилсан шаардлага

- **Node.js 18+** (`node -v`)
- **MySQL 8+** (эсвэл Docker)

## 2. Суулгах, ажиллуулах

### 2.1 MySQL асаах

**Сонголт A – Docker (хамгийн хялбар):**
```bash
docker compose up -d
```
Энэ нь `root / root` нууц үгтэй, `task_management` өгөгдлийн сантай MySQL асаана.

**Сонголт B – өөрийн MySQL:** `task_management` нэртэй database үүсгээд
`backend/.env` дотор `DB_USER`, `DB_PASSWORD`-оо тохируулна.
```sql
CREATE DATABASE task_management CHARACTER SET utf8mb4;
```

### 2.2 Backend (порт 3000)

```bash
cd backend
npm install
npm run db:setup      # migration + seed (хүснэгт үүсгэж, жишээ өгөгдөл оруулна)
npm run start:dev
```
`backend/.env` файл zip дотор бэлэн байгаа. Байхгүй бол `.env.example`-ийг `.env` нэрээр хуулна
(`copy .env.example .env` – Windows, `cp .env.example .env` – Mac/Linux).

- API: http://localhost:3000
- **Swagger: http://localhost:3000/api/docs**

### 2.3 Frontend (порт 5173)

Шинэ terminal нээгээд:
```bash
cd frontend
npm install
npm run dev
```
Хөтчөөр **http://localhost:5173** нээнэ (127.0.0.1 биш, localhost – CORS тохиргоотой холбоотой).

## 3. Туршилтын хэрэглэгчид (seed)

| Эрх | Email | Нууц үг |
| --- | --- | --- |
| ADMIN | admin@example.com | Admin123! |
| USER | user1@example.com | User1Pass123! |
| USER | user2@example.com | User2Pass123! |

Seed нь 10 даалгавар (өөр өөр төлөв, priority, хариуцагчтай; 2 нь хугацаа хэтэрсэн) оруулна.
Seed давтан ажиллуулахад өгөгдөл байвал алгасна. Өгөгдлийг шинээр эхлүүлэх бол database-ийг
устгаад `npm run db:setup`-ийг дахин ажиллуулна.

## 4. Хийгдсэн функцүүд

| Код | Функц | Байршил |
| --- | --- | --- |
| FR-01 | Register (email давхцахгүй, нууц үг ≥ 8, hash, анхны эрх USER) | `backend/src/auth` |
| FR-02 | Login / Logout, JWT, 401 → Login руу шилжих | `auth`, `frontend/src/api.js` |
| FR-03 | ADMIN / USER эрх (RolesGuard + resource-level шалгалт) | `auth/guards.ts`, `tasks.service.ts` |
| FR-04 | Даалгавар үүсгэх (TODO, createdBy JWT-ээс) | `tasks` |
| FR-05 | Жагсаалт / дэлгэрэнгүй (эрхийн хүрээнд) | `Tasks.jsx`, `TaskDetail.jsx` |
| FR-06 | Засах (үүсгэгч, ADMIN), хариуцагч зөвхөн төлөв | `PATCH /tasks/:id`, `/status` |
| FR-07 | Устгах (баталгаажуулах цонхтой, эрхгүй бол 403) | `ConfirmModal` |
| FR-08 | Хайлт, төлөв/priority/хариуцагчаар шүүх, эрэмбэ, pagination | `GET /tasks` |
| FR-09 | Dashboard (DB-ээс тооцсон статистик) | `GET /tasks/stats` |

## 5. REST API

| Method | Endpoint | Эрх |
| --- | --- | --- |
| POST | /auth/register | Public |
| POST | /auth/login | Public (rate limit: минутад 10) |
| GET | /auth/me | Нэвтэрсэн |
| GET | /users | ADMIN |
| GET | /users/assignees | Нэвтэрсэн (id, нэр) |
| GET | /users/:id | ADMIN / өөрөө |
| PATCH | /users/:id/role | ADMIN |
| GET | /tasks | Нэвтэрсэн (filter, pagination) |
| GET | /tasks/stats | Нэвтэрсэн |
| GET | /tasks/:id | Үүсгэгч / хариуцагч / ADMIN |
| POST | /tasks | Нэвтэрсэн |
| PATCH | /tasks/:id | Үүсгэгч / ADMIN |
| PATCH | /tasks/:id/status | Үүсгэгч / хариуцагч / ADMIN |
| DELETE | /tasks/:id | Үүсгэгч / ADMIN |

`GET /tasks` query: `search, status, priority, assignedTo, overdue, sortBy, order, page, limit`

Хамгаалагдсан API бүр `Authorization: Bearer <accessToken>` header шаардана.

## 6. Аюулгүй байдал

- Нууц үг bcrypt-ээр hash хийгдэнэ; `password_hash` нь API хариунд хэзээ ч гарахгүй (`select: false`).
- JWT signature + expiration шалгана (access token 1 цаг, `JWT_EXPIRES_IN`).
- JWT secret, DB нууц үг `.env`-д; `.env` нь `.gitignore`-д орсон, `.env.example` өгсөн.
- DTO validation (whitelist), RolesGuard, resource-level authorization.
- TypeORM parameterized query, CORS тохируулсан, login rate limiting (ThrottlerGuard).
- HTTP статус: 400, 401, 403, 404, 409.
- Production-д HTTPS болон Secure/HttpOnly/SameSite cookie ашиглахыг зөвлөнө.

## 7. Хүлээн авах шалгуурыг шалгах

1. Register → давхардсан email-ээр дахин бүртгүүлэхэд 409.
2. Token-гүй `GET /tasks` → 401.
3. `user1` нэвтэрч бусдын даалгаврыг устгахад 403; `admin` бүгдийг устгана.
4. Task үүсгэх / харах / засах / устгах нь MySQL дээр хадгалагдана.
5. Төлөв, хайлт, filter, pagination хуудсанд ажиллана.
6. Dashboard тоонууд DB-тэй таарна.
7. Backend-ээ унтрааж дахин асаахад, browser-оо refresh хийхэд өгөгдөл хэвээр.

## 8. Төслийн бүтэц

```
task-management/
├── docker-compose.yml
├── backend/
│   ├── .env.example
│   └── src/
│       ├── auth/        # register, login, JWT guard, roles guard
│       ├── users/       # хэрэглэгч, эрх
│       ├── tasks/       # CRUD, filter, stats
│       ├── entities/    # User, Task
│       ├── migrations/  # MySQL schema
│       └── seed.ts      # жишээ өгөгдөл
└── frontend/
    └── src/
        ├── pages/       # Login, Register, Dashboard, Tasks, TaskForm, TaskDetail, Users, NotFound
        ├── components/  # Layout, Toast, ui
        └── auth/        # AuthContext
```
