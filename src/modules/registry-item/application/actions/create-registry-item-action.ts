"use server";

import { getAuthenticatedUser } from "@/lib/session";
import { ALLOWED_MIME_TYPES, type AllowedMimeType } from "@/modules/storage/storage.types";
import { createRegistryItemSchema } from "../schemas/create-registry-item.schema";
import { registryItemService } from "../services/registry-item-service";
import type { RegistryItemInternal } from "../../domain/schemas/registry-item.schema";

export type ActionResult<T = void> = {
  success: boolean;
  error?: string;
  data?: T;
};

/**
 * Server Action — add a new item to a Gift Registry.
 *
 * Accepts a FormData payload with:
 *   - "registryId" (string)
 *   - "name"       (string)
 *   - "notes"      (string, optional)
 *   - "shopUrl"    (string, optional)
 *   - "photo"      (File, optional)
 */
export async function createRegistryItemAction(
  formData: FormData,
): Promise<ActionResult<RegistryItemInternal>> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return { success: false, error: "You must be signed in to add items to a registry." };
  }

  const registryId = formData.get("registryId");
  if (typeof registryId !== "string" || !registryId) {
    return { success: false, error: "Registry ID is required." };
  }

  const rawInput = {
    name: formData.get("name"),
    notes: formData.get("notes") ?? undefined,
    shopUrl: formData.get("shopUrl") ?? undefined,
  };

  const parsed = createRegistryItemSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { success: false, error: "Please check the item fields and try again." };
  }

  const photoFile = formData.get("photo");
  let photo: { buffer: Buffer; mimeType: AllowedMimeType; fileExtension: string } | undefined;

  if (photoFile instanceof File && photoFile.size > 0) {
    const mimeType = photoFile.type;
    if (!(ALLOWED_MIME_TYPES as readonly string[]).includes(mimeType)) {
      return {
        success: false,
        error: `File type "${mimeType}" is not supported. Please upload a JPEG, PNG, WebP, or GIF.`,
      };
    }
    photo = {
      buffer: Buffer.from(await photoFile.arrayBuffer()),
      mimeType: mimeType as AllowedMimeType,
      fileExtension: mimeType.split("/")[1] ?? "bin",
    };
  }

  try {
    const item = await registryItemService.create(registryId, user.id, parsed.data, photo);
    return { success: true, data: item };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[createRegistryItemAction]", message);

    if (message.includes("permission")) {
      return { success: false, error: "You do not have permission to add items to this registry." };
    }
    if (message.includes("not found")) {
      return { success: false, error: "Registry not found." };
    }
    return {
      success: false,
      error: "Unable to add the item right now. Please try again.",
    };
  }
}
