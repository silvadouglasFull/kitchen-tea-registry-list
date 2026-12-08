# Task 004 — Authentication & User Profile Photo Module

**Project:** Kitchen Tea Gift Registry (PoC)
**Date completed:** 2026-11-27
**References:** `ADR-002`, `ADR-004`, `ADR-005`, `ADR-009`, `ADR-010`, `ADR-012`, `SPEC-004`, `SPEC-009`, `SPEC-010`, `SPEC-012`

---

## Objective

Implement Google OAuth 2.0 social authentication (login, callback, and logout) linked to the `users` and `authAccounts` tables, and build the `user-profile` module with strictly four repository/service operations, integrated with the storage module for R2/Garage object lifecycle management.

---

## What was done

### Part A — Google OAuth 2.0 Authentication

#### Step 1: Authentication module Zod schemas

Created pure Zod schemas following `docs/templates/zod-schema-template.md` and `ADR-002` naming conventions.

**Application input schemas:**

- `src/modules/authentication/application/schemas/create-user.schema.ts`
  - `createUserSchema` — `name` (string, max 255) + `email` (valid email, max 255)
  - `CreateUserInput` (inferred type)

- `src/modules/authentication/application/schemas/create-auth-account.schema.ts`
  - `createAuthAccountSchema` — `userId` (UUID) + `provider` (string, max 50) + `providerUserId` (string, max 255)
  - `CreateAuthAccountInput` (inferred type)

**Domain output schemas:**

- `src/modules/authentication/domain/schemas/user.schema.ts`
  - `userSchema` — extends `createUserSchema` with `id` (UUID) + `createdAt` (datetime)
  - `User` (inferred type)

- `src/modules/authentication/domain/schemas/auth-account.schema.ts`
  - `authAccountSchema` — extends `createAuthAccountSchema` with `id` (UUID) + `createdAt` (datetime)
  - `AuthAccount` (inferred type)

#### Step 2: Authentication repositories

Created `src/modules/authentication/infrastructure/repositories/`:

- **`user-repository.ts`** — two operations:
  - `findByEmail(email)` — queries `users` table with lowercase email normalisation; returns `User | null`.
  - `create(input)` — inserts a new user record; returns `User`.

- **`auth-account-repository.ts`** — two operations:
  - `findByProviderUserId(provider, providerUserId)` — queries `authAccounts` with the composite `(provider, providerUserId)` lookup; returns `AuthAccount | null`.
  - `create(input)` — inserts a new federated account link; returns `AuthAccount`.

Both repositories import `db` from `@/shared/database` and return domain-shaped objects (no Drizzle internals exposed beyond the layer).

#### Step 3: Authentication service

Created `src/modules/authentication/application/services/authentication-service.ts`:

- `resolveOrCreateGoogleUser(params: GoogleSignInParams)` — called once per OAuth callback:
  1. Looks up the auth account by `("google", providerUserId)`.
  2. If found, resolves and returns the linked user by email.
  3. If not found, finds or creates the core user record by email, creates the `authAccounts` link, then seeds an initial `userProfiles` row using the Google avatar URL (`storageProvider: "google-login"`) when the avatar is present and no active profile photo record exists yet.

#### Step 4: NextAuth v4 configuration

Created `src/lib/auth.ts` as the centralised NextAuth configuration:

- `authOptions` typed as `NextAuthOptions`; Google provider reads `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET`; secret reads `AUTH_SECRET`.
- **`signIn` callback** — calls `authenticationService.resolveOrCreateGoogleUser`; returns `false` on any error without leaking details to the browser.
- **`jwt` callback** — on first sign-in embeds the application `userId` (UUID from `users`) into the JWT token so subsequent requests skip an extra database lookup.
- **`session` callback** — surfaces `session.user.id` (application UUID) alongside `name` and `email`.
- Module augmentation extends `next-auth`'s `Session` with `user.id: string` and extends `next-auth/jwt`'s `JWT` with `userId: string`.
- Custom sign-in page configured at `/auth/sign-in`.

#### Step 5: NextAuth API route

Created `src/app/api/auth/[...nextauth]/route.ts`:

- Re-exports the NextAuth handler as both `GET` and `POST`, covering all built-in NextAuth endpoints (`/api/auth/signin`, `/api/auth/signout`, `/api/auth/callback/google`, `/api/auth/session`, etc.).

#### Step 6: Session helpers

Created `src/lib/session.ts` with two server-side helpers:

- `getAuthenticatedUser()` — calls `getServerSession(authOptions)`, returns `AuthenticatedUser | null`. Used where an optional session is acceptable.
- `requireAuthenticatedUser()` — calls `getAuthenticatedUser()` and throws `Error("Unauthenticated")` when the session is absent. Used in Server Actions and protected route segments to reject unauthenticated requests before any domain logic runs.

Both helpers return the `AuthenticatedUser` shape `{ id, name, email }`.

---

### Part B — User Profile Photo Module

#### Step 7: User profile Zod schemas

Created pure Zod schemas following the restricted projection pattern in `docs/templates/zod-schema-template.md` Section 5.

**Application input schemas (`src/modules/user-profile/application/schemas/`):**

- `create-user-profile.schema.ts`
  - `storageProviderEnum` — `z.enum(["r2", "s3", "google-drive", "google-login"])`
  - `createUserProfileSchema` — `userId` (UUID) + `storageProvider` (enum) + `publicUrl` (URL)
  - `StorageProvider`, `CreateUserProfileInput` (inferred types)

- `update-user-profile.schema.ts`
  - `updateUserProfileSchema` — `storageProvider` (enum) + `publicUrl` (URL); `userId` excluded (resolved from session)
  - `UpdateUserProfileInput` (inferred type)

**Domain output schema (`src/modules/user-profile/domain/schemas/`):**

- `user-profile.schema.ts`
  - `userProfilePhotoSchema` — `{ publicUrl: z.string().url().nullable() }`; exposes only the URL, never `id`, `userId`, `storageProvider`, or timestamps
  - `UserProfilePhoto` (inferred type)

#### Step 8: Restricted user profile repository

Created `src/modules/user-profile/infrastructure/repositories/user-profile-repository.ts` with **strictly four operations**:

- `create(input)` — inserts a new `userProfiles` record.
- `updateByUserId(userId, input)` — fetches the current active row (filtering `deletedAt IS NULL`) to capture previous `publicUrl` and `storageProvider` for R2 cleanup, then updates `storageProvider`, `publicUrl`, and `updatedAt`. Returns the previous values, or `null` when no active record exists.
- `deleteByUserId(userId)` — soft-deletes the active row (`deletedAt = now()`). Returns the deleted row's `publicUrl` and `storageProvider` for R2 cleanup, or `null` when no active record exists.
- `findPublicUrlByUserId(userId)` — projects only `{ publicUrl }` filtering `deletedAt IS NULL`; returns `{ publicUrl: null }` when no active record exists. Never exposes `id`, `userId`, `storageProvider`, or timestamps.

No bulk listing, pagination, or multi-user search methods are present.

#### Step 9: Restricted user profile service

Created `src/modules/user-profile/application/services/user-profile-service.ts` with **strictly four operations**:

- `create(input)` — delegates to the repository; used for seeding the Google avatar on first login.
- `updateByUserId(userId, file)` — uploads the new photo to R2/Garage via `storageService.uploadOrganizerProfilePhoto`, then calls the repository to update the record. If no existing record is found, creates one. If the previous `storageProvider` was `"r2"`, deletes the old object via `storageService.deleteByPublicUrl`. Cleanup errors are caught and suppressed so a failed storage deletion never blocks the response.
- `deleteByUserId(userId)` — soft-deletes via the repository and removes the R2/Garage object when `storageProvider` is `"r2"`. Same error-suppression pattern on cleanup.
- `findPublicUrlByUserId(userId)` — delegates to the repository.

#### Step 10: User profile Server Actions

Created `src/modules/user-profile/application/actions/`:

- **`update-user-profile-photo-action.ts`** (`'use server'`):
  - Accepts a `FormData` payload with a `"photo"` `File` entry.
  - Verifies the session via `getAuthenticatedUser()`; returns a 401-style envelope on missing session.
  - Validates the MIME type against `ALLOWED_MIME_TYPES` before delegating to the service.
  - Returns `{ success: true, data: { publicUrl } }` on success; `{ success: false, error: string }` with a user-friendly message on any failure. Technical errors are logged server-side only.

- **`delete-user-profile-photo-action.ts`** (`'use server'`):
  - No payload required beyond the session.
  - Verifies the session, delegates to `userProfileService.deleteByUserId`, and returns `{ success: true }` or `{ success: false, error: string }`.

---

## Key files created

```
src/lib/auth.ts                                                           NextAuth v4 config (Google provider, callbacks, module augmentation)
src/lib/session.ts                                                        getAuthenticatedUser / requireAuthenticatedUser helpers
src/app/api/auth/[...nextauth]/route.ts                                   NextAuth catch-all API route (GET + POST)

src/modules/authentication/application/schemas/create-user.schema.ts     createUserSchema / CreateUserInput
src/modules/authentication/application/schemas/create-auth-account.schema.ts  createAuthAccountSchema / CreateAuthAccountInput
src/modules/authentication/domain/schemas/user.schema.ts                 userSchema / User
src/modules/authentication/domain/schemas/auth-account.schema.ts         authAccountSchema / AuthAccount
src/modules/authentication/infrastructure/repositories/user-repository.ts       findByEmail + create
src/modules/authentication/infrastructure/repositories/auth-account-repository.ts  findByProviderUserId + create
src/modules/authentication/application/services/authentication-service.ts       resolveOrCreateGoogleUser

src/modules/user-profile/application/schemas/create-user-profile.schema.ts  storageProviderEnum / createUserProfileSchema / CreateUserProfileInput
src/modules/user-profile/application/schemas/update-user-profile.schema.ts  updateUserProfileSchema / UpdateUserProfileInput
src/modules/user-profile/domain/schemas/user-profile.schema.ts           userProfilePhotoSchema / UserProfilePhoto
src/modules/user-profile/infrastructure/repositories/user-profile-repository.ts  4-method restricted repository
src/modules/user-profile/application/services/user-profile-service.ts    4-method restricted service with R2 lifecycle
src/modules/user-profile/application/actions/update-user-profile-photo-action.ts  'use server' upload action
src/modules/user-profile/application/actions/delete-user-profile-photo-action.ts  'use server' delete action
```

---

## Acceptance criteria

| Criterion | Status |
| :--- | :--- |
| Google OAuth 2.0 login, callback, and logout flows configured; persists records in `users` and `authAccounts` on sign-in | ✅ |
| Initial Google avatar seeded in `userProfiles` (`storageProvider: "google-login"`) on first login when avatar is available | ✅ |
| Server-side session helpers (`getAuthenticatedUser` / `requireAuthenticatedUser`) accurately resolve the signed-in organizer `id`, `name`, `email` | ✅ |
| `user-profile` repository and service expose strictly four methods (`create`, `updateByUserId`, `deleteByUserId`, `findPublicUrlByUserId`); no bulk listing methods present | ✅ |
| Retrieving a user's profile photo returns exclusively `{ publicUrl: string \| null }`; no `id`, `userId`, `storageProvider`, or timestamps exposed | ✅ |
| Uploading or replacing an R2 profile photo stores the new object and deletes the previous one via `storageService.deleteByPublicUrl` | ✅ |
| Deleting a profile photo soft-deletes the record and removes the R2 object when `storageProvider` is `"r2"` | ✅ |
| All Server Actions return `{ success, error?, data? }` with user-friendly error messages; stack traces and internal errors are never exposed | ✅ |
| `npm run lint` passes with zero errors or warnings | ✅ |
| Pre-existing TypeScript error in `src/shared/database/connections/primary.ts` (drizzle-orm v1-rc API change, introduced in Task 003) is not part of this task's scope | ℹ️ |
