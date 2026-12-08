import { storageService } from "@/modules/storage/application/storage-service";
import type { AllowedMimeType } from "@/modules/storage/storage.types";
import type { CreateUserProfileInput } from "../schemas/create-user-profile.schema";
import type { UpdateUserProfileInput } from "../schemas/update-user-profile.schema";
import type { UserProfilePhoto } from "../../domain/schemas/user-profile.schema";
import { userProfileRepository } from "../../infrastructure/repositories/user-profile-repository";

/**
 * User profile service — business rules only (SPEC-010 / ADR-010).
 *
 * Strictly four operations; delegates persistence to `userProfileRepository`
 * and file I/O to `storageService`. When an R2 object is replaced or deleted
 * the old file is removed from storage to prevent orphaned objects.
 */
export const userProfileService = {
  /**
   * Persists a profile photo record from an already-resolved URL
   * (e.g. seeding Google avatar on first login).
   */
  async create(input: CreateUserProfileInput): Promise<void> {
    await userProfileRepository.create(input);
  },

  /**
   * Uploads a new profile photo to R2/Garage, then updates the database record.
   * Cleans up the previous R2 object when `storageProvider` was `"r2"`.
   */
  async updateByUserId(
    userId: string,
    file: { buffer: Buffer; mimeType: AllowedMimeType; fileExtension: string },
  ): Promise<UserProfilePhoto> {
    const { publicUrl: newPublicUrl } = await storageService.uploadOrganizerProfilePhoto({
      organizerId: userId,
      fileBuffer: file.buffer,
      mimeType: file.mimeType,
      fileExtension: file.fileExtension,
    });

    const updateInput: UpdateUserProfileInput = {
      storageProvider: "r2",
      publicUrl: newPublicUrl,
    };

    const previous = await userProfileRepository.updateByUserId(userId, updateInput);

    if (previous === null) {
      // No existing record — create a fresh one instead.
      await userProfileRepository.create({
        userId,
        storageProvider: "r2",
        publicUrl: newPublicUrl,
      });
    } else if (previous.previousStorageProvider === "r2") {
      // Remove the old file; ignore errors so a failed cleanup never blocks the response.
      await storageService.deleteByPublicUrl(previous.previousPublicUrl).catch(() => undefined);
    }

    return { publicUrl: newPublicUrl };
  },

  /**
   * Soft-deletes the profile photo record and removes the R2 object when applicable.
   */
  async deleteByUserId(userId: string): Promise<void> {
    const deleted = await userProfileRepository.deleteByUserId(userId);
    if (deleted && deleted.storageProvider === "r2") {
      await storageService.deleteByPublicUrl(deleted.publicUrl).catch(() => undefined);
    }
  },

  /**
   * Returns `{ publicUrl }` for the active profile photo of a userId.
   */
  async findPublicUrlByUserId(userId: string): Promise<UserProfilePhoto> {
    return userProfileRepository.findPublicUrlByUserId(userId);
  },
};
