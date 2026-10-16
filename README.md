# Dcodes Smart CRM

Next.js 14 (App Router) project with the Smart CRM dashboard, backed by Firebase Firestore for data storage.

## Project structure

```
dcodes-crm/
├── app/
│   ├── layout.tsx        # Root layout
│   ├── page.tsx           # Renders the CRM
│   └── globals.css        # Tailwind directives
├── components/
│   └── SmartCRM.tsx        # The full CRM app (client component)
├── lib/
│   └── firebase.ts         # Firebase app + Firestore init (reads env vars)
├── .env.local.example      # Copy to .env.local and fill in
├── package.json
└── tailwind.config.js
```

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Create a Firebase project**
   - Go to https://console.firebase.google.com and create a project.
   - In the project, add a **Web App** (</> icon) — you don't need Hosting.
   - Copy the config values it gives you (apiKey, authDomain, projectId, etc.).
   - In the left sidebar, go to **Build → Firestore Database → Create database**. Start in **test mode** for local development (tighten the rules before going to production — see below).

3. **Add your Firebase config** (optional — otherwise the app shows a paste-your-config setup screen on first run)
   ```bash
   cp .env.local.example .env.local
   ```
   Then fill in the values in `.env.local` with what you copied from Firebase.

4. **Run the dev server**
   ```bash
   npm run dev
   ```
   Open http://localhost:3000

## How the Firestore sync works

All CRM data (employees, products, leads, activities, demos, audit logs) lives in a single Firestore document: `dcodesCrm/appData`.

- On first load, if that document doesn't exist yet, the app seeds it with the starter demo data.
- Any change you make in the app (new lead, status update, new product, etc.) is written back to that document after a short debounce (600ms).
- `onSnapshot` keeps the app listening for changes in real time, so if you have the CRM open in two tabs (or two people using it), both stay in sync.
- A status badge in the header shows **Connecting… / Firebase Synced / Firebase Error** so you can tell at a glance whether the connection is working.

## Before going to production

The Firestore rules you get in "test mode" allow anyone to read/write your data. Before deploying, set proper security rules, for example (requires adding Firebase Auth and checking `request.auth`):

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /dcodesCrm/appData {
      allow read, write: if request.auth != null;
    }
  }
}
```

This project doesn't include authentication yet — it was set up for Firestore data storage only. Ask if you'd like Firebase Auth (login) added as well.

## Deploying

Works out of the box on [Vercel](https://vercel.com/): push this repo, import it in Vercel, and add the same `NEXT_PUBLIC_FIREBASE_*` environment variables in the project settings.


## Login
This app uses Firebase Authentication (Email/Password) for login. See SETUP.md for details. Firestore rules live in `firestore.rules` (logged-in users only).
