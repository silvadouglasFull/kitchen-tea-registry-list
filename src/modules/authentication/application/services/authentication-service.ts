import { userProfileService } from "@/modules/user-profile/application/services/user-profile-service";
import { authAccountRepository } from "../../infrastructure/repositories/auth-account-repository";
import { userRepository } from "../../infrastructure/repositories/user-repository";
import type { User } from "../../domain/schemas/user.schema";

/**
 * Parameters supplied by the Google OAuth callback.
 */
export interface GoogleSignInParams {
  providerUserId: string;
  name: string;
  email: string;
  /** Google avatar URL — used to seed an initial profile photo record. */
  avatarUrl: string | null;
}

/**
 * Authentication service (ADR-004, ADR-009, SPEC-004, SPEC-009).
 *
 * Resolves or creates the application user and linked Google auth account
 * during the OAuth sign-in callback. On first sign-in it also seeds an
 * initial `userProfiles` row using the Google avatar URL so the organizer
 * dashboard can show a profile photo immediately.
 */
export const authenticationService = {
  /**
   * Called once per Google OAuth callback.
   *
   * Flow:
   * 1. Look up the auth account by (provider, providerUserId).
   * 2a. If found → return the linked user.
   * 2b. If not found → look up an existing user by email or create a new one,
   *     then create the linked auth account, and seed the profile photo.
   */
  async resolveOrCreateGoogleUser(params: GoogleSignInParams): Promise<User> {
    const existingAccount = await authAccountRepository.findByProviderUserId(
      "google",
      params.providerUserId,
    );

    if (existingAccount) {
      const user = await userRepository.findByEmail(params.email);
      if (!user) {
        throw new Error(
          `Auth account exists for providerUserId ${params.providerUserId} but no user found for email ${params.email}.`,
        );
      }
      return user;
    }

    // No linked account — resolve or create the core user record.
    let user = await userRepository.findByEmail(params.email);
    if (!user) {
      user = await userRepository.create({ name: params.name, email: params.email });
    }

    // Link the Google account.
    await authAccountRepository.create({
      userId: user.id,
      provider: "google",
      providerUserId: params.providerUserId,
    });

    // Seed an initial profile photo from the Google avatar when available
    // and the user does not already have a profile photo record.
    if (params.avatarUrl) {
      const existing = await userProfileService.findPublicUrlByUserId(user.id);
      if (!existing.publicUrl) {
        await userProfileService.create({
          userId: user.id,
          storageProvider: "google-login",
          publicUrl: params.avatarUrl,
        });
      }
    }

    return user;
  },
};
