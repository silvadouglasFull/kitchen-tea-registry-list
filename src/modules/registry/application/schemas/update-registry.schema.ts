import { z } from "zod";

/**
 * Input schema for updating a Gift Registry (SPEC-011).
 * All fields are optional — only supplied fields are updated.
 * Excludes persistence-managed fields: id, slug, createdAt, updatedAt, deletedAt.
 */
export const updateRegistrySchema = z.object({
  title: z.string().trim().min(3).max(120).optional(),
  description: z.string().trim().max(1000).optional(),
  expirationAt: z.string().datetime({ local: true }).optional(),
});

export type UpdateRegistryInput = z.infer<typeof updateRegistrySchema>;
