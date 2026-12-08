import { z } from "zod";
import { createAuthAccountSchema } from "../../application/schemas/create-auth-account.schema";

export const authAccountSchema = createAuthAccountSchema.extend({
  id: z.string().uuid(),
  createdAt: z.string().datetime(),
});

export type AuthAccount = z.infer<typeof authAccountSchema>;
