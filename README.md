# Multi-Church Member Management System (Assessment)

A full-stack multi-tenant church management system built with Node.js/Express/MongoDB and Next.js.

---

## Quick Start

### Prerequisites

- Node.js 18+
- pnpm
- MongoDB connection string (Atlas works)

### Backend

```bash
cd server
pnpm install
pnpm add slugify
cp .env.example .env
# fill in MONGODB_URI and JWT_SECRET
pnpm dev
```

### Frontend

```bash
cd client
pnpm install
cp .env.local.example .env.local
# set NEXT_PUBLIC_API_URL=http://localhost:5000/api
pnpm dev
```

Backend → `http://localhost:5000`  
Frontend → `http://localhost:3000`  
Health check → `http://localhost:5000/api/health`

### Environment Variables

**`server/.env`**

```
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb+srv://...
JWT_SECRET=minimum-32-characters-long
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:3000
```

**`client/.env.local`**

```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

---

## Folder Structure

```
church/
├── server/                        # Express API
│   ├── config/                    # DB connection, env validation
│   ├── controllers/               # HTTP layer only — no business logic
│   ├── middleware/                 # auth, RBAC, validation, rate limiting
│   ├── models/                    # User, Church, Membership, BlacklistedToken
│   ├── routes/                    # auth, churches, members
│   ├── schemas/                   # Zod validation schemas
│   ├── services/                  # All business logic lives here
│   ├── types/                     # express.d.ts — req.user augmentation
│   └── utils/                     # ApiError, asyncHandler, response helpers
│
└── client/                        # Next.js 16 App Router
    └── src/
        ├── app/
        │   ├── (auth)/            # login, register
        │   ├── (public)/          # root redirect logic
        │   ├── church/create/     # onboarding — outside tenant routes
        │   └── [churchSlug]/      # ALL tenant pages — the core of multi-tenancy
        │       ├── layout.tsx     # resolves + validates tenant
        │       ├── dashboard/
        │       └── members/
        ├── components/            # ui, auth, church, members, layout
        ├── context/               # AuthContext, TenantContext
        ├── hooks/                 # useAuth, useTenant, useChurch, useMembers
        ├── lib/                   # axios client, query client
        ├── providers/             # QueryClient + Auth providers
        ├── schemas/               # Zod — mirrors backend rules
        └── types/                 # Shared TypeScript interfaces
```

---

## How I Answered the Assessment

### 1. Authentication

JWT stored in an `httpOnly` cookie not `localStorage`. This prevents XSS from ever reading the token. On logout, the token is written to a `BlacklistedToken` collection with a MongoDB TTL index that auto-purges it at expiry. Logout is cryptographically real, not just a cookie clear.
IN the real production app, I would replace this with refresh and access tokens.

### 2. Multi-Tenancy

The core decision was using a **three-model architecture** with a Membership join table:

```
User          Church          Membership
────          ──────          ──────────
email         name            userId
password      slug            churchId
fullName      description     role ('admin' | 'member')
```

`User` is identity, who you are. `Church` is the tenant. `Membership` is the relationship that connects them, and critically, **role lives on the relationship not on the user**. This means the same person could be an admin of one church and a member of another without any schema changes.

**URL-based tenant routing** — every church gets a slug derived from its name at creation (`redeemed-church`, `livingFaith-church`). All tenant pages live under `[churchSlug]`:

```
/redeemed-church/dashboard
/redeemed-church/members
/livingFaith-church/dashboard   ← completely isolated
```

The `[churchSlug]/layout.tsx` calls `GET /api/churches/resolve/:slug` on every mount. This endpoint confirms the slug is real and the requesting user has a Membership record for that church. If either check fails, they're redirected. This is tenant resolution done at the routing level, not derived from auth.

**Every database query is scoped by `churchId`**. There is no code path in the member service that returns data without filtering by the requesting user's church. A crafted request to another church's endpoint returns a 403.

---

## Things I Would Add with more time

**Super admin layer** — a platform-level admin who can manage all churches and their admins without being a member of any specific church. This would sit above the current Membership model as a separate role on the User document.

**`use client` in layouts** — the `[churchSlug]/layout.tsx` uses `'use client'` to run the tenant resolution hook. Ideally this would be a Server Component using Next.js middleware or `cookies()` to resolve the session server-side before the page renders, eliminating the loading spinner on every tenant navigation.

**Invite flow** — instead of admins setting temporary passwords, generate a signed invite link. The `Membership` record would have a `status: 'pending'` field, and accepting the invite would activate it. The Membership model already supports this without schema changes. This would need an email like resend setup

---
