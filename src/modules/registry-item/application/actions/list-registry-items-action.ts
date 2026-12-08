"use server";

import { getAuthenticatedUser } from "@/lib/session";
import { registryItemService } from "../services/registry-item-service";
import type { RegistryItem } from "../../domain/schemas/registry-item.schema";

export type ActionResult<T = void> = {
  success: boolean;
  error?: string;
  data?: T;
};

/**
 * Server Action — list all active items for a registry the organizer owns.
 * Returns the item-view projection (omitting id, registryId, userId, deletedAt, updatedAt).
 */
export async function listRegistryItemsAction(
  registryId: string,
): Promise<ActionResult<RegistryItem[]>> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return { success: false, error: "You must be signed in to view registry items." };
  }

  try {
    const items = await registryItemService.listByRegistryId(registryId, user.id);
    return { success: true, data: items };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[listRegistryItemsAction]", message);

    if (message.includes("permission")) {
      return { success: false, error: "You do not have permission to view items in this registry." };
    }
    return {
      success: false,
      error: "Unable to load registry items right now. Please try again.",
    };
  }
}
