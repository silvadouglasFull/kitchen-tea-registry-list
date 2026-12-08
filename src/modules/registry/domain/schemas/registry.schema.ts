import { z } from "zod";
import { createRegistrySchema } from "../../application/schemas/create-registry.schema";

/**
 * Domain / output schema for a Gift Registry (SPEC-011).
 * Extends the creation schema with persistence-managed fields.
 * Never exposes deletedAt — that is an internal implementation detail.
 */
export const registrySchema = createRegistrySchema.extend({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  slug: z.string(),
  expirationAt: z.string().datetime().nullable(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type Registry = z.infer<typeof registrySchema>;

/**
 * Organizer dashboard projection — exposes title, description, createdAt,
 * expirationAt. Slug is intentionally excluded; it is revealed only on
 * the explicit share action (SPEC-012).
 */
export const registryOrganizerViewSchema = z.object({
  id: z.string().uuid(),
  title: z.string(),
  description: z.string().nullable(),
  expirationAt: z.string().datetime().nullable(),
  createdAt: z.string().datetime(),
});

export type RegistryOrganizerView = z.infer<typeof registryOrganizerViewSchema>;

/**
 * Public guest projection — exposes title, description, createdAt, and
 * the organizer's display name (SPEC-011, SPEC-012).
 */
export const registryPublicViewSchema = z.object({
  title: z.string(),
  description: z.string().nullable(),
  createdAt: z.string().datetime(),
  organizerName: z.string(),
});

export type RegistryPublicView = z.infer<typeof registryPublicViewSchema>;
