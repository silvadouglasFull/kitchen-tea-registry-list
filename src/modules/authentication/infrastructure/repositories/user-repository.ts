import { eq } from "drizzle-orm";
import { db, users } from "@/shared/database";
import type { CreateUserInput } from "../../application/schemas/create-user.schema";
import type { User } from "../../domain/schemas/user.schema";

/**
 * User repository — Drizzle ORM persistence only (ADR-009, SPEC-009).
 * No business rules here; callers receive domain-shaped objects.
 */
export const userRepository = {
  /**
   * Finds a user by their email address.
   * Returns `null` when no match is found.
   */
  async findByEmail(email: string): Promise<User | null> {
    const [row] = await db.select().from(users).where(eq(users.email, email.toLowerCase())).limit(1);
    if (!row) return null;
    return {
      id: row.id,
      name: row.name,
      email: row.email,
      createdAt: row.createdAt.toISOString(),
    };
  },

  /**
   * Creates a new user record.
   */
  async create(input: CreateUserInput): Promise<User> {
    const [row] = await db
      .insert(users)
      .values({ name: input.name, email: input.email.toLowerCase() })
      .returning();
    return {
      id: row.id,
      name: row.name,
      email: row.email,
      createdAt: row.createdAt.toISOString(),
    };
  },
};
