import { z } from "zod";
import { createUserSchema } from "../../application/schemas/create-user.schema";

export const userSchema = createUserSchema.extend({
  id: z.string().uuid(),
  createdAt: z.string().datetime(),
});

export type User = z.infer<typeof userSchema>;
