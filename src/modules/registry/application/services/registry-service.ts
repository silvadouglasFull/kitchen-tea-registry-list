import type { CreateRegistryInput } from "../schemas/create-registry.schema";
import type { UpdateRegistryInput } from "../schemas/update-registry.schema";
import type {
  Registry,
  RegistryOrganizerView,
  RegistryPublicView,
} from "../../domain/schemas/registry.schema";
import { registryRepository } from "../../infrastructure/repositories/registry-repository";

/**
 * Registry service — business rules only (SPEC-011, ADR-011).
 * Delegates persistence to registryRepository.
 * Enforces ownership, slug generation, and projection rules.
 */
export const registryService = {
  /**
   * Creates a new registry for the authenticated organizer.
   * Generates a unique URL-safe slug from the title, appending a random
   * suffix on collisions (up to 5 attempts before throwing).
   */
  async create(userId: string, input: CreateRegistryInput): Promise<Registry> {
    const slug = await generateUniqueSlug(input.title);
    return registryRepository.create(userId, slug, input);
  },

  /**
   * Updates an existing registry after verifying ownership.
   * Throws when the registry does not exist or is not owned by userId.
   */
  async update(id: string, userId: string, input: UpdateRegistryInput): Promise<Registry> {
    const existing = await registryRepository.findById(id);
    if (!existing) {
      throw new Error("Registry not found.");
    }
    if (existing.userId !== userId) {
      throw new Error("You do not have permission to update this registry.");
    }

    const updated = await registryRepository.update(id, input);
    if (!updated) {
      throw new Error("Registry update failed.");
    }
    return updated;
  },

  /**
   * Soft-deletes a registry after verifying ownership.
   */
  async delete(id: string, userId: string): Promise<void> {
    const existing = await registryRepository.findById(id);
    if (!existing) {
      throw new Error("Registry not found.");
    }
    if (existing.userId !== userId) {
      throw new Error("You do not have permission to delete this registry.");
    }
    await registryRepository.softDelete(id);
  },

  /**
   * Returns all active registries owned by the organizer (organizer view).
   */
  async listByUserId(userId: string): Promise<RegistryOrganizerView[]> {
    return registryRepository.listByUserId(userId);
  },

  /**
   * Returns the slug for a registry the organizer owns.
   * Used when the organizer triggers the share action — slug is never
   * revealed until this is explicitly called (SPEC-012).
   */
  async getShareSlug(id: string, userId: string): Promise<string> {
    const slug = await registryRepository.findSlugByIdAndUserId(id, userId);
    if (!slug) {
      throw new Error("Registry not found or you do not have permission to share it.");
    }
    return slug;
  },

  /**
   * Public guest lookup by slug — returns the narrow guest projection.
   * Returns null for missing, soft-deleted, or expired registries.
   */
  async getPublicBySlug(slug: string): Promise<RegistryPublicView | null> {
    return registryRepository.findPublicBySlug(slug);
  },
};

// ── Slug generation ──────────────────────────────────────────────────────────

/**
 * Converts a title to a URL-safe slug, e.g. "Ana & João" → "ana-joao".
 */
function titleToSlug(title: string): string {
  return title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")  // strip diacritics
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

/**
 * Generates a unique slug, appending a random 4-char hex suffix on collisions.
 * Tries up to 5 times before giving up.
 */
async function generateUniqueSlug(title: string): Promise<string> {
  const base = titleToSlug(title);

  for (let attempt = 0; attempt < 5; attempt++) {
    const candidate =
      attempt === 0 ? base : `${base}-${Math.random().toString(16).slice(2, 6)}`;

    const taken = await registryRepository.slugExists(candidate);
    if (!taken) return candidate;
  }

  throw new Error("Could not generate a unique slug for this registry title. Please try a different title.");
}
