import { storageService } from "@/modules/storage/application/storage-service";
import type { AllowedMimeType } from "@/modules/storage/storage.types";
import { registryRepository } from "@/modules/registry/infrastructure/repositories/registry-repository";
import type { CreateRegistryItemInput } from "../schemas/create-registry-item.schema";
import type { UpdateRegistryItemInput } from "../schemas/update-registry-item.schema";
import type { RegistryItem, RegistryItemInternal } from "../../domain/schemas/registry-item.schema";
import { registryItemRepository } from "../../infrastructure/repositories/registry-item-repository";

/**
 * Optional photo file supplied for upload or replacement.
 */
export interface ItemPhotoFile {
  buffer: Buffer;
  mimeType: AllowedMimeType;
  fileExtension: string;
}

/**
 * Registry item service — business rules only (SPEC-011, ADR-011).
 * Enforces registry ownership, coordinates storage upload/cleanup,
 * and applies compensating deletes when DB persistence fails after upload.
 */
export const registryItemService = {
  /**
   * Adds a new item to a registry the organizer owns.
   * Optionally uploads a product photo to R2 before persisting.
   * If DB insert fails after a successful upload, deletes the orphaned object.
   */
  async create(
    registryId: string,
    userId: string,
    input: CreateRegistryItemInput,
    photo?: ItemPhotoFile,
  ): Promise<RegistryItemInternal> {
    await assertRegistryOwnership(registryId, userId);

    let uploadedUrl: string | undefined;

    if (photo) {
      // We need the item id for the object key strategy, but the item doesn't
      // exist yet. Use a placeholder id — the actual item id is embedded in
      // the key only after creation. To follow the spec key pattern exactly
      // we create the item first (without imageUrl), upload using the new id,
      // then update imageUrl in a second write.
      const item = await registryItemRepository.create(registryId, userId, input);

      try {
        const result = await storageService.uploadRegistryItemPhoto({
          registryId,
          itemId: item.id,
          fileBuffer: photo.buffer,
          mimeType: photo.mimeType,
          fileExtension: photo.fileExtension,
        });
        uploadedUrl = result.publicUrl;
      } catch (uploadErr) {
        // Upload failed — soft-delete the item stub and re-throw.
        await registryItemRepository.softDelete(item.id).catch(() => undefined);
        throw uploadErr;
      }

      // Persist imageUrl.
      const updated = await registryItemRepository.update(item.id, {}, uploadedUrl);
      if (!updated) {
        // DB update failed — clean up the uploaded object.
        await storageService.deleteByPublicUrl(uploadedUrl).catch(() => undefined);
        throw new Error("Failed to persist the item image URL.");
      }

      return updated.updated;
    }

    return registryItemRepository.create(registryId, userId, input);
  },

  /**
   * Updates an item after verifying registry ownership.
   * Optionally replaces the product photo (cleans up the old R2 object).
   * If DB update fails after a new upload, deletes the orphaned object.
   */
  async update(
    itemId: string,
    userId: string,
    input: UpdateRegistryItemInput,
    photo?: ItemPhotoFile,
  ): Promise<RegistryItem> {
    const item = await registryItemRepository.findById(itemId);
    if (!item) throw new Error("Registry item not found.");
    if (item.userId !== userId) {
      throw new Error("You do not have permission to update this item.");
    }

    let newImageUrl: string | undefined;

    if (photo) {
      const result = await storageService.uploadRegistryItemPhoto({
        registryId: item.registryId,
        itemId: item.id,
        fileBuffer: photo.buffer,
        mimeType: photo.mimeType,
        fileExtension: photo.fileExtension,
      });
      newImageUrl = result.publicUrl;
    }

    const result = await registryItemRepository.update(item.id, input, newImageUrl);

    if (!result) {
      // DB update failed after upload — clean up the orphan.
      if (newImageUrl) {
        await storageService.deleteByPublicUrl(newImageUrl).catch(() => undefined);
      }
      throw new Error("Registry item update failed.");
    }

    // Clean up the previous R2 object when it was replaced.
    if (newImageUrl && result.previousImageUrl) {
      await storageService.deleteByPublicUrl(result.previousImageUrl).catch(() => undefined);
    }

    return toView(result.updated);
  },

  /**
   * Soft-deletes an item after verifying registry ownership.
   * Cleans up the associated R2 object when present.
   */
  async delete(itemId: string, userId: string): Promise<void> {
    const item = await registryItemRepository.findById(itemId);
    if (!item) throw new Error("Registry item not found.");
    if (item.userId !== userId) {
      throw new Error("You do not have permission to delete this item.");
    }

    const deleted = await registryItemRepository.softDelete(itemId);
    if (deleted?.imageUrl) {
      await storageService.deleteByPublicUrl(deleted.imageUrl).catch(() => undefined);
    }
  },

  /**
   * Lists all active items for a registry, with the item-view projection.
   * Verifies registry ownership for the organizer view.
   */
  async listByRegistryId(registryId: string, userId: string): Promise<RegistryItem[]> {
    await assertRegistryOwnership(registryId, userId);
    return registryItemRepository.listByRegistryId(registryId);
  },

  /**
   * Lists all active items for a registry with the full internal shape
   * (including id). Used in the organizer dashboard for item mutations.
   */
  async listInternalByRegistryId(
    registryId: string,
    userId: string,
  ): Promise<RegistryItemInternal[]> {
    await assertRegistryOwnership(registryId, userId);
    return registryItemRepository.listInternalByRegistryId(registryId);
  },

  /**
   * Lists active items for a public guest view — no ownership check needed
   * since the registry is already verified as public in the registry service.
   */
  async listPublicByRegistryId(registryId: string): Promise<RegistryItem[]> {
    return registryItemRepository.listByRegistryId(registryId);
  },

  /**
   * Removes the photo from an item, cleaning up the R2 object.
   */
  async deleteItemPhoto(itemId: string, userId: string): Promise<void> {
    const item = await registryItemRepository.findById(itemId);
    if (!item) throw new Error("Registry item not found.");
    if (item.userId !== userId) {
      throw new Error("You do not have permission to modify this item.");
    }

    if (!item.imageUrl) return;

    const result = await registryItemRepository.update(item.id, {}, null);
    if (result && item.imageUrl) {
      await storageService.deleteByPublicUrl(item.imageUrl).catch(() => undefined);
    }
  },
};

// ── Helpers ──────────────────────────────────────────────────────────────────

async function assertRegistryOwnership(registryId: string, userId: string): Promise<void> {
  const registry = await registryRepository.findById(registryId);
  if (!registry) throw new Error("Registry not found.");
  if (registry.userId !== userId) {
    throw new Error("You do not have permission to manage items in this registry.");
  }
}

function toView(item: RegistryItemInternal): RegistryItem {
  return {
    name: item.name,
    notes: item.notes,
    shopUrl: item.shopUrl,
    imageUrl: item.imageUrl,
    createdAt: item.createdAt,
  };
}
