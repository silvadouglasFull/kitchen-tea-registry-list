import { z } from "zod";

/**
 * Input schema for updating a Registry Item (SPEC-011).
 * All fields are optional — only supplied fields are updated.
 * imageUrl is excluded: photo replacement is handled via a dedicated
 * FormData-based action that also performs storage operations.
 */
export const updateRegistryItemSchema = z.object({
  name: z.string().trim().min(2).max(150).optional(),
  notes: z.string().trim().max(400).optional(),
  shopUrl: z.string().url().optional(),
});

export type UpdateRegistryItemInput = z.infer<typeof updateRegistryItemSchema>;
