# Student Management System (SMS)

A school portal built with **Next.js (App Router, TypeScript)**, **Firebase Authentication** (email/password), **Supabase** (database) and **Tailwind CSS** with responsive charts powered by Recharts.

## Features

### Authentication (Firebase email & password)
- Register as a **student** or **teacher**
- Login / logout
- Route guard that redirects unauthenticated users to `/login`

### Dashboard
- Role-aware sidebar (student vs teacher navigation)
- Responsive layout: slide-in sidebar on mobile, fixed sidebar on desktop

### Student
- **Attendance** — personal attendance log, rate and trend chart
- **Leave / Sick** — apply for sick/casual/other leave and track status
- **Report** — term-wise marks with totals, percentages and grades (A–F)
- **Statistics** — attendance trend, marks-by-subject chart, leave breakdown

### Teacher
- **Attendance** — pick a date and mark Present / Late / Absent per student
- **Approve Leave / Sick** — approve or reject requests with an optional note
- **Students** — searchable roster and "add student" modal
- **Statistics** — attendance trend, grade distribution, leave breakdown

## Stack

| Concern      | Tool                        |
| ------------ | --------------------------- |
| Framework    | Next.js 16 (App Router)     |
| Language     | TypeScript                  |
| Styling      | Tailwind CSS v4             |
| Auth         | Firebase Auth (email/password) |
| Database     | Supabase                    |
| Charts       | Recharts                    |

## Project structure

```
src/
├── app/
│   ├── page.tsx                    # Landing page
│   ├── login/page.tsx              # Login form
│   ├── register/page.tsx           # Register form (role selection)
│   ├── dashboard/
│   │   ├── layout.tsx              # Protected layout (sidebar + topbar)
│   │   ├── page.tsx                # Dashboard home
│   │   ├── student/                # Attendance, leave, report, statistics
│   │   └── teacher/                # Attendance, approvals, students, statistics
├── components/
│   ├── auth/AuthGuard.tsx          # Redirects unauthenticated users
│   ├── charts/                     # Recharts wrappers
│   ├── dashboard/DashboardHome.tsx # Role-aware home with quick links
│   ├── layout/                     # Sidebar, Topbar, StatCard
│   ├── student/                    # Student feature components
│   ├── teacher/                    # Teacher feature components
│   └── ui/                         # Button, Input, Select, Card, Table, ...
├── context/AuthContext.tsx         # Firebase auth state provider
└── lib/
    ├── env.ts                      # Reads NEXT_PUBLIC_* environment variables
    ├── firebase.ts                 # Firebase app + auth init
    ├── supabase.ts                 # Supabase client init
    ├── demo.ts                     # Sample data (used when not configured)
    ├── db.ts                       # Data layer (Supabase or demo fallback)
    ├── types.ts                    # Shared TypeScript types
    └── utils.ts                    # Helpers
```

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.local.example` to `.env.local` and fill in the values.

```bash
copy .env.local.example .env.local
```

### 3. Setup Firebase

1. Go to [Firebase Console](https://console.firebase.google.com) → create a project.
2. Add a **Web app** and copy the config values into `.env.local`.
3. Under **Authentication → Sign-in method**, enable **Email/Password**.

### 4. Setup Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Open **Project Settings → API** and copy the **Project URL** and **anon public key** into `.env.local`.
3. Open the **SQL Editor** and run the script in [`supabase/schema.sql`](supabase/schema.sql) to create the tables and policies.

### 5. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Demo mode

If the Firebase/Supabase keys in `.env.local` are empty, the app runs in **demo mode**:

- The login page shows one-click **"Sign in as Student"** and **"Sign in as Teacher"** buttons.
- All pages work with bundled sample data (in-memory, resets on reload).

This lets you explore the whole UI before connecting real services.

## Useful commands

```bash
npm run dev       # Start the dev server
npm run build     # Production build (type-checked)
npm run start     # Serve the production build
npm run lint      # ESLint
```
