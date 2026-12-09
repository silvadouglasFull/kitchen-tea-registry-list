# Task 006 — PoC User Interface & End-to-End Flow

**Project:** Kitchen Tea Gift Registry (PoC)
**Date completed:** 2026-11-28
**References:** `ADR-001`, `ADR-002`, `ADR-004`, `ADR-008`, `ADR-012`, `SPEC-001`, `SPEC-004`, `SPEC-008`, `SPEC-010`, `SPEC-011`, `SPEC-012`

---

## Objective

Implement the essential PoC screens and end-to-end flows connecting authentication, organizer profile, gift registry management, registry item management, and the public guest view — using physical `.tsx` components built with React Hook Form, `zodResolver`, `shadcn/ui`, and Tailwind CSS, consuming Server Actions via the standardised `{ success, error?, data? }` envelope.

---

## What was done

### Step 1: Root layout and session provider

Updated `src/app/layout.tsx` to wrap the application in `Providers`, which renders `SessionProvider` from `next-auth/react`. This enables `useSession()` and `signOut()` in client components throughout the app.

Created `src/app/providers.tsx`:
- `"use client"` wrapper component
- Renders `<SessionProvider>` from `next-auth/react` around `{children}`

### Step 2: Landing page

Rewrote `src/app/page.tsx`:
- Server Component with `export const dynamic = "force-dynamic"`
- Calls `getAuthenticatedUser()` and redirects to `/dashboard` when a session exists
- Renders a landing hero with title, description, and a "Get started" link to `/auth/sign-in` for unauthenticated visitors

### Step 3: Sign-in page

Created `src/app/auth/sign-in/page.tsx`:
- Server Component with `export const dynamic = "force-dynamic"`
- Calls `getAuthenticatedUser()` and redirects to `/dashboard` when already signed in
- Renders a centred card containing `SignInButton`

Created `src/app/auth/sign-in/sign-in-button.tsx`:
- `"use client"` component
- Single button that calls `signIn("google", { callbackUrl: "/dashboard" })` from `next-auth/react`
- Renders the Google G logo inline as an SVG

### Step 4: Dashboard layout and navigation

Created `src/app/dashboard/layout.tsx`:
- Server Component with `export const dynamic = "force-dynamic"`
- Calls `getAuthenticatedUser()` and redirects to `/auth/sign-in` when no session exists
- Fetches `publicUrl` from `userProfileService.findPublicUrlByUserId` and passes it to `DashboardNav`
- Wraps all dashboard pages in a consistent shell

Created `src/app/dashboard/dashboard-nav.tsx`:
- `"use client"` component
- Sticky top navigation bar with the application name, a "My registries" link, an avatar link to `/dashboard/profile`, and a "Sign out" button
- Avatar displays the profile photo when present; falls back to the first initial of the user's name

### Step 5: Organizer dashboard — registry list

Created `src/app/dashboard/page.tsx`:
- Server Component with `export const dynamic = "force-dynamic"`
- Fetches registries via `registryService.listByUserId`
- Shows an empty-state message with a "Create your first registry" link when no registries exist
- Renders `RegistryCard` for each registry in a responsive grid

Created `src/app/dashboard/registry-card.tsx`:
- `"use client"` component
- Displays `title`, `description` (clamped to two lines), `createdAt`, and `expirationAt`
- **Manage** button links to the registry detail page
- **Share** button calls `getRegistryShareSlugAction` on first click, constructs the full guest URL (`/r/<slug>`), and copies it to the clipboard; the slug is never shown in the list view, only retrieved on explicit user action (`SPEC-012`)
- **Delete** button calls `deleteRegistryAction` with a confirmation prompt, then calls `router.refresh()`

### Step 6: Create registry page and form

Created `src/app/dashboard/registries/new/page.tsx`:
- Server Component; renders the `RegistryForm` in create mode

Created `src/modules/registry/presentation/components/registry-form.tsx`:
- Two internally separate `useForm` instances to maintain correct TypeScript generics: `CreateRegistryForm` (uses `createRegistrySchema`) and `EditRegistryForm` (uses `updateRegistrySchema`), exposed through a single `RegistryForm` dispatcher component
- Fields: `title` (required), `description` (optional textarea), `expirationAt` (optional `datetime-local` input)
- **`datetime-local` handling:** The field stores the raw browser value in `"YYYY-MM-DDTHH:mm"` format; `isoToDatetimeLocal()` converts a stored ISO string to this format for the edit form default value; `datetimeLocalToIso()` converts back to a full ISO 8601 string only at submit time before calling the Server Action. The Zod schemas use `z.string().datetime({ local: true })` to accept the timezone-free format and prevent false validation errors on blur.
- Server errors surfaced via a `role="alert"` paragraph
- Cancel button calls `router.back()`

### Step 7: Registry detail page — item management

Created `src/app/dashboard/registries/[id]/page.tsx`:
- Server Component with `export const dynamic = "force-dynamic"`
- Verifies organizer ownership by checking the returned list from `registryService.listByUserId`; calls `notFound()` on mismatch
- Fetches items via `registryItemService.listInternalByRegistryId` (returns `RegistryItemInternal[]` including `id`, needed for mutations)
- Renders the registry header, `AddItemForm`, and `ItemList`

Created `src/app/dashboard/registries/[id]/add-item-form.tsx`:
- `"use client"` component using `createRegistryItemSchema` with `zodResolver`
- Fields: `name` (required), `notes` (optional), `shopUrl` (optional URL), `photo` (optional file input)
- Reads the file input from the DOM by `id` inside `onSubmit` to avoid the `react-hooks/refs` lint error (refs must not be accessed during render)
- Builds a `FormData` and calls `createRegistryItemAction`; resets the form and clears the file input on success; calls `router.refresh()`

Created `src/app/dashboard/registries/[id]/item-list.tsx`:
- `"use client"` component receiving `RegistryItemInternal[]`
- Renders each item as an `ItemRow` with product image (when present), name, notes, shop link, and creation date
- **Edit** button switches the row to inline edit mode via `ItemEditForm`
- **Delete** button calls `deleteRegistryItemAction(item.id)` with a confirmation prompt

Created `src/app/dashboard/registries/[id]/item-edit-form.tsx`:
- `"use client"` component using `updateRegistryItemSchema` with `zodResolver`
- Pre-populates fields from the existing `RegistryItemInternal`
- Reads the replacement photo from the DOM by `id` inside `onSubmit`
- Shows the current photo thumbnail with a "Remove photo" button that calls `deleteRegistryItemPhotoAction(item.id)`
- Calls `updateRegistryItemAction` via `FormData`; fires `onSaved()` callback on success, `onCancel()` on cancel

### Step 8: Edit registry page

Created `src/app/dashboard/registries/[id]/edit/page.tsx`:
- Server Component with `export const dynamic = "force-dynamic"`
- Verifies ownership, then renders `RegistryForm` in edit mode with existing values as default values

### Step 9: Profile page — photo management

Created `src/app/dashboard/profile/page.tsx`:
- Server Component with `export const dynamic = "force-dynamic"`
- Shows the organizer's name, email, and current profile photo (or initial fallback)
- Renders `ProfilePhotoForm`

Created `src/app/dashboard/profile/profile-photo-form.tsx`:
- `"use client"` component with upload and delete sections
- Upload: reads the selected file, builds `FormData`, calls `updateUserProfilePhotoAction`; calls `router.refresh()` on success
- Delete: calls `deleteUserProfilePhotoAction` with a confirmation prompt; calls `router.refresh()` on success
- Both operations surface success/error messages inline without page navigation

### Step 10: Public guest registry view

Created `src/app/r/[slug]/page.tsx`:
- Server Component with `export const dynamic = "force-dynamic"`
- Calls `registryService.getPublicBySlug(slug)` which filters soft-deleted and expired registries; returns `notFound()` when absent
- Resolves the registry `id` from the slug via a direct DB query in order to call `registryItemService.listPublicByRegistryId` (no ownership check required)
- Guest projection: displays only `title`, `description`, `createdAt`, `organizerName`, and active items — no internal ids, no audit fields (`SPEC-012`)
- Each item shows name, notes, an optional shop link, and an optional product photo
- `generateMetadata` sets the page title to the registry title

### Step 11: Infrastructure and bug fixes

**`next.config.ts`:** Removed `cacheComponents: true` and `partialPrefetching: true`. These experimental Next.js 16 flags require all routes to be statically prerenderable and are incompatible with `export const dynamic = "force-dynamic"`. Removing them unblocked all session-aware pages.

**`export const dynamic = "force-dynamic"`** added to every Server Component page that calls `getServerSession` or the database directly:
- `src/app/page.tsx`
- `src/app/auth/sign-in/page.tsx`
- `src/app/dashboard/layout.tsx`
- `src/app/dashboard/page.tsx`
- `src/app/dashboard/profile/page.tsx`
- `src/app/dashboard/registries/[id]/page.tsx`
- `src/app/dashboard/registries/[id]/edit/page.tsx`
- `src/app/r/[slug]/page.tsx`

**`src/shared/database/connections/primary.ts`:** Fixed the pre-existing Task 003 runtime error. `drizzle-orm v1-rc` dropped support for passing a `pg.Pool` instance directly to `drizzle()`; it now accepts a connection string. The `Pool` was being passed silently, causing the internal driver to receive `undefined` as the password, which the PostgreSQL SCRAM-SHA-256 handshake rejected with `client password must be a string`. Fixed by passing `DATABASE_URL` directly as a string.

**`src/lib/auth.ts`:** Added `console.error` logging to the `signIn` callback's catch block so database or service failures surface in the terminal instead of silently returning `AccessDenied`.

**`create-registry.schema.ts` and `update-registry.schema.ts`:** Changed `z.string().datetime()` to `z.string().datetime({ local: true })` so the schemas accept the `"YYYY-MM-DDTHH:mm"` format produced by `<input type="datetime-local">` without raising a validation error.

**`src/modules/registry-item/infrastructure/repositories/registry-item-repository.ts`:** Added `listInternalByRegistryId` — returns `RegistryItemInternal[]` (full shape including `id`) for the organizer dashboard where item mutations require the item id.

**`src/modules/registry-item/application/services/registry-item-service.ts`:** Added `listInternalByRegistryId` — verifies registry ownership, then delegates to the repository.

---

## Key files created or modified

```
src/app/layout.tsx                                               Wraps app in Providers (SessionProvider)
src/app/providers.tsx                                            "use client" SessionProvider wrapper
src/app/page.tsx                                                 Landing page; redirects to /dashboard if signed in
src/app/auth/sign-in/page.tsx                                    Sign-in page; redirects if already authenticated
src/app/auth/sign-in/sign-in-button.tsx                          "use client" Google sign-in button
src/app/dashboard/layout.tsx                                     Protected layout; redirects unauthenticated users
src/app/dashboard/dashboard-nav.tsx                              Sticky nav with avatar, links, and sign-out
src/app/dashboard/page.tsx                                       Organizer registry list dashboard
src/app/dashboard/registry-card.tsx                              Registry card with share/delete/manage actions
src/app/dashboard/registries/new/page.tsx                        Create registry page
src/app/dashboard/registries/[id]/page.tsx                       Registry detail with item list and add-item form
src/app/dashboard/registries/[id]/add-item-form.tsx              Add item form (FormData, optional photo upload)
src/app/dashboard/registries/[id]/item-list.tsx                  Organizer item list using RegistryItemInternal
src/app/dashboard/registries/[id]/item-edit-form.tsx             Inline item edit with photo replace/remove
src/app/dashboard/registries/[id]/edit/page.tsx                  Edit registry page
src/app/dashboard/profile/page.tsx                               Profile page with avatar and user info
src/app/dashboard/profile/profile-photo-form.tsx                 Profile photo upload and delete form
src/app/r/[slug]/page.tsx                                        Public guest registry view (no auth required)

src/modules/registry/presentation/components/registry-form.tsx  Create/edit registry form with datetime-local fix
src/modules/registry/application/schemas/create-registry.schema.ts   datetime({ local: true }) fix
src/modules/registry/application/schemas/update-registry.schema.ts   datetime({ local: true }) fix

src/modules/registry-item/infrastructure/repositories/registry-item-repository.ts  Added listInternalByRegistryId
src/modules/registry-item/application/services/registry-item-service.ts            Added listInternalByRegistryId

src/shared/database/connections/primary.ts                       Fixed drizzle-orm v1-rc API (string not Pool)
src/lib/auth.ts                                                  Added error logging to signIn callback
next.config.ts                                                   Removed cacheComponents + partialPrefetching
```

---

## Acceptance criteria

| Criterion | Status |
| :--- | :--- |
| Organizer can sign in with Google OAuth 2.0 and is redirected to `/dashboard` | ✅ |
| Unauthenticated users are redirected to `/auth/sign-in` from all protected routes | ✅ |
| Dashboard displays logged-in user name and profile photo (or initial fallback) in the nav | ✅ |
| Organizer can upload, replace, and remove their profile photo via `updateUserProfilePhotoAction` / `deleteUserProfilePhotoAction` | ✅ |
| Organizer can create registries; `title`, `description`, and optional event date are validated before submission | ✅ |
| `datetime-local` input retains its value on blur and converts to ISO 8601 only at submit time | ✅ |
| Organizer dashboard lists registries with `title`, `description`, `createdAt`, and `expirationAt`; slug is never shown in the list | ✅ |
| "Share" action retrieves and copies the guest URL to the clipboard; slug revealed only on explicit click | ✅ |
| Organizer can edit and soft-delete their own registries | ✅ |
| Organizer can add items (name, notes, shop URL, optional photo) to a registry | ✅ |
| Organizer can edit item fields and replace or remove the item photo inline | ✅ |
| Organizer can soft-delete items; R2 object is cleaned up by the service layer | ✅ |
| Item views in the organizer dashboard use `RegistryItemInternal` (includes `id`) to enable mutations | ✅ |
| Public guest route `/r/[slug]` displays `title`, `description`, `createdAt`, `organizerName`, and active items without requiring login | ✅ |
| Soft-deleted and expired registries return `notFound()` on the public route | ✅ |
| Guest item view omits `id`, `registryId`, `userId`, `deletedAt`, and `updatedAt` | ✅ |
| All Server Action responses (`{ success, error?, data? }`) are surfaced to the UI with user-friendly messages | ✅ |
| Forms are physical `.tsx` components using React Hook Form, `zodResolver`, `shadcn/ui`, and Tailwind CSS | ✅ |
| `export const dynamic = "force-dynamic"` added to all session- and database-dependent pages | ✅ |
| `cacheComponents` and `partialPrefetching` experimental flags removed from `next.config.ts` | ✅ |
| Database connection fixed: `drizzle-orm v1-rc` now receives a connection string instead of a `pg.Pool` | ✅ |
| `npm run lint` passes with zero errors or warnings | ✅ |
| `npm run build` compiles with zero TypeScript errors | ✅ |
