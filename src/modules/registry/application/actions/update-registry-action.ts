"use server";

import { getAuthenticatedUser } from "@/lib/session";
import { updateRegistrySchema } from "../schemas/update-registry.schema";
import { registryService } from "../services/registry-service";
import type { Registry } from "../../domain/schemas/registry.schema";

export type ActionResult<T = void> = {
  success: boolean;
  error?: string;
  data?: T;
};

/**
 * Server Action — update an existing Gift Registry owned by the signed-in organizer.
 */
export async function updateRegistryAction(
  id: string,
  rawInput: unknown,
): Promise<ActionResult<Registry>> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return { success: false, error: "You must be signed in to update a registry." };
  }

  const parsed = updateRegistrySchema.safeParse(rawInput);
  if (!parsed.success) {
    return { success: false, error: "Please check the form fields and try again." };
  }

  try {
    const registry = await registryService.update(id, user.id, parsed.data);
    return { success: true, data: registry };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[updateRegistryAction]", message);

    if (message.includes("permission")) {
      return { success: false, error: "You do not have permission to update this registry." };
    }
    if (message.includes("not found")) {
      return { success: false, error: "Registry not found." };
    }
    return {
      success: false,
      error: "Unable to update the registry right now. Please try again.",
    };
  }
}
