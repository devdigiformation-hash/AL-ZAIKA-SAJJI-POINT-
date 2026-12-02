# ALZAIKA SAJJI POINT — API Specification (Web & Future Flutter Mobile App)

All API endpoints live under `/api/*`, use JSON request/response payloads, enforce Zod input validation, and apply HTTP-only JWT session authentication (`alzaika_session`) plus role-based authorization (`CUSTOMER`, `STAFF`, `MANAGER`, `OWNER`).

## Public & Customer Endpoints
- `GET /api/health` — Database connectivity & service check.
- `GET /api/menu` — Published categories and menu items (`?category=slug&q=search`).
- `GET /api/menu/[id]` — Single menu item by `id` or `slug`.
- `GET /api/settings` — Public restaurant configuration & verification flags.
- `GET /api/content` — CMS content blocks (`?key=about_story`).
- `POST /api/auth/register` — Register customer account (`+92` phone validation).
- `POST /api/auth/login` — Authenticate customer, staff, manager, or owner.
- `POST /api/auth/logout` — Clear session cookie.
- `GET /api/auth/me` — Return active user profile.
- `POST /api/orders` — Create order with `idempotencyKey`, server-side pricing, stock decrement, and order snapshot.
- `POST /api/orders/track` — Privacy-safe tracking (`{ orderCode, phoneLast4 }`).
- `GET /api/orders/[id]?token=...` — Fetch order receipt via signed token, customer session, or staff session.
- `POST /api/reservations` — Submit table enquiry or confirmed slot (when verified hours & capacity exist).
- `POST /api/enquiries` — Submit contact enquiry (rate-limited + honeypot).

## Authenticated Owner / Manager / Staff Endpoints
- `GET /api/orders` — List customer orders (or all orders for staff, `?demo=false`).
- `PATCH /api/orders/[id]` — Transition order status (`PENDING -> ACCEPTED -> PREPARING -> READY -> COMPLETED / CANCELLED`) and counter payment status.
- `GET /api/reservations` / `PATCH /api/reservations/[id]` — Manage reservations, assign tables, record admin notes.
- `POST /api/menu` / `PATCH /api/menu/[id]` / `DELETE /api/menu/[id]` — Menu CRUD (`MANAGER` / `OWNER`).
- `PATCH /api/settings` — Update restaurant verification details, fees, and modes (`MANAGER` / `OWNER`).
- `PATCH /api/content` — Update CMS copy & policies (`MANAGER` / `OWNER`).
- `GET/POST/PATCH /api/admin/coupons` — Manage promo codes (`MANAGER` / `OWNER`).
- `GET /api/admin/customers` — Customer list (PII masked for `STAFF`).
- `GET /api/admin/reports?range=monthly&includeDemo=false&format=json|csv|xlsx|pdf` — Sales & operations reports in PKR (`Asia/Karachi`).
- `GET/POST/PATCH /api/admin/staff` — Manage staff accounts & roles (`OWNER` only).
- `GET /api/admin/audit` — Immutable audit log (`MANAGER` / `OWNER`).
