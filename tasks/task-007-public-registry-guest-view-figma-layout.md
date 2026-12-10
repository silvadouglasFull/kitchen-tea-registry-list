# Task 007: Public Guest Registry View Layout Implementation from Figma

## Objective
Adapt and implement the public shared registry page layout in `src/app/r/[slug]/page.tsx` to match the attached Figma screenshot while preserving existing data-fetching helpers, public guest projections (`SPEC-011`, `SPEC-012`), and non-authenticated access rules.

## File Modification Scope (Strict)
- **ONLY** modify `src/app/r/[slug]/page.tsx`.
- Do **not** create new files or edit `./actions`, components, schemas, services, repositories, or any other files in the repository.

## Context & Attached Reference
- An image/screenshot of the target layout from Figma is attached to this prompt as the visual reference.
- Treat the attached screenshot as the structural and visual target for the header/welcome block and item cards, adapting labels and content to the real registry and item fields instead of hardcoding placeholder copy.

## Data Sources & Functions
Import the required data-fetching functions from `./actions`:

```typescript
import {
  findPublicRegistry,
  listPublicByRegistryId,
  publicRegistryIdFromSlug,
} from "./actions";

```

### 1. Registry & Organizer Data

Fetch the public registry view using `findPublicRegistry(slug)` and call `notFound()` if missing/inactive/expired:

```typescript
// Fetch the public registry view (title, description, createdAt, organizerName)
const registry = await findPublicRegistry(slug);
if (!registry) notFound();

```

Map the fields to the layout as follows:

* **Top header title ("Alex & Andrea" in the reference):** bind to `registry.title`.
* **Welcome / message card body ("We're so glad you're here! Here's how you can make our day even more special 🥂" in the reference):** bind to `registry.description` (when present).
* **Signature / organizer label at the bottom of that card ("Alex & Andrea" in the reference):** bind to `registry.organizerName`.

### 2. Registry Items List

Resolve the public registry ID and fetch active items using `publicRegistryIdFromSlug` and `listPublicByRegistryId`:

```typescript
// Resolve the registry id from slug to fetch items (no ownership check needed)
const publicRegistryId = await publicRegistryIdFromSlug(slug);
const items = publicRegistryId.id
  ? await listPublicByRegistryId(publicRegistryId.id)
  : [];

```

## Layout & Component Requirements

1. **Header & Welcome Card:**
* Replace static sample text (`"Alex & Andrea"`, the welcome message, and the footer signature) with `registry.title`, `registry.description`, and `registry.organizerName`.
* Keep only the public guest projection fields (`title`, `description`, `createdAt`, `organizerName`, and active items) per `SPEC-012` (do not expose internal IDs or out-of-scope features like reservations, quantities, or RSVP).


2. **Item Cards Below the Welcome Card:**
* Render a list of item cards below the welcome/description card.
* Each card must have a **horizontal/left-right layout** matching the reference screenshot:
* **Left side:** render the item image (`item.imageUrl`, replacing any fork-and-knife placeholder icon; handle missing/null `imageUrl` cleanly without breaking layout).
* **Right side:**
* Item title bound to `item.name`.
* Item notes bound to `item.notes` (when present).
* Action link/button (`"View in Store"`) pointing to `item.shopUrl` (opening in a new tab with `rel="noopener noreferrer"` when `item.shopUrl` is provided).






3. **Current Reference Code:**
* Use the existing page markup and item grid structure in `src/app/r/[slug]/page.tsx` as a starting point, updating the layout structure and field bindings to match the attached Figma screenshot and the rules above.



## Acceptance Criteria

* [ ] Only `src/app/r/[slug]/page.tsx` is modified (no other files added or changed).
* [ ] Attached Figma screenshot layout is reflected in the header/welcome card and horizontal item cards.
* [ ] `registry.title`, `registry.description`, and `registry.organizerName` are rendered from `findPublicRegistry(slug)` (with `notFound()` when `!registry`).
* [ ] Items are fetched via `publicRegistryIdFromSlug(slug)` and `listPublicByRegistryId(...)` and render `item.name`, `item.notes`, `item.imageUrl` (on the left), and `"View in Store"` (`item.shopUrl` on the right).
* [ ] Public guest projection rules and PoC scope boundaries are respected, with no lint or TypeScript errors.
