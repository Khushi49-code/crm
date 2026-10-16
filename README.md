# Dcodes Smart CRM — Next.js + Firebase

A multi-product sales CRM (leads, employees, activities, demo scheduling,
audit trail, role-based permissions) built with **Next.js (App Router)** and
**Firebase** (Authentication + Firestore, realtime).

## Project structure
```
app/
  layout.js          Root layout, loads global styles
  page.js             Home route — mounts the CRM client component
  globals.css          Tailwind entry point
components/crm/
  CRMApp.jsx           The entire CRM ('use client' component)
lib/
  firebase.js           Firebase app/auth/firestore initialization
firestore.rules          Role-based Firestore security rules
.env.example               Firebase config keys to fill in
```

## 1. Create a Firebase project
1. Go to https://console.firebase.google.com → **Add project**.
2. **Build → Authentication → Get started → Sign-in method** → enable
   **Email/Password**.
3. **Build → Firestore Database → Create database** (production mode, pick a
   region close to you, e.g. `asia-south1` for India).
4. **Project settings → General → Your apps → Add app → Web (</>)** → copy
   the `firebaseConfig` values.

## 2. Configure environment variables
```
cp .env.example .env.local
```
Paste the values from step 1 into `.env.local`. All Next.js env vars used by
the browser must start with `NEXT_PUBLIC_` (already set up).

## 3. Deploy the security rules
```
npm install -g firebase-tools
firebase login
firebase init firestore     # point at this project, keep firestore.rules as-is
firebase deploy --only firestore:rules
```
(Or paste `firestore.rules` directly into **Firestore → Rules** in the
console and click Publish.)

## 4. Install and run
```
npm install
npm run dev
```
Open http://localhost:3000

For production:
```
npm run build
npm start
```
Deploys cleanly to **Vercel** — just import the repo and add the same
`NEXT_PUBLIC_FIREBASE_*` variables as Environment Variables in the Vercel
project settings.

## 5. Create your first login (Super Admin)
Firestore starts empty, so nobody can sign in through the app yet. Create
the first Super Admin manually, once:
1. **Authentication → Users → Add user** — enter an email + password.
2. Copy the new user's **UID**.
3. **Firestore Database → Start collection** named `employees`, with a
   document whose **Document ID is that same UID**, and fields:
   - `name` (string) — e.g. `Devendra Parmar`
   - `email` (string) — same email as the Auth user
   - `phone` (string)
   - `role` (string) — `SUPER ADMIN`
   - `status` (string) — `Active`
   - `department` (string)
4. Sign in on the login page with that email/password.

After that, use **Employees → Add Employee** inside the app to create
everyone else — it creates the Firebase Auth login and the Firestore
profile together.

## 6. Load sample data (optional)
Once signed in as Super Admin with no leads yet, a **"Load Demo Data"**
button appears on the Leads screen — it pushes the built-in sample
leads/activities/demos into Firestore.

## How things map to Firebase
| In the app         | Firebase                                                |
|----------------------|------------------------------------------------------------|
| Login / Logout          | Firebase Authentication (email/password)                  |
| Forgot password           | `sendPasswordResetEmail` — Firebase emails the reset link |
| Employees                   | `employees` collection (doc ID = Firebase Auth UID)        |
| Leads                        | `leads` collection                                         |
| Activities                    | `activities` collection                                    |
| Demos                          | `demos` collection                                          |
| Audit Trail                     | `auditLogs` collection (append-only, newest 300 shown)     |
| Lead number sequence              | `meta/counters` document, updated in a transaction          |

All screens update live via `onSnapshot` — if two people use the CRM at
once, one person's changes appear for the other immediately.

## Notes
- Deleting an employee in the app removes their **CRM profile** (instant
  access loss), but their Firebase **Auth login** still exists — remove it
  in **Authentication → Users** too if you want it fully gone.
- The free Firebase "Spark" plan is enough to run and test this app.
- `components/crm/CRMApp.jsx` is intentionally one large client component
  (it was ported from a single-file app) — it works as-is, but you're free
  to split it into smaller components under `components/crm/` later.
