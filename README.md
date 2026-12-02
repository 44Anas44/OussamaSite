# Lumen Health

A bilingual clinic website with a simple admin panel backed by **MongoDB Atlas** and **Cloudinary**.

## Architecture

- **Frontend** — React + Vite + TypeScript.
- **Backend** — small Node/Express API in `server/`.
- **Content** — one `SiteContent` document stored in MongoDB Atlas.
- **Images** — uploaded through the API to Cloudinary; only the returned URLs are saved in MongoDB.
- **Public site** — reads the live MongoDB content on load and falls back to the bundled seed data if the API is unavailable.
- **Admin** — `/admin`, protected by a password stored only on the server.

`.env` is **not** edited by the admin panel. It contains secrets (`MONGODB_URI`, `CLOUDINARY_*`, `ADMIN_PASSWORD`, `JWT_SECRET`) and is configured on the host. This is required for Vercel/Render and is the safe option for OVH later.

## Local setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy the environment example:

   ```bash
   copy .env.example .env
   ```

   On macOS/Linux use `cp .env.example .env`.

3. Fill in `.env`:

   - `MONGODB_URI` — from MongoDB Atlas → Database → Connect → Drivers.
   - `MONGODB_DB` — defaults to `lumen_health`.
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` — from the Cloudinary dashboard.
   - `ADMIN_PASSWORD` — your admin password.
   - `JWT_SECRET` — a long random value, e.g. `openssl rand -hex 32`.
   - Leave `VITE_API_URL` empty locally; the Vite dev server proxies `/api` to `http://127.0.0.1:4000`.

4. Start both the API and the frontend:

   ```bash
   npm run dev
   ```

   - Site: `http://localhost:5173/`
   - Admin: `http://localhost:5173/admin`
   - API health: `http://localhost:4000/api/health`

5. Log in with `ADMIN_PASSWORD`, edit the content, then press **Save changes**.

Existing browser-local content can be moved to MongoDB from **Admin → Backup & reset → Export JSON**, then imported after logging in and saved.

### If MongoDB cannot connect locally

`GET /api/health` shows `mongodb: false` while `configured.mongodb` is `true`. If the server log mentions `querySrv ECONNREFUSED`, the local DNS resolver is refusing the SRV lookup that Atlas `mongodb+srv://` URIs need. The API retries such lookups through `1.1.1.1` and `8.8.8.8` automatically; restart `npm run dev` after changing `.env`.

## Admin panel

- **General & contact** — clinic identity, logo, hero image, contact details, stats and social links.
- **Locations** — addresses, opening hours, service assignments and location photos.
- **Services** — names, descriptions, prices, durations, icons and inclusions.
- **Team** — practitioners, languages, services, locations and profile photos.
- **Products** — categories, products, pricing, featured status, per-location stock, specs and reviews.
- **Orders** — pickup orders, customer details, status changes and CSV export.
- **Copy & social proof** — English/French homepage copy, journey steps, testimonials, FAQs and booking slots.
- **Backup & reset** — JSON export/import, reload from MongoDB and restore demo data.

Images support a URL or an upload from your computer. Uploads require a logged-in admin session and go to Cloudinary.

## Orders

Shop orders are stored in their own MongoDB collection (`orders` by default) and are separate from the editable site content.

- Visitors choose a pickup location, enter their name, email and phone, and submit the cart. The API recalculates every price and validates stock against the published catalogue, so client-side prices cannot be changed.
- New orders start as **Pending**. Admins move them to **Ready**, then **Completed**, or cancel them. Each status change is timestamped.
- The **Admin → Orders** panel supports status filters, search by reference/name/email/phone, pagination, order details and CSV export.
- Orders contain personal data, so the listing and status APIs require the admin login cookie. The browser never stores orders in local mode.
- The catalogue must be saved to MongoDB at least once (**Save changes**) before the API can accept orders; otherwise checkout returns a “shop not ready” message.

Endpoints:

- `POST /api/orders` — public checkout. Recalculates prices and validates stock.
- `GET /api/orders` — admin list with `status`, `q`, `limit` and `offset` query parameters.
- `PATCH /api/orders/:id` — admin status change (`pending`, `ready`, `completed`, `cancelled`).
- `DELETE /api/orders/:id` — admin deletion.

The `orders` collection and its indexes are created automatically. Set `MONGODB_ORDERS_COLLECTION` only if you want a different collection name.

There is no online payment: customers pay at pickup, as before. The old simulated reservation flow on product pages now adds the item to the real cart instead of generating a fake reference.

## MongoDB Atlas

1. Create a free cluster and a database user.
2. Allow access from your API host. For Render, add `0.0.0.0/0` or Render’s outbound IPs in **Network Access**.
3. Copy the connection string into `MONGODB_URI`.
4. The API creates the `site_content` collection on the first save and the `orders` collection on the first order.

## Cloudinary

1. Create a Cloudinary account.
2. Copy the cloud name, API key and API secret into `.env`.
3. Uploads use the server-side SDK, so the API secret is never sent to the browser.

## Deployment

For a step-by-step first deployment, see [`DEPLOYMENT-CHECKLIST.md`](DEPLOYMENT-CHECKLIST.md).

### Backend on Render

Create a **Web Service** from this repository:

- Runtime: Node
- Build command: `npm install`
- Start command: `npm start`
- Environment variables:

  ```text
  MONGODB_URI=...
  MONGODB_DB=oussama
  MONGODB_COLLECTION=site_content
  MONGODB_ORDERS_COLLECTION=orders
  CLOUDINARY_CLOUD_NAME=...
  CLOUDINARY_API_KEY=...
  CLOUDINARY_API_SECRET=...
  CLOUDINARY_FOLDER=oussama
  ADMIN_PASSWORD=...
  JWT_SECRET=...
  CLIENT_URL=https://your-site.vercel.app
  COOKIE_SAME_SITE=none
  ```

Use the **same `MONGODB_DB` value as your local `.env`** (this project uses `oussama`). Pointing Render at a different database makes the deployed site fall back to the bundled demo content and hide your saved catalogue and orders.

`CLIENT_URL` must be the exact Vercel URL, with no trailing slash. You will not know it until Vercel is deployed, so set a placeholder first and update it afterwards. `COOKIE_SAME_SITE=none` makes the login cookie work cross-site between Vercel and Render; secure cookies are forced on automatically. If the free Render instance sleeps, the first request can take a little longer.

> Cross-site cookies can be blocked by Safari and by some privacy modes in Firefox. If the admin login does not stick, use Chrome or a normal Firefox window. The later OVH setup serves the API and site from one origin, which removes this limitation.

### Frontend on Vercel

- Framework preset: **Vite**
- Build command: `npm run build`
- Output directory: `dist`
- Environment variable:

  ```text
  VITE_API_URL=https://your-api.onrender.com
  ```

`vercel.json` contains the SPA rewrite so `/admin` and the other client routes work on refresh.

### Later on OVH

The same Express server can serve the built frontend and the API from one origin:

```bash
npm run build
npm start
```

Set `CLIENT_URL=https://your-domain.com`, leave `VITE_API_URL` empty during the build, and keep `COOKIE_SAME_SITE=lax`. No `.env` editing happens at runtime; change host environment variables and restart/redeploy.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Runs the API and Vite together |
| `npm run dev:api` | Runs only the API with `node --watch` |
| `npm run dev:web` | Runs only Vite |
| `npm run build` | Builds the frontend into `dist/` |
| `npm start` | Starts the API; also serves `dist/` if present |
| `npm run check` | TypeScript check |

## Security notes

- Admin endpoints require a signed, HTTP-only cookie.
- Login attempts are rate-limited.
- Cloudinary and MongoDB credentials never reach the browser.
- The admin password lives in the host environment, not in the database or source code.
- Use a long, unique `ADMIN_PASSWORD` and `JWT_SECRET`.
