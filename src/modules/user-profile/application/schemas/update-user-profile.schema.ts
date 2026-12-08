import { z } from "zod";
import { storageProviderEnum } from "./create-user-profile.schema";

export const updateUserProfileSchema = z.object({
  storageProvider: storageProviderEnum,
  publicUrl: z.string().url(),
});

export type UpdateUserProfileInput = z.infer<typeof updateUserProfileSchema>;
