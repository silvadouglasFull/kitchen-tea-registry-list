import { and, eq, isNull } from "drizzle-orm";
import { db, registryItems } from "@/shared/database";
import type { CreateRegistryItemInput } from "../../application/schemas/create-registry-item.schema";
import type { UpdateRegistryItemInput } from "../../application/schemas/update-registry-item.schema";
import type { RegistryItem, RegistryItemInternal } from "../../domain/schemas/registry-item.schema";

/**
 * Registry item repository — Drizzle ORM persistence only (SPEC-011, ADR-011).
 * No business rules here; ownership checks and storage coordination live in the service.
 */
export const registryItemRepository = {
  /**
   * Creates a new item for the given registry.
   * Returns the internal shape (with id, registryId, userId) so the service
   * can coordinate storage if a photo upload follows.
   */
  async create(
    registryId: string,
    userId: string,
    input: CreateRegistryItemInput,
    imageUrl?: string,
  ): Promise<RegistryItemInternal> {
    const [row] = await db
      .insert(registryItems)
      .values({
        registryId,
        userId,
        name: input.name,
        notes: input.notes ?? null,
        shopUrl: input.shopUrl ?? null,
        imageUrl: imageUrl ?? null,
      })
      .returning();

    return mapToInternal(row);
  },

  /**
   * Updates editable fields of a registry item.
   * Ownership must be verified by the caller before invoking.
   * Returns the previous imageUrl (needed for R2 cleanup when replacing).
   */
  async update(
    id: string,
    input: UpdateRegistryItemInput,
    newImageUrl?: string | null,
  ): Promise<{ updated: RegistryItemInternal; previousImageUrl: string | null } | null> {
    const [current] = await db
      .select()
      .from(registryItems)
      .where(and(eq(registryItems.id, id), isNull(registryItems.deletedAt)))
      .limit(1);

    if (!current) return null;

    const [row] = await db
      .update(registryItems)
      .set({
        ...(input.name !== undefined && { name: input.name }),
        ...(input.notes !== undefined && { notes: input.notes }),
        ...(input.shopUrl !== undefined && { shopUrl: input.shopUrl }),
        ...(newImageUrl !== undefined && { imageUrl: newImageUrl }),
        updatedAt: new Date(),
      })
      .where(and(eq(registryItems.id, id), isNull(registryItems.deletedAt)))
      .returning();

    return {
      updated: mapToInternal(row),
      previousImageUrl: current.imageUrl,
    };
  },

  /**
   * Soft-deletes a registry item.
   * Returns the item's imageUrl so the service can clean up R2.
   */
  async softDelete(id: string): Promise<{ imageUrl: string | null } | null> {
    const [current] = await db
      .select({ imageUrl: registryItems.imageUrl })
      .from(registryItems)
      .where(and(eq(registryItems.id, id), isNull(registryItems.deletedAt)))
      .limit(1);

    if (!current) return null;

    await db
      .update(registryItems)
      .set({ deletedAt: new Date() })
      .where(and(eq(registryItems.id, id), isNull(registryItems.deletedAt)));

    return { imageUrl: current.imageUrl };
  },

  /**
   * Lists all active items for a registry, using the item-view projection
   * (omitting id, registryId, userId, deletedAt, updatedAt — SPEC-012).
   */
  async listByRegistryId(registryId: string): Promise<RegistryItem[]> {
    const rows = await db
      .select({
        name: registryItems.name,
        notes: registryItems.notes,
        shopUrl: registryItems.shopUrl,
        imageUrl: registryItems.imageUrl,
        createdAt: registryItems.createdAt,
      })
      .from(registryItems)
      .where(
        and(eq(registryItems.registryId, registryId), isNull(registryItems.deletedAt)),
      )
      .orderBy(registryItems.createdAt);

    return rows.map((row) => ({
      name: row.name,
      notes: row.notes ?? null,
      shopUrl: row.shopUrl ?? null,
      imageUrl: row.imageUrl ?? null,
      createdAt: row.createdAt.toISOString(),
    }));
  },

  /**
   * Lists all active items for a registry using the full internal shape.
   * Used by the organizer dashboard where item id is needed for mutations.
   */
  async listInternalByRegistryId(registryId: string): Promise<RegistryItemInternal[]> {
    const rows = await db
      .select()
      .from(registryItems)
      .where(and(eq(registryItems.registryId, registryId), isNull(registryItems.deletedAt)))
      .orderBy(registryItems.createdAt);

    return rows.map(mapToInternal);
  },

  /**
   * Finds the internal shape of an item by id (for ownership checks and storage ops).
   */
  async findById(id: string): Promise<RegistryItemInternal | null> {
    const [row] = await db
      .select()
      .from(registryItems)
      .where(and(eq(registryItems.id, id), isNull(registryItems.deletedAt)))
      .limit(1);

    return row ? mapToInternal(row) : null;
  },
};

// ── Mapper ───────────────────────────────────────────────────────────────────

function mapToInternal(row: {
  id: string;
  registryId: string;
  userId: string;
  name: string;
  notes: string | null;
  shopUrl: string | null;
  imageUrl: string | null;
  createdAt: Date;
}): RegistryItemInternal {
  return {
    id: row.id,
    registryId: row.registryId,
    userId: row.userId,
    name: row.name,
    notes: row.notes ?? null,
    shopUrl: row.shopUrl ?? null,
    imageUrl: row.imageUrl ?? null,
    createdAt: row.createdAt.toISOString(),
  };
}
