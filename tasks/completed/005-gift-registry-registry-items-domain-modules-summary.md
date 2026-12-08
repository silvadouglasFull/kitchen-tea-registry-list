# Task 005 — Gift Registry & Registry Items Domain Modules

**Project:** Kitchen Tea Gift Registry (PoC)
**Date completed:** 2026-11-27
**References:** `ADR-001`, `ADR-002`, `ADR-005`, `ADR-006`, `ADR-007`, `ADR-008`, `ADR-011`, `ADR-012`, `SPEC-001`, `SPEC-005`, `SPEC-011`, `SPEC-012`

---

## Objective

Implement the core domain modules for Gift Registries (`registries`) and Registry Items (`registryItems`): pure Zod schemas, Drizzle ORM repositories, business services with slug generation and ownership enforcement, optional product photo upload/replacement/cleanup via the storage module, and Server Actions returning the standardised `{ success, error?, data? }` envelope.

---

## What was done

### Part A — Gift Registry Module

#### Step 1: Registry Zod schemas

Rewrote the Task 002 stub schemas with the correct field definitions from `SPEC-011`, following `docs/templates/zod-schema-template.md` and `ADR-002` naming conventions.

**Application input schemas (`src/modules/registry/application/schemas/`):**

- `create-registry.schema.ts`
  - `createRegistrySchema` — `title` (string, 3–120 chars) + `description` (string, max 1000, optional) + `expirationAt` (ISO datetime string, optional)
  - `CreateRegistryInput` (inferred type)

- `update-registry.schema.ts`
  - `updateRegistrySchema` — same fields as creation but all optional; only supplied fields are applied on update
  - `UpdateRegistryInput` (inferred type)

**Domain output schemas (`src/modules/registry/domain/schemas/`):**

- `registry.schema.ts` — three distinct schemas:
  - `registrySchema` / `Registry` — full internal shape including `id`, `userId`, `slug`, `expirationAt`, `createdAt`, `updatedAt`; `deletedAt` intentionally excluded (internal DB detail)
  - `registryOrganizerViewSchema` / `RegistryOrganizerView` — organizer dashboard projection: `id`, `title`, `description`, `expirationAt`, `createdAt`; slug excluded until the share action is triggered (`SPEC-012`)
  - `registryPublicViewSchema` / `RegistryPublicView` — guest projection: `title`, `description`, `createdAt`, `organizerName`; no ids, no slug, no expiration

#### Step 2: Registry repository

Created `src/modules/registry/infrastructure/repositories/registry-repository.ts` with eight operations:

- `create(userId, slug, input)` — inserts a new registry row; returns `Registry`.
- `update(id, input)` — patches editable fields and sets `updatedAt`; filters `deletedAt IS NULL`; returns `Registry | null`.
- `softDelete(id)` — sets `deletedAt = now()` on the matching active row.
- `listByUserId(userId)` — returns `RegistryOrganizerView[]` for all active registries owned by the user, ordered by `createdAt`.
- `findById(id)` — returns `Registry | null`; used internally for ownership verification before mutations.
- `findSlugByIdAndUserId(id, userId)` — returns the slug only when the registry is active and owned by the user; used exclusively by the share action.
- `slugExists(slug)` — boolean check for slug collision detection during generation.
- `findPublicBySlug(slug)` — joins `registries` with `users`, filters `deletedAt IS NULL` and `expirationAt > now()` (when set), returns `RegistryPublicView | null`.

All queries import `db` from `@/shared/database` and return domain-shaped objects; no Drizzle internals cross the layer boundary.

#### Step 3: Registry service

Created `src/modules/registry/application/services/registry-service.ts` with six operations:

- `create(userId, input)` — generates a unique slug via `generateUniqueSlug`, then delegates to the repository.
- `update(id, userId, input)` — verifies ownership via `findById`, then delegates to the repository; throws descriptive errors on not-found or permission failure.
- `delete(id, userId)` — verifies ownership, then delegates `softDelete` to the repository.
- `listByUserId(userId)` — delegates to the repository; returns the organizer view projection.
- `getShareSlug(id, userId)` — calls `findSlugByIdAndUserId`; returns the slug only when ownership is confirmed. The slug never appears in list responses.
- `getPublicBySlug(slug)` — delegates to the repository's public query; returns `null` for missing, deleted, or expired registries.

**Slug generation logic (`generateUniqueSlug`):**
- `titleToSlug` strips diacritics via Unicode NFD normalisation, lowercases, replaces non-alphanumeric runs with `-`, and trims to 60 characters.
- On collision, appends a random 4-character hex suffix (e.g. `ana-joao-3f2a`) and retries up to five times before throwing.

#### Step 4: Registry Server Actions

Created five `'use server'` actions in `src/modules/registry/application/actions/`:

| Action file | Input | Returns |
| :--- | :--- | :--- |
| `create-registry-action.ts` | `unknown` (safeParse'd) | `ActionResult<Registry>` |
| `update-registry-action.ts` | `id: string` + `unknown` | `ActionResult<Registry>` |
| `delete-registry-action.ts` | `id: string` | `ActionResult` |
| `list-registries-action.ts` | _(none)_ | `ActionResult<RegistryOrganizerView[]>` |
| `get-registry-share-slug-action.ts` | `id: string` | `ActionResult<{ slug: string }>` |

All actions: verify session via `getAuthenticatedUser()`, validate inputs with `.safeParse()`, delegate to `registryService`, map permission/not-found errors to user-friendly messages, and return `{ success, error?, data? }` without leaking internal details.

---

### Part B — Registry Item Module

#### Step 5: Registry item module scaffold

Ran `npx plop module` for `registry-item`, generating the full layer skeleton (`domain/`, `application/`, `infrastructure/`, `presentation/`).

#### Step 6: Registry item Zod schemas

**Application input schemas (`src/modules/registry-item/application/schemas/`):**

- `create-registry-item.schema.ts`
  - `createRegistryItemSchema` — `name` (2–150 chars) + `notes` (max 400, optional) + `shopUrl` (valid URL, optional)
  - `imageUrl` excluded from the creation schema; photo upload is handled separately via `FormData` in the action
  - `CreateRegistryItemInput` (inferred type)

- `update-registry-item.schema.ts`
  - `updateRegistryItemSchema` — same three fields, all optional
  - `UpdateRegistryItemInput` (inferred type)

**Domain schemas (`src/modules/registry-item/domain/schemas/`):**

- `registry-item.schema.ts` — two schemas:
  - `registryItemSchema` / `RegistryItem` — item-view projection: `name`, `notes`, `shopUrl`, `imageUrl`, `createdAt`; omits `id`, `registryId`, `userId`, `deletedAt`, `updatedAt` per `SPEC-012`
  - `registryItemInternalSchema` / `RegistryItemInternal` — extends the view with `id`, `registryId`, `userId`; used exclusively within the service layer for ownership checks and storage coordination; never returned to the client

#### Step 7: Registry item repository

Created `src/modules/registry-item/infrastructure/repositories/registry-item-repository.ts` with five operations:

- `create(registryId, userId, input, imageUrl?)` — inserts a new item row; returns `RegistryItemInternal`.
- `update(id, input, newImageUrl?)` — fetches the current row to capture `previousImageUrl`, applies the patch, sets `updatedAt`; returns `{ updated: RegistryItemInternal, previousImageUrl: string | null } | null`.
- `softDelete(id)` — sets `deletedAt = now()`; returns `{ imageUrl }` for R2 cleanup.
- `listByRegistryId(registryId)` — returns `RegistryItem[]` (view projection) for all active items, ordered by `createdAt`.
- `findById(id)` — returns `RegistryItemInternal | null`; used for ownership checks.

All queries filter `deletedAt IS NULL` on active-record reads.

#### Step 8: Registry item service

Created `src/modules/registry-item/application/services/registry-item-service.ts` with six operations. All mutations verify registry or item ownership before proceeding.

- `create(registryId, userId, input, photo?)`:
  - Verifies registry ownership via `registryRepository.findById`.
  - When a photo is supplied: creates the item stub first (to obtain the real `id` for the object key), uploads via `storageService.uploadRegistryItemPhoto` using the key pattern `registries/{registryId}/items/{itemId}/{uuid}.{ext}`, then updates `imageUrl`. If the upload fails, soft-deletes the stub. If the `imageUrl` DB update fails, deletes the uploaded object (compensating delete per `SPEC-005`).
  - Without a photo: single `create` call.

- `update(itemId, userId, input, photo?)`:
  - Verifies item ownership via `registryItemRepository.findById`.
  - When a photo is supplied: uploads the new object first; if the DB update fails, deletes the newly uploaded object. After a successful update, deletes the previous R2 object when one existed.
  - Cleanup errors on storage operations are caught and suppressed so a failed deletion never blocks the response.

- `delete(itemId, userId)` — verifies ownership, soft-deletes, removes the R2 object when `imageUrl` is present.

- `listByRegistryId(registryId, userId)` — verifies registry ownership, returns view projection.

- `listPublicByRegistryId(registryId)` — no ownership check; used in the guest view after the registry itself has been verified as public.

- `deleteItemPhoto(itemId, userId)` — nulls out `imageUrl` in the DB and deletes the R2 object.

#### Step 9: Registry item Server Actions

Created five `'use server'` actions in `src/modules/registry-item/application/actions/`:

| Action file | Input | Returns |
| :--- | :--- | :--- |
| `create-registry-item-action.ts` | `FormData` (registryId, name, notes?, shopUrl?, photo?) | `ActionResult<RegistryItemInternal>` |
| `update-registry-item-action.ts` | `FormData` (itemId, name?, notes?, shopUrl?, photo?) | `ActionResult<RegistryItem>` |
| `delete-registry-item-action.ts` | `itemId: string` | `ActionResult` |
| `list-registry-items-action.ts` | `registryId: string` | `ActionResult<RegistryItem[]>` |
| `delete-registry-item-photo-action.ts` | `itemId: string` | `ActionResult` |

The two `FormData` actions validate MIME type against `ALLOWED_MIME_TYPES` before delegating to the service, and convert the `File` to a `Buffer` server-side. All actions follow the same session-check → `.safeParse()` → service → envelope pattern.

---

## Key files created or rewritten

```
src/modules/registry/application/schemas/create-registry.schema.ts       createRegistrySchema / CreateRegistryInput
src/modules/registry/application/schemas/update-registry.schema.ts       updateRegistrySchema / UpdateRegistryInput
src/modules/registry/domain/schemas/registry.schema.ts                   registrySchema / Registry + RegistryOrganizerView + RegistryPublicView
src/modules/registry/infrastructure/repositories/registry-repository.ts  8-method repository (create, update, softDelete, list, findById, findSlug, slugExists, findPublicBySlug)
src/modules/registry/application/services/registry-service.ts            slug generation + ownership + projection routing
src/modules/registry/application/actions/create-registry-action.ts       'use server' create action
src/modules/registry/application/actions/update-registry-action.ts       'use server' update action
src/modules/registry/application/actions/delete-registry-action.ts       'use server' soft-delete action
src/modules/registry/application/actions/list-registries-action.ts       'use server' organizer list action
src/modules/registry/application/actions/get-registry-share-slug-action.ts  'use server' slug reveal action

src/modules/registry-item/application/schemas/create-registry-item.schema.ts   createRegistryItemSchema / CreateRegistryItemInput
src/modules/registry-item/application/schemas/update-registry-item.schema.ts   updateRegistryItemSchema / UpdateRegistryItemInput
src/modules/registry-item/domain/schemas/registry-item.schema.ts               registryItemSchema / RegistryItem + RegistryItemInternal
src/modules/registry-item/infrastructure/repositories/registry-item-repository.ts  5-method repository (create, update, softDelete, list, findById)
src/modules/registry-item/application/services/registry-item-service.ts        ownership + storage lifecycle (upload, replace, compensating delete)
src/modules/registry-item/application/actions/create-registry-item-action.ts   'use server' FormData create action
src/modules/registry-item/application/actions/update-registry-item-action.ts   'use server' FormData update action
src/modules/registry-item/application/actions/delete-registry-item-action.ts   'use server' soft-delete action
src/modules/registry-item/application/actions/list-registry-items-action.ts    'use server' organizer list action
src/modules/registry-item/application/actions/delete-registry-item-photo-action.ts  'use server' photo removal action
```

---

## Acceptance criteria

| Criterion | Status |
| :--- | :--- |
| `registry` and `registry-item` modules follow modular layout (`domain/`, `application/`, `infrastructure/`) with `ADR-002` naming conventions | ✅ |
| Pure Zod schemas (`z.infer`) used throughout; no `drizzle-zod`; internal DB fields excluded from creation/update inputs | ✅ |
| Unique slug generated from title on registry creation; collisions resolved with random hex suffix (up to 5 attempts) | ✅ |
| Public queries by `slug` exclude soft-deleted registries (`deletedAt IS NULL`) and expired registries (`expirationAt > now()`) | ✅ |
| Public guest projection exposes only `title`, `description`, `createdAt`, and `organizerName`; no ids or internal fields | ✅ |
| Organizer list view exposes `title`, `description`, `createdAt`, `expirationAt`; slug excluded from list, revealed only via dedicated share action | ✅ |
| Ownership enforced on all mutations: `registry.userId === session.userId` and `registryItem.userId === session.userId` | ✅ |
| Item view projection omits `id`, `registryId`, `userId`, `deletedAt`, `updatedAt` | ✅ |
| Item photo upload uses key pattern `registries/{registryId}/items/{itemId}/{uuid}.{ext}` via `storageService` | ✅ |
| Replacing an item photo deletes the previous R2 object after successful DB update | ✅ |
| Deleting an item soft-deletes the DB row and removes the associated R2 object | ✅ |
| DB persistence failure after upload triggers compensating deletion of the newly uploaded R2 object | ✅ |
| All Server Actions validate via `.safeParse()`, return `{ success, error?, data? }` with user-friendly messages, log errors server-side only | ✅ |
| `npm run lint` passes with zero errors or warnings | ✅ |
| Pre-existing TypeScript error in `src/shared/database/connections/primary.ts` (drizzle-orm v1-rc API change from Task 003) is not in scope | ℹ️ |
