"use server";

import { getAuthenticatedUser } from "@/lib/session";
import { registryItemService } from "../services/registry-item-service";

export type ActionResult<T = void> = {
  success: boolean;
  error?: string;
  data?: T;
};

/**
 * Server Action — remove the photo from a Registry Item and delete the R2 object.
 */
export async function deleteRegistryItemPhotoAction(itemId: string): Promise<ActionResult> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return { success: false, error: "You must be signed in to remove an item photo." };
  }

  try {
    await registryItemService.deleteItemPhoto(itemId, user.id);
    return { success: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[deleteRegistryItemPhotoAction]", message);

    if (message.includes("permission")) {
      return { success: false, error: "You do not have permission to modify this item." };
    }
    if (message.includes("not found")) {
      return { success: false, error: "Registry item not found." };
    }
    return {
      success: false,
      error: "Unable to remove the photo right now. Please try again.",
    };
  }
}
