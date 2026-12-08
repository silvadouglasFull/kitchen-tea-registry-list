"use server";

import { getAuthenticatedUser } from "@/lib/session";
import { createRegistrySchema } from "../schemas/create-registry.schema";
import { registryService } from "../services/registry-service";
import type { Registry } from "../../domain/schemas/registry.schema";

export type ActionResult<T = void> = {
  success: boolean;
  error?: string;
  data?: T;
};

/**
 * Server Action — create a new Gift Registry for the signed-in organizer.
 */
export async function createRegistryAction(
  rawInput: unknown,
): Promise<ActionResult<Registry>> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return { success: false, error: "You must be signed in to create a registry." };
  }

  const parsed = createRegistrySchema.safeParse(rawInput);
  if (!parsed.success) {
    return { success: false, error: "Please check the form fields and try again." };
  }

  try {
    const registry = await registryService.create(user.id, parsed.data);
    return { success: true, data: registry };
  } catch (err) {
    console.error("[createRegistryAction]", err instanceof Error ? err.message : err);
    return {
      success: false,
      error: "Unable to create the registry right now. Please try again.",
    };
  }
}
