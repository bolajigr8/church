# Backend

Express/MongoDB REST API with JWT authentication, Membership-based multi-tenancy, and role-based access control.

---

## Setup

```bash
pnpm install
pnpm add slugify
cp .env.example .env
pnpm dev
```

---

## Folder Structure

```
server/
├── config/
│   ├── database.ts          # Mongoose connection with retry + graceful shutdown
│   └── env.ts               # Zod-validated env vars — crash early with clear errors
│
├── controllers/             # HTTP layer only — extract input, call service, send response
│   ├── auth.controller.ts
│   ├── church.controller.ts
│   └── member.controller.ts
│
├── middleware/
│   ├── auth.middleware.ts   # JWT verify → User lookup → Membership lookup → req.user
│   ├── error.middleware.ts  # Catches everything: ApiError, Mongoose errors, JWT errors
│   ├── rateLimiter.middleware.ts
│   ├── rbac.middleware.ts   # requireRole(), requireChurch()
│   └── validate.middleware.ts  # Zod schema validation on req.body
│
├── models/
│   ├── BlacklistedToken.ts  # TTL-indexed — auto-purges at token expiry
│   ├── Church.ts            # Tenant — name, slug, description, createdBy
│   ├── Membership.ts        # Join table — userId, churchId, role
│   └── User.ts              # Identity only — no role, no churchId
│
├── routes/
│   ├── auth.routes.ts
│   ├── church.routes.ts     # includes /resolve/:slug for tenant validation
│   └── member.routes.ts
│
├── schemas/                 # Zod — single source of validation truth
│   ├── auth.schema.ts
│   ├── church.schema.ts
│   └── member.schema.ts     # addStaffMemberSchema includes temporaryPassword
│
├── services/                # All business logic — controllers call nothing else
│   ├── auth.service.ts
│   ├── church.service.ts    # slug generation, Membership creation on church create
│   ├── member.service.ts    # creates User + Membership, not a bare data record
│   └── token.service.ts     # sign, verify, blacklist, extract
│
├── types/
│   └── express.d.ts         # req.user: { id, email, role, churchId, churchSlug }
│
├── utils/
│   ├── ApiError.ts          # Operational errors with status codes + factory methods
│   ├── asyncHandler.ts      # Wraps async controllers — no try/catch boilerplate
│   └── response.ts          # sendSuccess / sendError — consistent envelope shape
│
├── app.ts                   # Express setup — middleware stack, routes, error handler
└── server.ts                # Entry point — DB connect, HTTP listen, graceful shutdown
```

---

## Data Model

```
User                    Church                  Membership
────────────────        ──────────────────      ─────────────────────
_id                     _id                     _id
fullName                name                    userId      → User
email (unique)          slug (unique)           churchId    → Church
password (bcrypt)       description             role        (admin | member)
createdAt               createdBy   → User      createdAt
updatedAt               createdAt
                        updatedAt

BlacklistedToken
────────────────────────
token
expires (TTL index → auto-delete)
```

---

## Authentication Flow

```
POST /api/auth/login
  → verify password
  → sign JWT { id, email } — identity only, no mutable claims
  → set httpOnly cookie

Every protected request:
  → extract token from cookie
  → check BlacklistedToken collection
  → verify JWT signature → get { id, email }
  → UserModel.findById(id)
  → MembershipModel.findOne({ userId }).populate('churchId', 'slug')
  → attach { id, email, role, churchId, churchSlug } to req.user
```

Role and churchSlug come from a live DB lookup, never from the token. This means creating a church, gaining admin status, doesn't require a new token.

---

## API Reference

| Method | Path                        | Auth | Role          | Description                                   |
| ------ | --------------------------- | ---- | ------------- | --------------------------------------------- |
| POST   | /api/auth/register          | —    | —             | Create account                                |
| POST   | /api/auth/login             | —    | —             | Login, set cookie                             |
| POST   | /api/auth/logout            | ✓    | any           | Blacklist token, clear cookie                 |
| GET    | /api/auth/me                | ✓    | any           | Current user + membership context             |
| POST   | /api/churches               | ✓    | no church yet | Create church, become admin                   |
| GET    | /api/churches/me            | ✓    | any           | Your church                                   |
| GET    | /api/churches/resolve/:slug | ✓    | any           | Tenant validation — used by frontend layout   |
| GET    | /api/members                | ✓    | admin         | List all staff members                        |
| POST   | /api/members                | ✓    | admin         | Add staff member (creates User + Membership)  |
| GET    | /api/members/:id            | ✓    | admin         | Single staff member                           |
| DELETE | /api/members/:id            | ✓    | admin         | Remove staff (deletes Membership, keeps User) |
| GET    | /api/health                 | —    | —             | DB status, uptime                             |

---

## Key Decisions

**`BlacklistedToken` with TTL index** — logout is real. The token is dead server-side immediately. MongoDB's background TTL process deletes the record at exactly the moment the token would have expired anyway, the collection stays lean with zero maintenance. In a real production app would replace this with refresh or access tokens

**Slug generation** — `slugify(name)` derives the URL identifier from the church name at creation. If the base slug is taken, a 4-char hex suffix is appended (`redemmed-church-3f2a`). Slug never changes after creation stable URLs.

**Error handler catches everything** — Mongoose validation errors, duplicate key errors, CastErrors (invalid ObjectId), JWT errors, and unknown errors all route through `error.middleware.ts` with appropriate status codes and consistent response shapes.
