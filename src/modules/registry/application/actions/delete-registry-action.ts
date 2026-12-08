"use server";

import { getAuthenticatedUser } from "@/lib/session";
import { registryService } from "../services/registry-service";

export type ActionResult<T = void> = {
  success: boolean;
  error?: string;
  data?: T;
};

/**
 * Server Action — soft-delete a Gift Registry owned by the signed-in organizer.
 */
export async function deleteRegistryAction(id: string): Promise<ActionResult> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return { success: false, error: "You must be signed in to delete a registry." };
  }

  try {
    await registryService.delete(id, user.id);
    return { success: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[deleteRegistryAction]", message);

    if (message.includes("permission")) {
      return { success: false, error: "You do not have permission to delete this registry." };
    }
    if (message.includes("not found")) {
      return { success: false, error: "Registry not found." };
    }
    return {
      success: false,
      error: "Unable to delete the registry right now. Please try again.",
    };
  }
}
