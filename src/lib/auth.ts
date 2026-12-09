import NextAuth, { type NextAuthOptions } from "next-auth";
import type { Account, Profile, Session } from "next-auth";
import type { JWT } from "next-auth/jwt";
import GoogleProvider from "next-auth/providers/google";
import { authenticationService } from "@/modules/authentication/application/services/authentication-service";

/**
 * NextAuth.js v4 configuration (SPEC-004, ADR-004).
 *
 * Google OAuth 2.0 is the only supported provider for this PoC.
 * All sensitive credentials stay server-side; the JWT session embeds only
 * the application `userId` (UUID from the `users` table).
 *
 * Environment variables required:
 *   AUTH_SECRET        — used as the NextAuth secret
 *   AUTH_GOOGLE_ID     — Google OAuth client ID
 *   AUTH_GOOGLE_SECRET — Google OAuth client secret
 */

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name: string;
      email: string;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    userId: string;
  }
}

/** Extended Google profile shape including the avatar picture field. */
interface GoogleProfile extends Profile {
  picture?: string;
}

export const authOptions: NextAuthOptions = {
  secret: process.env.AUTH_SECRET,

  providers: [
    GoogleProvider({
      clientId: process.env.AUTH_GOOGLE_ID ?? "",
      clientSecret: process.env.AUTH_GOOGLE_SECRET ?? "",
    }),
  ],

  callbacks: {
    /**
     * Called after Google returns a successful token.
     * Resolves or creates the application user and persists the Google account
     * link. Any error here returns `false`, blocking the sign-in without
     * leaking details to the browser.
     */
    async signIn({
      account,
      profile,
    }: {
      account: Account | null;
      profile?: Profile;
    }): Promise<boolean> {
      if (!account || !profile || !profile.email) return false;

      const googleProfile = profile as GoogleProfile;
      // Both `email` and `name` are known non-null: `email` is guarded above,
      // and `name` falls back to `email` which is verified non-null.
      const email = googleProfile.email as string;
      const name = (googleProfile.name ?? email) as string;

      try {
        await authenticationService.resolveOrCreateGoogleUser({
          providerUserId: account.providerAccountId,
          name,
          email,
          avatarUrl: googleProfile.picture ?? null,
        });
        return true;
      } catch (err) {
        console.error("[next-auth][signIn] resolveOrCreateGoogleUser failed:", err);
        return false;
      }
    },

    /**
     * Embeds the application `userId` into the JWT on first sign-in so
     * subsequent requests don't need an extra database lookup.
     */
    async jwt({
      token,
      account,
      profile,
    }: {
      token: JWT;
      account: Account | null;
      profile?: Profile;
    }): Promise<JWT> {
      if (account && profile?.email) {
        const { userRepository } = await import(
          "@/modules/authentication/infrastructure/repositories/user-repository"
        );
        const user = await userRepository.findByEmail(profile.email);
        if (user) {
          token.userId = user.id;
        }
      }
      return token;
    },

    /**
     * Exposes `session.user.id` (the application UUID) to server components
     * and Server Actions via `getServerSession`.
     */
    async session({
      session,
      token,
    }: {
      session: Session;
      token: JWT;
    }): Promise<Session> {
      if (token.userId) {
        session.user.id = token.userId;
      }
      return session;
    },
  },

  pages: {
    signIn: "/auth/sign-in",
  },
};

export default NextAuth(authOptions);
