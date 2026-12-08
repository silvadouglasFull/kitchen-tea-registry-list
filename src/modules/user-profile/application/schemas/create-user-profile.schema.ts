import { z } from "zod";

export const storageProviderEnum = z.enum(["r2", "s3", "google-drive", "google-login"]);

export const createUserProfileSchema = z.object({
  userId: z.string().uuid(),
  storageProvider: storageProviderEnum,
  publicUrl: z.string().url(),
});

export type StorageProvider = z.infer<typeof storageProviderEnum>;
export type CreateUserProfileInput = z.infer<typeof createUserProfileSchema>;
