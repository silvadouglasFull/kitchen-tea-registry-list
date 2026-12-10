Adapt the public guest registry page to match the attached Figma screenshot while keeping existing data helpers and PoC scope intact.

Data (`./actions`: `findPublicRegistry`, `listPublicByRegistryId`, `publicRegistryIdFromSlug`):
- `registry = await findPublicRegistry(slug)` (`notFound()` if missing): top title -> `registry.title`; message card body -> `registry.description` (if present); message card signature -> `registry.organizerName`.
- Items via `publicRegistryIdFromSlug(slug)` + `listPublicByRegistryId(id)`: horizontal card per item with image (`item.imageUrl`, replacing fork/knife icon; handle missing/null) on left, and on right: title (`item.name`), notes (`item.notes` if present), and "View in Store" link (`item.shopUrl`, new tab + `rel="noopener noreferrer"` if present).

Rules:
- Follow `AGENTS.md` and attached Figma image; keep public projection only (no internal/audit fields or out-of-scope features).
- Edit in small steps, run `npm run lint`, and stop after this task.