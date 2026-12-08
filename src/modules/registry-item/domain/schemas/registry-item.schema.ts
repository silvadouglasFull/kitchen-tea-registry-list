import { z } from "zod";

/**
 * Item view projection schema (SPEC-011, SPEC-012).
 * Omits id, registryId, userId, deletedAt, and updatedAt as required by spec.
 * This is the shape returned to the organizer for display purposes.
 */
export const registryItemSchema = z.object({
  name: z.string(),
  notes: z.string().nullable(),
  shopUrl: z.string().url().nullable(),
  imageUrl: z.string().url().nullable(),
  createdAt: z.string().datetime(),
});

export type RegistryItem = z.infer<typeof registryItemSchema>;

/**
 * Full internal registry item shape — includes id and registryId for
 * service-layer operations (ownership checks, storage cleanup).
 * Never exposed directly to the client.
 */
export const registryItemInternalSchema = registryItemSchema.extend({
  id: z.string().uuid(),
  registryId: z.string().uuid(),
  userId: z.string().uuid(),
});

export type RegistryItemInternal = z.infer<typeof registryItemInternalSchema>;
