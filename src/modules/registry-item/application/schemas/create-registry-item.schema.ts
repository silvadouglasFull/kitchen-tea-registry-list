import { z } from "zod";

/**
 * Input schema for creating a Registry Item (SPEC-011).
 * Excludes persistence-managed fields: id, registryId, userId, createdAt, updatedAt, deletedAt.
 * registryId and userId are provided via the service layer from the session and route context.
 */
export const createRegistryItemSchema = z.object({
  name: z.string().trim().min(2).max(150),
  notes: z.string().trim().max(400).optional(),
  shopUrl: z.string().url().optional(),
});

export type CreateRegistryItemInput = z.infer<typeof createRegistryItemSchema>;
