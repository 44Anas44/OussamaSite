# Deployment checklist — Vercel + Render

Follow the steps in this order. The backend must exist before the frontend can be built, and the backend needs the frontend URL before admin login works.

```
GitHub  →  Render (API)  →  Vercel (site)  →  update Render CLIENT_URL  →  test
```

Do not commit `.env`. Secrets are entered only in the Render dashboard.

## 0. Before you start

- GitHub account signed in to GitHub Desktop.
- Render account (free).
- Vercel account (free).
- The local `.env` file open in a text editor so you can copy values.

## 1. Publish the code to GitHub (GitHub Desktop)

1. Open **GitHub Desktop**.
2. **File → Add local repository…**
3. Choose `C:\Users\anas4\Documents\Default Project\lumen-health`.
4. Click **Publish repository** in the top bar.
5. Name: `lumen-health`. Keep **Keep this code private** checked if you prefer.
6. Click **Publish repository**.

The local repo already has the first commit, so nothing else is needed.

## 2. Create the API on Render

1. Sign up at <https://render.com> with **GitHub**.
2. **New + → Blueprint**.
3. Connect GitHub and choose the `lumen-health` repository.
4. Render reads `render.yaml`. Give the service a name if asked, then click **Apply**.
5. When prompted, paste these values from your local `.env`:

   | Key | Value |
   | --- | --- |
   | `MONGODB_URI` | from `.env` |
   | `CLOUDINARY_CLOUD_NAME` | from `.env` |
   | `CLOUDINARY_API_KEY` | from `.env` |
   | `CLOUDINARY_API_SECRET` | from `.env` |
   | `ADMIN_PASSWORD` | from `.env` |
   | `JWT_SECRET` | from `.env` |
   | `CLIENT_URL` | temporary placeholder: `https://placeholder.vercel.app` |

6. These are already fixed by `render.yaml` and should not be changed:

   ```text
   MONGODB_DB=oussama
   MONGODB_COLLECTION=site_content
   MONGODB_ORDERS_COLLECTION=orders
   CLOUDINARY_FOLDER=oussama
   COOKIE_SAME_SITE=none
   ```

7. Wait for the service to show **Live**. Copy its URL, for example:

   ```text
   https://lumen-health-api.onrender.com
   ```

   The real URL may have a random suffix; use the one Render shows.

8. Open `https://YOUR-RENDER-URL/api/health`. You should see:

   ```json
   { "ok": true, "mongodb": true, "cloudinary": true, "adminAuth": true, ... }
   ```

   If `mongodb` is `false`, fix Atlas access before continuing (next step).

## 3. Allow Render to reach MongoDB Atlas

1. In MongoDB Atlas, open **Network Access**.
2. Add IP address `0.0.0.0/0` (allow from anywhere) if it is not already there.
3. Wait for the status to become active, then reload the Render health URL.

## 4. Create the site on Vercel

1. Sign up at <https://vercel.com> with **GitHub**.
2. **Add New… → Project**, import the `lumen-health` repository.
3. Settings:
   - Framework preset: **Vite** (auto-detected)
   - Root directory: `./`
   - Build command: `npm run build`
   - Output directory: `dist`
4. Add an environment variable **before** deploying:

   ```text
   VITE_API_URL=https://YOUR-RENDER-URL
   ```

   No trailing slash. Apply it to Production (and Preview if you want preview builds to work).

5. Click **Deploy** and wait for the build to finish.
6. Copy the production URL, for example `https://lumen-health.vercel.app`.

## 5. Point Render at Vercel

1. Render dashboard → your service → **Environment**.
2. Change `CLIENT_URL` to the exact Vercel URL, with no trailing slash.
3. Save. Render redeploys automatically.

This step is required for the admin login cookie and CORS.

## 6. Test the deployment

Open the Vercel URL and check, in this order:

- [ ] Home page shows your real content, not the bundled demo content.
- [ ] `/admin` loads the login screen.
- [ ] Logging in with `ADMIN_PASSWORD` succeeds and the session survives a page refresh.
- [ ] Change a small text value → **Save changes** → reload in a private window; the change is there.
- [ ] Upload an image in the admin; the preview appears and the saved URL is on `res.cloudinary.com`.
- [ ] Add a product to the cart, choose a pickup location, enter details, submit; a `RSV-…` reference appears.
- [ ] **Admin → Orders** shows that order.
- [ ] Change its status, then export CSV.
- [ ] Create a test order and delete it afterwards if you do not want it in the real list.

## Troubleshooting

| Symptom | Likely fix |
| --- | --- |
| Site shows demo content | `VITE_API_URL` is missing or wrong on Vercel. Fix it, then **Redeploy** (env changes need a new build). |
| `/api/health` shows `mongodb: false` | Atlas Network Access does not allow Render. Add `0.0.0.0/0`, then reload. |
| Login says CORS / origin not allowed | `CLIENT_URL` on Render must exactly match the Vercel origin, including `https://` and without a trailing `/`. |
| Login succeeds but the session disappears | Use Chrome or normal Firefox. Safari blocks cross-site cookies. `COOKIE_SAME_SITE` must be `none`. |
| Upload returns 503 | One of the three `CLOUDINARY_*` variables is missing on Render. |
| Checkout says the shop is not ready | Open **Admin**, press **Save changes** once so the catalogue is published to MongoDB. |
| First request takes ~30–60 s | Normal on Render's free plan; the service sleeps when idle. |
| Orders are empty in admin | You are logged out, or the API is pointed at a different `MONGODB_DB`. |

## Later: OVH

When you move to OVH, build and run on one server:

```bash
npm run build
npm start
```

Set `CLIENT_URL=https://your-domain.com`, leave `VITE_API_URL` empty at build time, and use `COOKIE_SAME_SITE=lax`. This removes the cross-site cookie limitation entirely.
