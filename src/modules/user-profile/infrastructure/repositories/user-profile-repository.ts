import { and, eq, isNull } from "drizzle-orm";
import { db, userProfiles } from "@/shared/database";
import type { CreateUserProfileInput } from "../../application/schemas/create-user-profile.schema";
import type { UpdateUserProfileInput } from "../../application/schemas/update-user-profile.schema";
import type { UserProfilePhoto } from "../../domain/schemas/user-profile.schema";

/**
 * User profile repository — Drizzle ORM persistence only (SPEC-010 / ADR-010).
 *
 * Strictly four operations; no bulk listing, pagination, or multi-user search.
 * Retrieval returns only `{ publicUrl }` — internal fields are never exposed.
 */
export const userProfileRepository = {
  /**
   * Persists a new profile photo record for the given userId.
   */
  async create(input: CreateUserProfileInput): Promise<void> {
    await db.insert(userProfiles).values({
      userId: input.userId,
      storageProvider: input.storageProvider,
      publicUrl: input.publicUrl,
    });
  },

  /**
   * Updates `storageProvider`, `publicUrl`, and `updatedAt` for a userId.
   * Returns the previous publicUrl and storageProvider so the caller can
   * clean up the replaced R2 object when needed.
   */
  async updateByUserId(
    userId: string,
    input: UpdateUserProfileInput,
  ): Promise<{ previousPublicUrl: string; previousStorageProvider: string } | null> {
    // Fetch current row to allow R2 cleanup in the service layer.
    const [current] = await db
      .select({
        publicUrl: userProfiles.publicUrl,
        storageProvider: userProfiles.storageProvider,
      })
      .from(userProfiles)
      .where(and(eq(userProfiles.userId, userId), isNull(userProfiles.deletedAt)))
      .limit(1);

    if (!current) return null;

    await db
      .update(userProfiles)
      .set({
        storageProvider: input.storageProvider,
        publicUrl: input.publicUrl,
        updatedAt: new Date(),
      })
      .where(and(eq(userProfiles.userId, userId), isNull(userProfiles.deletedAt)));

    return {
      previousPublicUrl: current.publicUrl,
      previousStorageProvider: current.storageProvider,
    };
  },

  /**
   * Soft-deletes the profile photo record for a userId.
   * Returns the deleted row's publicUrl and storageProvider for R2 cleanup.
   */
  async deleteByUserId(
    userId: string,
  ): Promise<{ publicUrl: string; storageProvider: string } | null> {
    const [current] = await db
      .select({
        publicUrl: userProfiles.publicUrl,
        storageProvider: userProfiles.storageProvider,
      })
      .from(userProfiles)
      .where(and(eq(userProfiles.userId, userId), isNull(userProfiles.deletedAt)))
      .limit(1);

    if (!current) return null;

    await db
      .update(userProfiles)
      .set({ deletedAt: new Date() })
      .where(and(eq(userProfiles.userId, userId), isNull(userProfiles.deletedAt)));

    return { publicUrl: current.publicUrl, storageProvider: current.storageProvider };
  },

  /**
   * Returns `{ publicUrl }` for the active (non-deleted) profile of a userId.
   * Returns `{ publicUrl: null }` when no active profile exists.
   */
  async findPublicUrlByUserId(userId: string): Promise<UserProfilePhoto> {
    const [row] = await db
      .select({ publicUrl: userProfiles.publicUrl })
      .from(userProfiles)
      .where(and(eq(userProfiles.userId, userId), isNull(userProfiles.deletedAt)))
      .limit(1);

    return { publicUrl: row?.publicUrl ?? null };
  },
};
