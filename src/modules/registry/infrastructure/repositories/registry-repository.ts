import { db, registries, users } from "@/shared/database";
import { and, eq, gt, isNull, or } from "drizzle-orm";
import type { CreateRegistryInput } from "../../application/schemas/create-registry.schema";
import type { UpdateRegistryInput } from "../../application/schemas/update-registry.schema";
import type {
  Registry,
  RegistryOrganizerView,
  RegistryPublicView,
} from "../../domain/schemas/registry.schema";

/**
 * Registry repository — Drizzle ORM persistence only (SPEC-011, ADR-011).
 * No business rules here; slug generation and ownership checks live in the service.
 */
export const registryRepository = {
  /**
   * Creates a new registry for the given user with a pre-generated slug.
   */
  async create(userId: string, slug: string, input: CreateRegistryInput): Promise<Registry> {
    const [row] = await db
      .insert(registries)
      .values({
        userId,
        slug,
        title: input.title,
        description: input.description ?? null,
        expirationAt: input.expirationAt ? new Date(input.expirationAt) : null,
      })
      .returning();

    return mapToRegistry(row);
  },

  /**
   * Updates editable fields of a registry.
   * Ownership must be verified by the caller before invoking this method.
   */
  async update(id: string, input: UpdateRegistryInput): Promise<Registry | null> {
    const [row] = await db
      .update(registries)
      .set({
        ...(input.title !== undefined && { title: input.title }),
        ...(input.description !== undefined && { description: input.description }),
        ...(input.expirationAt !== undefined && {
          expirationAt: input.expirationAt ? new Date(input.expirationAt) : null,
        }),
        updatedAt: new Date(),
      })
      .where(and(eq(registries.id, id), isNull(registries.deletedAt)))
      .returning();

    return row ? mapToRegistry(row) : null;
  },

  /**
   * Soft-deletes a registry by setting deletedAt.
   * Ownership must be verified by the caller before invoking this method.
   */
  async softDelete(id: string): Promise<void> {
    await db
      .update(registries)
      .set({ deletedAt: new Date() })
      .where(and(eq(registries.id, id), isNull(registries.deletedAt)));
  },

  /**
   * Returns all active (non-deleted) registries owned by a user,
   * projected for the organizer dashboard view (without slug).
   */
  async listByUserId(userId: string): Promise<RegistryOrganizerView[]> {
    const rows = await db
      .select({
        id: registries.id,
        title: registries.title,
        description: registries.description,
        expirationAt: registries.expirationAt,
        createdAt: registries.createdAt,
      })
      .from(registries)
      .where(and(eq(registries.userId, userId), isNull(registries.deletedAt)))
      .orderBy(registries.createdAt);

    return rows.map((row) => ({
      id: row.id,
      title: row.title,
      description: row.description ?? null,
      expirationAt: row.expirationAt ? row.expirationAt.toISOString() : null,
      createdAt: row.createdAt.toISOString(),
    }));
  },

  /**
   * Finds the full registry record by id (without ownership filter).
   * Used internally to verify ownership before mutations.
   */
  async findById(id: string): Promise<Registry | null> {
    const [row] = await db
      .select()
      .from(registries)
      .where(and(eq(registries.id, id), isNull(registries.deletedAt)))
      .limit(1);

    return row ? mapToRegistry(row) : null;
  },

  /**
   * Returns the slug of a registry owned by a given user.
   * Used when the organizer explicitly triggers the share action.
   */
  async findSlugByIdAndUserId(id: string, userId: string): Promise<string | null> {
    const [row] = await db
      .select({ slug: registries.slug })
      .from(registries)
      .where(
        and(
          eq(registries.id, id),
          eq(registries.userId, userId),
          isNull(registries.deletedAt),
        ),
      )
      .limit(1);

    return row?.slug ?? null;
  },

  /**
   * Checks whether a slug is already in use (for collision detection).
   */
  async slugExists(slug: string): Promise<boolean> {
    const [row] = await db
      .select({ id: registries.id })
      .from(registries)
      .where(eq(registries.slug, slug))
      .limit(1);

    return !!row;
  },

  /**
   * Public guest lookup by slug (SPEC-011, SPEC-012).
   * Returns only title, description, createdAt, and the organizer name.
   * Excludes soft-deleted and expired registries.
   */
  async findPublicBySlug(slug: string): Promise<RegistryPublicView | null> {
    const now = new Date();

    const [row] = await db
      .select({
        title: registries.title,
        description: registries.description,
        createdAt: registries.createdAt,
        organizerName: users.name,
      })
      .from(registries)
      .innerJoin(users, eq(registries.userId, users.id))
      .where(
        and(
          eq(registries.slug, slug),
          isNull(registries.deletedAt),
          or(isNull(registries.expirationAt), gt(registries.expirationAt, now)),
        ),
      )
      .limit(1);

    if (!row) return null;

    return {
      title: row.title,
      description: row.description ?? null,
      createdAt: row.createdAt.toISOString(),
      organizerName: row.organizerName,
    };
  },
  async resolveTheRegistryIdFromSlug(slug: string): Promise<Pick<Registry, 'id'>> {
    const [row] = await db
      .select({ id: registries.id })
      .from(registries)
      .where(eq(registries.slug, slug))
      .limit(1);
    return row
  }
}
// ── Mapper ───────────────────────────────────────────────────────────────────

function mapToRegistry(row: {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  slug: string;
  expirationAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}): Registry {
  return {
    id: row.id,
    userId: row.userId,
    title: row.title,
    description: row.description ?? undefined,
    slug: row.slug,
    expirationAt: row.expirationAt ? row.expirationAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}
