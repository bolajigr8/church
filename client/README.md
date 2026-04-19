# Frontend

Next.js 16 App Router frontend. The routing structure mirrors the tenant model, every church lives under its own URL slug.

---

## Setup

```bash
pnpm install
cp .env.local.example .env.local
pnpm dev
```

Runs on `http://localhost:3000`. Backend must be running on `http://localhost:5000`.

---

## Folder Structure

```
src/
├── app/
│   ├── (auth)/
│   │   ├── layout.tsx           # Redirects authenticated users away
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   │
│   ├── (public)/
│   │   └── page.tsx             # Root — redirects based on auth + membership state
│   │
│   ├── church/
│   │   └── create/page.tsx      # Outside [churchSlug] — user has no church yet
│   │
│   └── [churchSlug]/            # Tenant root — ALL church pages live here
│       ├── layout.tsx           # Resolves tenant, validates membership, mounts TenantContext
│       ├── dashboard/page.tsx   # Admin: overview + staff list. Member: account info
│       └── members/
│           ├── page.tsx         # Admin only — redirects members away
│           └── add/page.tsx     # Admin only — redirects members away
│
├── components/
│   ├── auth/
│   │   ├── LoginForm.tsx
│   │   └── RegisterForm.tsx
│   ├── church/
│   │   ├── ChurchInfoCard.tsx
│   │   └── CreateChurchForm.tsx
│   ├── layout/
│   │   ├── Navbar.tsx           # Links adapt to role from TenantContext
│   │   └── PageHeader.tsx
│   ├── members/
│   │   ├── AddMemberForm.tsx    # Includes temporary password field
│   │   ├── DeleteMemberButton.tsx
│   │   ├── MemberCard.tsx
│   │   └── MemberList.tsx
│   └── ui/
│       ├── Badge.tsx
│       ├── Button.tsx
│       ├── EmptyState.tsx
│       ├── FormField.tsx
│       ├── Input.tsx
│       └── Spinner.tsx
│
├── context/
│   ├── AuthContext.tsx           # Who you are — user identity + membership fields
│   └── TenantContext.tsx         # Which church + your role — scoped to [churchSlug]
│
├── hooks/
│   ├── useAuth.ts               # Consumes AuthContext
│   ├── useTenant.ts             # Consumes TenantContext
│   ├── useChurch.ts             # useResolveChurch, useCreateChurch
│   └── useMembers.ts            # useMembers, useAddMember, useDeleteMember
│
├── lib/
│   ├── api.ts                   # Axios instance + NormalizedError interceptor
│   └── queryClient.ts           # TanStack Query config
│
├── providers/
│   └── Providers.tsx            # QueryClientProvider + AuthProvider
│
├── schemas/                     # Zod — same rules as backend
│   ├── auth.schema.ts
│   ├── church.schema.ts
│   └── member.schema.ts
│
└── types/
    └── index.ts                 # User, Church, StaffMember, ApiSuccessResponse<T>
```

---

## How it Works in the Frontend

The `[churchSlug]` dynamic segment is the tenant identifier. Every church-scoped page lives under this route group. When someone navigates to `/redemmed-church/dashboard`, Next.js mounts `[churchSlug]/layout.tsx` with `churchSlug = "redemmed-church"`.

That layout immediately calls `GET /api/churches/resolve/grace-chapel`. The backend checks:

1. Does this church exist?
2. Does the requesting user have a Membership for it?

If either fails, wrong slug, not a member — the user is redirected. If it passes, `TenantProvider` mounts with the church document and the user's role, and every child page reads from it via `useTenant()`.

This means you cannot access another church's pages even by typing the URL directly.

---

## Two Contexts, Two Jobs

**`AuthContext`** — global, mounts at the root. Answers: _who are you?_

- Fetches `/api/auth/me` on mount
- Holds `user.churchSlug` for routing decisions
- `staleTime: Infinity` — only refetches when explicitly called after mutations

**`TenantContext`** — scoped to `[churchSlug]` routes only. Answers: _which church are we in and what's your role?_

- Populated by the tenant layout after `useResolveChurch` resolves
- Holds the full `Church` document and the user's `role` within it
- Every component inside `[churchSlug]/` reads this — never goes back to AuthContext for church data

Keeping them separate means AuthContext doesn't re-render when church data changes, and TenantContext can be re-mounted for a different church without touching auth state.

---

## Routing Flow

```
Visit /
  isLoading → spinner
  not authenticated → /login
  no churchSlug → /church/create
  has churchSlug → /[slug]/dashboard

Register → /church/create (always, new users never have a church)

Create church
  → backend creates Church + Membership
  → invalidate ['auth', 'me']
  → redirect to /[slug]/dashboard

Login
  → response includes user.churchSlug from /me
  → route directly to /[slug]/dashboard or /church/create

Navigate to /[slug]/dashboard
  → TenantLayout calls /api/churches/resolve/[slug]
  → valid member → TenantProvider mounts → page renders
  → not a member → /church/create

Member navigates to /[slug]/members
  → role check in useEffect → redirect to /[slug]/dashboard
  → Navbar never showed the link anyway
```

---

## Error Handling

All API errors are normalized in `lib/api.ts` before reaching any hook or component:

```ts
interface NormalizedError {
  message: string // human-readable, shown as a banner
  fieldErrors: Record<string, string> // field → message, mapped to form fields
  status: number
}
```

Form components call `setError(field, { message })` from react-hook-form on every entry in `fieldErrors`. Global errors (wrong password, conflict, 500s) render as a red banner above the form. No raw `AxiosError` ever reaches the UI layer.

---

## RBAC in the UI

Role comes from `useTenant().role` — sourced from the Membership lookup the backend does on every request.

| What                        | Admin                        | Member                  |
| --------------------------- | ---------------------------- | ----------------------- |
| Dashboard                   | Church overview + staff list | Account info only       |
| Members page                | ✓ visible                    | Redirected to dashboard |
| Add member page             | ✓ visible                    | Redirected to dashboard |
| Navbar members link         | ✓ shown                      | Hidden                  |
| Delete button on MemberCard | ✓ shown                      | Hidden                  |
| Cannot remove yourself      | ✓ guarded                    | —                       |

Backend enforces all of this independently via `requireRole('admin')` middleware. The UI guards are defense in depth.
