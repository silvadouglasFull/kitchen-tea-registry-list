import { and, eq } from "drizzle-orm";
import { db, authAccounts } from "@/shared/database";
import type { CreateAuthAccountInput } from "../../application/schemas/create-auth-account.schema";
import type { AuthAccount } from "../../domain/schemas/auth-account.schema";

/**
 * Auth account repository — Drizzle ORM persistence only (ADR-009, SPEC-009).
 * Links federated provider identities to core user records.
 */
export const authAccountRepository = {
  /**
   * Finds an auth account by provider and providerUserId.
   * Returns `null` when no match is found.
   */
  async findByProviderUserId(
    provider: string,
    providerUserId: string,
  ): Promise<AuthAccount | null> {
    const [row] = await db
      .select()
      .from(authAccounts)
      .where(
        and(
          eq(authAccounts.provider, provider),
          eq(authAccounts.providerUserId, providerUserId),
        ),
      )
      .limit(1);

    if (!row) return null;
    return {
      id: row.id,
      userId: row.userId,
      provider: row.provider,
      providerUserId: row.providerUserId,
      createdAt: row.createdAt.toISOString(),
    };
  },

  /**
   * Creates a new auth account record linking a provider identity to a user.
   */
  async create(input: CreateAuthAccountInput): Promise<AuthAccount> {
    const [row] = await db
      .insert(authAccounts)
      .values({
        userId: input.userId,
        provider: input.provider,
        providerUserId: input.providerUserId,
      })
      .returning();
    return {
      id: row.id,
      userId: row.userId,
      provider: row.provider,
      providerUserId: row.providerUserId,
      createdAt: row.createdAt.toISOString(),
    };
  },
};
