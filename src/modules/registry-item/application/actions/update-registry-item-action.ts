"use server";

import { getAuthenticatedUser } from "@/lib/session";
import { ALLOWED_MIME_TYPES, type AllowedMimeType } from "@/modules/storage/storage.types";
import { updateRegistryItemSchema } from "../schemas/update-registry-item.schema";
import { registryItemService } from "../services/registry-item-service";
import type { RegistryItem } from "../../domain/schemas/registry-item.schema";

export type ActionResult<T = void> = {
  success: boolean;
  error?: string;
  data?: T;
};

/**
 * Server Action — update an existing Registry Item.
 *
 * Accepts a FormData payload with:
 *   - "itemId"   (string)
 *   - "name"     (string, optional)
 *   - "notes"    (string, optional)
 *   - "shopUrl"  (string, optional)
 *   - "photo"    (File, optional — replaces the existing photo)
 */
export async function updateRegistryItemAction(
  formData: FormData,
): Promise<ActionResult<RegistryItem>> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return { success: false, error: "You must be signed in to update a registry item." };
  }

  const itemId = formData.get("itemId");
  if (typeof itemId !== "string" || !itemId) {
    return { success: false, error: "Item ID is required." };
  }

  const rawInput = {
    name: formData.get("name") ?? undefined,
    notes: formData.get("notes") ?? undefined,
    shopUrl: formData.get("shopUrl") ?? undefined,
  };

  const parsed = updateRegistryItemSchema.safeParse(rawInput);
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
    const item = await registryItemService.update(itemId, user.id, parsed.data, photo);
    return { success: true, data: item };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[updateRegistryItemAction]", message);

    if (message.includes("permission")) {
      return { success: false, error: "You do not have permission to update this item." };
    }
    if (message.includes("not found")) {
      return { success: false, error: "Registry item not found." };
    }
    return {
      success: false,
      error: "Unable to update the item right now. Please try again.",
    };
  }
}
