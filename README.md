# SastoMarket

**Shop Smart. Pay Easy.**

A full-stack, working e-commerce platform for Nepal, built as a group project for **CSC370 — E-Commerce**. SastoMarket implements the complete real-world flow: browse → product details → cart → checkout → eSewa payment → order confirmation → order tracking → admin management.

This is not a static mockup. Every button performs a real action against a real backend and a real (SQLite) database.

---

## 1. Project Description

SastoMarket is a Nepal-focused online marketplace where customers can browse products across five categories, search and filter the catalog, manage a shopping cart, check out with **eSewa** or Cash on Delivery, track their orders, and leave reviews. Administrators get a separate dashboard to manage products, categories, orders, customers and payments.

## 2. Objectives

- Demonstrate a complete, working e-commerce transaction pipeline end-to-end
- Integrate a real Nepali payment gateway (eSewa) using its official signed-request protocol
- Apply secure authentication, authorization, and input validation practices
- Apply relational database design with proper normalization and foreign keys
- Demonstrate rule-based product recommendations, basic SEO, and basic analytics

## 3. Features

**Customer:** register/login/logout, browse & search & filter & sort products, category browsing, product details with reviews, cart management with stock limits, multi-step checkout, eSewa or COD payment, order confirmation, order history & tracking, profile management.

**Admin:** dashboard with sales/order/customer stats and simple charts, full product CRUD, category CRUD (with safe-delete guard), order management with status updates, customer list, payment log, featured-product control.

**System-level:** rule-based recommendations ("Related", "Popular", "Recommended for You"), SEO-friendly slugs + meta tags + robots.txt/sitemap.xml, first-party analytics event tracking, role-based access control, bcrypt password hashing, parameterized SQL everywhere (no string-concatenated queries).

## 4. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite, React Router, Tailwind CSS, Axios |
| Backend | Node.js + Express |
| Database | SQLite (via `better-sqlite3`) — zero-config, file-based |
| Auth | JWT (`jsonwebtoken`) + `bcryptjs` password hashing |
| Payment | eSewa ePay v2 (HMAC-SHA256 signed form + server-side status verification) |
| Security | `helmet`, `express-rate-limit`, `cors`, parameterized queries |

> **Why SQLite instead of MySQL/Postgres?** So the whole project runs locally with nothing to install besides Node.js — no DB server, no connection strings, no seeding headaches during a live demo. All SQL is written in plain, portable syntax. See **"Switching to MySQL/Postgres"** below if your instructor requires it.

## 5. System Requirements

- Node.js **18+** (the eSewa service uses the built-in `fetch` API, available natively from Node 18)
- npm 9+
- A modern browser
- No external database server required

## 6. Installation Instructions

```bash
# 1. Unzip the project, then from the project root:
cd sastomarket

# 2. Install backend dependencies
cd backend
npm install
cp .env.example .env
npm run seed        # creates the SQLite DB and demo data
npm run dev          # starts the API on http://localhost:5001

# 3. In a second terminal, install frontend dependencies
cd ../frontend
npm install
cp .env.example .env
npm run dev          # starts the app on http://localhost:5173
```

Open **http://localhost:5173** in your browser.

## 7. Database Setup

No separate database server is needed. `npm run seed` (inside `backend/`) creates `backend/data/sastomarket.db`, applies `src/db/schema.sql`, and inserts:
- 1 admin account, 1 customer account (see Demo Accounts below)
- 5 categories (Electronics, Fashion, Home & Kitchen, Beauty, Accessories)
- 16 sample products across all categories

Re-run `npm run seed` any time to reset the database to a clean demo state.

## 8. Environment Variable Configuration

**backend/.env** (copy from `.env.example`):

```
PORT=5001
CLIENT_URL=http://localhost:5173
JWT_SECRET=<replace with a long random string>
JWT_EXPIRES_IN=7d
DATABASE_FILE=./data/sastomarket.db

ESEWA_MERCHANT_ID=EPAYTEST
ESEWA_SECRET_KEY=8gBm/:&EnhH.1/q
ESEWA_BASE_URL=https://rc-epay.esewa.com.np/api/epay/main/v2/form
ESEWA_STATUS_CHECK_URL=https://rc.esewa.com.np/api/epay/transaction/status/
ESEWA_SUCCESS_URL=http://localhost:5001/api/payments/esewa/success
ESEWA_FAILURE_URL=http://localhost:5001/api/payments/esewa/failure
ESEWA_SIMULATION_MODE=false

# Groq shopping assistant (get a key from GroqCloud; never put this in the frontend)
GROQ_API_KEY=<your-Groq-API-key>
GROQ_MODEL=openai/gpt-oss-20b
```

**frontend/.env**:

```
VITE_API_URL=http://localhost:5001
VITE_GA_ID=
```

**Never commit real production values for `JWT_SECRET` or a real `ESEWA_SECRET_KEY` to source control.** The eSewa credentials shipped above are eSewa's own published RC/UAT **test** merchant credentials — safe to keep in a public repo, and they only work against eSewa's sandbox, never real money.

## 9. eSewa Test/Sandbox Configuration

SastoMarket implements eSewa's official **ePay v2** integration:

1. The backend builds a payment form (`amount`, `tax_amount`, `product_service_charge`, `product_delivery_charge`, `total_amount`, a unique `transaction_uuid`, `product_code`) and signs the required fields with `HMAC-SHA256` using `ESEWA_SECRET_KEY`.
2. The browser auto-submits that form as a real POST to eSewa's sandbox (`rc-epay.esewa.com.np`).
3. eSewa redirects back to `ESEWA_SUCCESS_URL` or `ESEWA_FAILURE_URL` with a base64-encoded result payload.
4. The backend **never trusts that redirect alone** — it recomputes the signature and then calls eSewa's `/transaction/status/` endpoint server-to-server to confirm the transaction is `COMPLETE` before marking the order paid and decrementing stock.

**To test against the real eSewa sandbox:** you need internet access from the machine running the backend (to reach `rc-epay.esewa.com.np`), and you can use eSewa's published test login credentials (see eSewa's own merchant integration docs) on their hosted test payment page.

**Offline classroom demo:** set `ESEWA_SIMULATION_MODE=true` in `backend/.env`. The checkout flow then shows a clearly labeled "eSewa Test / Simulation Mode" screen in the frontend where you pick "Simulate Successful Payment" or "Simulate Failed Payment" — no real network call is made, and every simulated payment is stored with `simulated: true` in the `payments.raw_response` audit column so it's never confused with a real transaction. Every other part of the order pipeline (stock deduction, order status, confirmation page) behaves identically either way.

## 10. How to Run — Backend

```bash
cd backend
npm install
npm run seed   # first time only, or to reset demo data
npm run dev    # nodemon, auto-restarts on file changes
# or: npm start
```
Runs on `http://localhost:5001`. Health check: `GET /api/health`.

## 11. How to Run — Frontend

```bash
cd frontend
npm install
npm run dev
```
Runs on `http://localhost:5173`. The Vite dev server proxies `/api/*` to the backend, so no CORS setup is needed in dev.

## 12. Demo Accounts

| Role | Email | Password |
|---|---|---|
| Customer | `customer@sastomarket.com` | `Demo@1234` |
| Admin | `admin@sastomarket.com` | `Demo@1234` |

These are demonstration accounts only, created by `npm run seed`, with a documented password — not hard-coded into application logic, and not meant for production use.

## 13. Database Schema

SQLite tables (see `backend/src/db/schema.sql` for full DDL):

`users` · `categories` · `products` · `cart` · `cart_items` · `orders` · `order_items` · `payments` · `product_views` · `reviews` · `analytics_events`

All foreign keys are enforced (`PRAGMA foreign_keys = ON`); indexes exist on the columns used for joins and lookups (`products.category_id`, `orders.user_id`, `order_items.order_id`, `payments.order_id`, etc). Category deletion is blocked at the application layer if any product still references it.

### Switching to MySQL / Postgres

Because all queries in the controllers use plain parameterized SQL (`?` placeholders via `better-sqlite3`), porting means:
1. Replace `backend/src/config/db.js` with a MySQL/Postgres driver (e.g. `mysql2` or `pg`) exposing the same `db.prepare(...).get/all/run(...)` shape, or refactor controllers to that driver's API.
2. Adjust `schema.sql` syntax (`AUTOINCREMENT` → `AUTO_INCREMENT`/`SERIAL`, `datetime('now')` → `NOW()`, etc).
3. Everything else (controllers, routes, services) is unchanged.

## 14. API Documentation

Base URL: `http://localhost:5001/api`. Protected routes require `Authorization: Bearer <token>`.

**Auth**
- `POST /auth/register` — { name, email, phone, password, confirmPassword, address }
- `POST /auth/login` — { email, password }
- `GET /auth/me` — current user (auth required)
- `PUT /auth/me` — update profile (auth required)

**Products**
- `GET /products?q=&category=&minPrice=&maxPrice=&inStock=&minRating=&sort=&page=&limit=` — catalog with search/filter/sort
- `GET /products/:slug` — details + related products + reviews
- `GET /products/featured` · `GET /products/popular` · `GET /products/recommended`
- Admin: `POST /products`, `PUT /products/:id`, `DELETE /products/:id`, `GET /products/admin/all`

**Categories**
- `GET /categories`
- Admin: `POST /categories`, `PUT /categories/:id`, `DELETE /categories/:id`

**Cart** (auth required)
- `GET /cart`, `POST /cart/items`, `PUT /cart/items/:itemId`, `DELETE /cart/items/:itemId`

**Orders** (auth required)
- `POST /orders` — checkout, creates the order from the current cart
- `GET /orders/mine`, `GET /orders/:id`, `GET /orders/number/:orderNumber`
- Admin: `GET /orders/admin/all?status=&q=`, `PUT /orders/admin/:id/status`

**Payments**
- `POST /payments/esewa/initiate` — builds the signed eSewa form for an order (auth required)
- `GET /payments/esewa/success` / `GET /payments/esewa/failure` — eSewa redirect targets
- `POST /payments/esewa/simulate` — simulation-mode stand-in for the eSewa hosted page

**Admin** (admin auth required)
- `GET /admin/dashboard`, `GET /admin/customers`, `GET /admin/payments`

**Reviews / Analytics**
- `POST /reviews` (auth required), `POST /analytics/track`

## 15. Security Mechanisms

- Passwords hashed with **bcrypt** (never stored or logged in plaintext)
- **JWT** session tokens; role (`customer`/`admin`) embedded in the DB record, not trusted from the client
- **Role-based access control** on every admin route via `requireAdmin` middleware
- All SQL uses **parameterized queries** (`better-sqlite3` prepared statements) — no string-concatenated SQL anywhere
- Server-side validation on every mutating endpoint (registration, checkout, product/category CRUD) in addition to client-side form validation
- **Rate limiting** on `/auth/register` and `/auth/login` (20 requests / 15 min / IP)
- Centralized error handler strips stack traces and internal errors from client responses
- `helmet` for standard HTTP security headers; CORS restricted to `CLIENT_URL`
- eSewa secret key lives only in backend environment variables — never sent to or embedded in frontend code
- Payment success is only ever recorded after **server-to-server verification** against eSewa's status API — the browser redirect alone is never trusted

## 16. Recommendation System Explanation

Implemented in `backend/src/services/recommendationService.js`, deliberately rule-based (no ML), and kept separate from product/order logic so it can be swapped out later:

- **Related Products** — same category, ranked by sales count, shown on product detail pages
- **Popular Products** — highest `sales_count` across the catalog
- **Featured Products** — admin-flagged (`is_featured`), for homepage curation
- **Recommended for You** — for logged-in users, looks at their most-viewed and most-purchased categories (from `product_views` and `order_items`), then surfaces top sellers from those categories, excluding items already bought; falls back to Popular Products for guests or users with no history

## 17. SEO Implementation

- SEO-friendly URLs: `/products/wireless-bluetooth-headphones` (slug-based), not `/product?id=123`
- Descriptive `<title>` and `<meta name="description">` in `index.html`
- Semantic heading hierarchy (`h1` per page, `h2`/`h3` for sections) throughout
- `alt` text on all product images
- `robots.txt` and a basic `sitemap.xml` served from both the frontend `public/` folder and the backend (`GET /robots.txt`)

## 18. Analytics Implementation

First-party event logging (`analytics_events` table) via `backend/src/services/analyticsService.js` — no third-party service required to run the app. Tracked events: `page_view`, `product_view`, `search`, `add_to_cart`, `checkout_started`, `order_success`. The frontend also forwards these to Google Analytics if `VITE_GA_ID` is set (optional, disabled by default). Admin dashboard aggregates this data into: total sales, order counts, most-viewed products, best-sellers, and registered user counts.

## 19. Project Folder Structure

```
sastomarket/
├── backend/
│   ├── src/
│   │   ├── config/db.js
│   │   ├── controllers/        # request handlers, one per resource
│   │   ├── routes/             # Express routers, one per resource
│   │   ├── middleware/         # auth, RBAC, centralized error handler
│   │   ├── services/           # esewaService, recommendationService, analyticsService
│   │   ├── db/schema.sql, seed.js
│   │   └── server.js
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/                # axios client + analytics helper
│   │   ├── context/             # AuthContext, CartContext
│   │   ├── components/          # Header, Footer, ProductCard, route guards, etc.
│   │   ├── pages/                # customer-facing pages
│   │   └── pages/admin/          # admin dashboard + CRUD pages
│   └── .env.example
└── README.md
```

Payment logic (`services/esewaService.js`) is kept fully separate from order logic (`controllers/orderController.js`); recommendation logic is kept fully separate from product logic — both per the assignment's architecture requirement.

## 20. Complete Transaction Flow (for demonstration)

1. Open the homepage → browse categories → search a product
2. Open product details → add to cart → open cart → change quantity
3. Proceed to checkout → enter shipping details → select **eSewa**
4. Complete the eSewa sandbox transaction (or simulation, if `ESEWA_SIMULATION_MODE=true`)
5. Payment is verified server-side → order confirmation page is shown
6. Order appears in **My Orders**
7. Log in as `admin@sastomarket.com` → open the admin dashboard → see the new order → update its status

This entire path works without ever manually editing the database.

## 21. Troubleshooting

| Problem | Fix |
|---|---|
| `npm run seed` fails to build `better-sqlite3` | Make sure you have build tools installed (on Windows: `npm install --global windows-build-tools`; on macOS/Linux, standard build essentials/Xcode CLT are usually enough) |
| Frontend can't reach the API | Confirm the backend is running on port 5001 and `VITE_API_URL`/the Vite proxy match |
| eSewa redirect doesn't return to the app | Confirm `ESEWA_SUCCESS_URL`/`ESEWA_FAILURE_URL` and `CLIENT_URL` in `backend/.env` match the ports you're actually running on |
| Payment stuck on "pending" | If you don't have internet access to eSewa's sandbox, set `ESEWA_SIMULATION_MODE=true` and restart the backend |
| "Too many attempts" on login | The auth rate limiter caps login/register at 20 requests per 15 minutes per IP — wait or restart the backend in dev |

## 22. Future Enhancements

- Wishlist / saved-for-later
- Multiple product images + zoom
- Coupon/discount codes
- Email notifications on order status changes
- Real-time order tracking map
- Migrate to MySQL/Postgres + Docker Compose for production deployment
- Machine-learning-based recommendations to replace/augment the rule-based engine

---

## 23. CSC370 Requirement Mapping

| CSC370 Requirement | SastoMarket Implementation |
|---|---|
| Home Page | Responsive homepage — hero, categories, featured/popular/recommended rows, "Why Choose Us", footer |
| Product Categories | 5 categories with admin CRUD and safe-delete guard |
| Product Catalog | Grid listing with search, category/price/stock/rating filters, and 5 sort modes |
| Product Details | Full detail page with images, price/discount, stock, reviews, related products |
| Search | Full-text search across name, description, and category |
| Registration | Client + server validated registration with bcrypt hashing |
| Login | JWT-based authentication, rate-limited, protected routes |
| Shopping Cart | Persistent server-side cart with stock-aware quantity controls |
| Checkout | Multi-section checkout: customer info, shipping, payment method, order summary |
| Payment Gateway | Real eSewa ePay v2 signed integration + audited simulation fallback |
| Order Processing | Full order lifecycle: pending → confirmed → processing → shipped → delivered/cancelled |
| Order Confirmation | Dedicated confirmation page with order/payment/shipping summary |
| Database | Normalized relational schema (11 tables, FKs, indexes) |
| Admin Panel | Dashboard, product/category/order CRUD, customers, payments |
| Security | bcrypt, JWT, RBAC, parameterized queries, rate limiting, centralized error handling |
| SEO | Slug-based URLs, meta tags, semantic HTML, robots.txt, sitemap.xml |
| Analytics | First-party event tracking + admin-facing aggregate stats |
| Recommendation System | Rule-based: related / popular / featured / personalized |
| Responsive Design | Mobile-first Tailwind layout with a collapsing mobile nav |

---

*Built for CSC370 — E-Commerce coursework demonstration. Not a real commercial marketplace.*
