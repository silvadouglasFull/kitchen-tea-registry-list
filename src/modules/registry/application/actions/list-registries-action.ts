"use server";

import { getAuthenticatedUser } from "@/lib/session";
import { registryService } from "../services/registry-service";
import type { RegistryOrganizerView } from "../../domain/schemas/registry.schema";

export type ActionResult<T = void> = {
  success: boolean;
  error?: string;
  data?: T;
};

/**
 * Server Action — list all active registries for the signed-in organizer.
 * Returns the organizer view projection (without slug).
 */
export async function listRegistriesAction(): Promise<
  ActionResult<RegistryOrganizerView[]>
> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return { success: false, error: "You must be signed in to view your registries." };
  }

  try {
    const registries = await registryService.listByUserId(user.id);
    return { success: true, data: registries };
  } catch (err) {
    console.error("[listRegistriesAction]", err instanceof Error ? err.message : err);
    return {
      success: false,
      error: "Unable to load your registries right now. Please try again.",
    };
  }
}
