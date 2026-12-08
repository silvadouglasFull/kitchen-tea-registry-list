import { z } from "zod";

export const createAuthAccountSchema = z.object({
  userId: z.string().uuid(),
  provider: z.string().trim().min(1).max(50),
  providerUserId: z.string().trim().min(1).max(255),
});

export type CreateAuthAccountInput = z.infer<typeof createAuthAccountSchema>;
