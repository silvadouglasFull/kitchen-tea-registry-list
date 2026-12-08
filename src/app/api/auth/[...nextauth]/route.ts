import nextAuthHandler from "@/lib/auth";

/**
 * NextAuth.js v4 catch-all API route (SPEC-004).
 *
 * Handles:
 *   GET  /api/auth/signin
 *   GET  /api/auth/signout
 *   GET  /api/auth/callback/google
 *   GET  /api/auth/session
 *   … and all other NextAuth internal endpoints.
 */
export { nextAuthHandler as GET, nextAuthHandler as POST };
