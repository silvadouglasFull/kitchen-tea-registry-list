import { z } from "zod";

/**
 * Input schema for creating a Gift Registry (SPEC-011).
 * Excludes persistence-managed fields: id, slug, createdAt, updatedAt, deletedAt.
 * slug is auto-generated from title in the service layer.
 */
export const createRegistrySchema = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().max(1000).optional(),
  expirationAt: z.string().datetime({ local: true }).optional(),
});

export type CreateRegistryInput = z.infer<typeof createRegistrySchema>;
