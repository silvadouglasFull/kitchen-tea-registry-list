"use server";

import { getAuthenticatedUser } from "@/lib/session";
import { registryItemService } from "../services/registry-item-service";

export type ActionResult<T = void> = {
  success: boolean;
  error?: string;
  data?: T;
};

/**
 * Server Action — soft-delete a Registry Item and clean up its R2 photo.
 */
export async function deleteRegistryItemAction(itemId: string): Promise<ActionResult> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return { success: false, error: "You must be signed in to remove a registry item." };
  }

  try {
    await registryItemService.delete(itemId, user.id);
    return { success: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[deleteRegistryItemAction]", message);

    if (message.includes("permission")) {
      return { success: false, error: "You do not have permission to remove this item." };
    }
    if (message.includes("not found")) {
      return { success: false, error: "Registry item not found." };
    }
    return {
      success: false,
      error: "Unable to remove the item right now. Please try again.",
    };
  }
}
