import { z } from "zod";

/**
 * Narrow output projection for a user's profile photo (SPEC-010).
 * Only `publicUrl` is ever returned to callers — internal fields are never
 * exposed beyond the repository layer.
 */
export const userProfilePhotoSchema = z.object({
  publicUrl: z.string().url().nullable(),
});

export type UserProfilePhoto = z.infer<typeof userProfilePhotoSchema>;
