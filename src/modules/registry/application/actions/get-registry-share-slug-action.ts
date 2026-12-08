"use server";

import { getAuthenticatedUser } from "@/lib/session";
import { registryService } from "../services/registry-service";

export type ActionResult<T = void> = {
  success: boolean;
  error?: string;
  data?: T;
};

/**
 * Server Action — reveal the shareable slug for a registry owned by the
 * signed-in organizer. The slug is returned only on explicit request,
 * never included in list views (SPEC-012).
 */
export async function getRegistryShareSlugAction(
  id: string,
): Promise<ActionResult<{ slug: string }>> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return { success: false, error: "You must be signed in to share a registry." };
  }

  try {
    const slug = await registryService.getShareSlug(id, user.id);
    return { success: true, data: { slug } };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[getRegistryShareSlugAction]", message);
    return {
      success: false,
      error: "Unable to retrieve the share link right now. Please try again.",
    };
  }
}
