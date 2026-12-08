"use server";

import { getAuthenticatedUser } from "@/lib/session";
import { ALLOWED_MIME_TYPES, type AllowedMimeType } from "@/modules/storage/storage.types";
import { userProfileService } from "../services/user-profile-service";
import type { UserProfilePhoto } from "../../domain/schemas/user-profile.schema";

export type ActionResult<T = void> = {
  success: boolean;
  error?: string;
  data?: T;
};

/**
 * Server Action — update the signed-in organizer's profile photo (SPEC-010, SPEC-012).
 *
 * Accepts a `FormData` payload with a single `"photo"` File entry.
 * Validates the MIME type client-side claim before delegating to the service.
 * Returns the new `publicUrl` on success.
 */
export async function updateUserProfilePhotoAction(
  formData: FormData,
): Promise<ActionResult<UserProfilePhoto>> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return { success: false, error: "You must be signed in to update your profile photo." };
  }

  const file = formData.get("photo");
  if (!(file instanceof File)) {
    return { success: false, error: "Please select a photo file to upload." };
  }

  const mimeType = file.type;
  if (!(ALLOWED_MIME_TYPES as readonly string[]).includes(mimeType)) {
    return {
      success: false,
      error: `File type "${mimeType}" is not supported. Please upload a JPEG, PNG, WebP, or GIF.`,
    };
  }

  const extension = mimeType.split("/")[1] ?? "bin";

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const result = await userProfileService.updateByUserId(user.id, {
      buffer,
      mimeType: mimeType as AllowedMimeType,
      fileExtension: extension,
    });
    return { success: true, data: result };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    // Log the technical detail server-side; never expose it to the client.
    console.error("[updateUserProfilePhotoAction]", message);
    return {
      success: false,
      error: "Unable to update your profile photo right now. Please try again.",
    };
  }
}
