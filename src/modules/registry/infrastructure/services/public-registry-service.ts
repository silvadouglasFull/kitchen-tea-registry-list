import { Registry, RegistryPublicView } from "../../domain/schemas/registry.schema";
import { registryRepository } from "../repositories/registry-repository";

export async function findPublicRegistryBySlug(slug: string): Promise<RegistryPublicView | null> {
    const registry = await registryRepository.findPublicBySlug(slug)
    return registry
}
export async function getPublicRegistryIdBySlug(slug: string): Promise<Pick<Registry, 'id'>> {
    return await registryRepository.resolveTheRegistryIdFromSlug(slug)
}