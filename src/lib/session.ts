import { getServerSession } from "next-auth/next";
import { authOptions } from "./auth";

/**
 * Authenticated user shape returned by session helpers (SPEC-012, ADR-012).
 */
export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
}

/**
 * Returns the authenticated user from the current session, or `null` when
 * the request is unauthenticated.
 *
 * Use in Server Components and Server Actions where an optional session is
 * acceptable (e.g. public routes that render differently when logged in).
 */
export async function getAuthenticatedUser(): Promise<AuthenticatedUser | null> {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id || !session.user.name || !session.user.email) {
    return null;
  }

  return {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
  };
}

/**
 * Returns the authenticated user or throws when the session is missing.
 *
 * Use in Server Actions and protected route segments where an unauthenticated
 * request must be rejected before any domain logic runs.
 *
 * @throws {Error} when the session is absent or incomplete.
 */
export async function requireAuthenticatedUser(): Promise<AuthenticatedUser> {
  const user = await getAuthenticatedUser();
  if (!user) {
    throw new Error("Unauthenticated");
  }
  return user;
}
