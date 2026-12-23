# ShikkhaSetu — Multi-tenant School & College Website Platform (Bangladesh)

A static, multi-tenant web platform for schools, colleges, madrasas, and technical institutions in Bangladesh built with React, Vite, TypeScript, Tailwind CSS, and Firebase (Auth, Firestore, Storage).

## 1. Local Setup

```bash
npm install
cp .env.example .env
# Fill in your VITE_FIREBASE_* values (or use the included firebase-applet-config.json)
npm run dev
```

Demo sites (available after seeding Firestore from `/super` or in local demo mode):
- Platform directory: `/`
- Namuna High School: `/namuna-high-school`
- Namuna Degree College: `/namuna-degree-college`
- Admin panel: `/admin/namuna-high-school`
- Super admin console: `/super`

## 2. Provisioned Firebase Project

- **Project ID**: `decent-edge-9cf5x`
- **Firestore Database ID**: `ai-studio-shikkhasetubangl-24246e7d-0c03-479a-8e05-fcacc179506c`
- **Auth Domain**: `decent-edge-9cf5x.firebaseapp.com`
- **Storage Bucket**: `decent-edge-9cf5x.firebasestorage.app`
- **Bootstrapped Super Admin**: `tayebkjl@gmail.com`

> Important: When configuring Vercel or custom `.env` files, include `VITE_FIREBASE_DATABASE_ID` with the exact database ID above so the app connects to the provisioned Firestore database instead of `(default)`.

## 3. Authentication Setup (Firebase Console)

1. **Google Sign-In** is enabled automatically.
2. **Email/Password** (optional): Enable it manually under **Firebase Console → Authentication → Sign-in method → Email/Password** if you want email/password logins.
3. **Authorized Domains**: Add your Vercel production domain (and preview domains if needed) under:
   **Firebase Console → Authentication → Settings → Authorized domains**

## 4. Seed Demo Data & Super Admin

1. Visit `/super` on your deployed site.
2. Sign in with **`tayebkjl@gmail.com`** using Google Sign-In.
3. Click **"নমুনা ডেটা ফায়ারবেসে যুক্ত করুন"** in the toolbar to populate `platform_admins/tayebkjl@gmail.com` and the two demo institutions (`namuna-high-school` and `namuna-degree-college`).

To add more super admins later, create a document in Firestore:
- Collection: `platform_admins`
- Document ID: `<lowercase-email>`
- Fields: `{ role: "super_admin", active: true }`

## 5. Deploy to Vercel via GitHub

1. Push this repository to GitHub.
2. Import the repository into [Vercel](https://vercel.com).
3. Framework preset: **Vite** | Build command: `npm run build` | Output directory: `dist`.
4. `vercel.json` is pre-configured with an SPA rewrite to `/index.html`.
5. Optional: Add `VITE_FIREBASE_*` (including `VITE_FIREBASE_DATABASE_ID`) in **Vercel → Project Settings → Environment Variables** to override `firebase-applet-config.json` or point to a different Firebase project.
6. After deployment, add the generated `*.vercel.app` domain to **Firebase Console → Authentication → Settings → Authorized domains**.

## 6. Security Rules

Review and harden `firestore.rules` and `storage.rules` before broad public production rollout. You can deploy updates anytime with:

```bash
firebase deploy --only firestore:rules,firestore:indexes,storage
```

## 7. SEO & Future Custom Domains

- SPA SEO is limited by client-side rendering; prerendering/SSR can be added later if needed.
- Custom domain lookup is already wired in `src/lib/tenant.ts` (`lookupInstitutionByHost`) reading `domains/{host}` with `{ institutionId }`.
