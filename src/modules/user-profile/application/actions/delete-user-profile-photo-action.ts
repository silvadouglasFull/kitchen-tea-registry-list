"use server";

import { getAuthenticatedUser } from "@/lib/session";
import { userProfileService } from "../services/user-profile-service";

export type ActionResult<T = void> = {
  success: boolean;
  error?: string;
  data?: T;
};

/**
 * Server Action — delete the signed-in organizer's profile photo (SPEC-010, SPEC-012).
 *
 * Soft-deletes the `userProfiles` record and removes the R2/Garage object when
 * `storageProvider` is `"r2"`. No arguments required beyond the session.
 */
export async function deleteUserProfilePhotoAction(): Promise<ActionResult> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return { success: false, error: "You must be signed in to remove your profile photo." };
  }

  try {
    await userProfileService.deleteByUserId(user.id);
    return { success: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[deleteUserProfilePhotoAction]", message);
    return {
      success: false,
      error: "Unable to remove your profile photo right now. Please try again.",
    };
  }
}
