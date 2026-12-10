import { listItemsWithTheResolvedPublicImageURL } from "@/app/dashboard/utils/registries";
import { registryItemService } from "@/modules/registry-item/application/services/registry-item-service";
import { Registry, RegistryPublicView } from "@/modules/registry/domain/schemas/registry.schema";
import { findPublicRegistryBySlug, getPublicRegistryIdBySlug } from "@/modules/registry/infrastructure/services/public-registry-service";

export async function findPublicRegistry(slug: string): Promise<RegistryPublicView | null> {
    const registry = await findPublicRegistryBySlug(slug)
    return registry
}
export async function publicRegistryIdFromSlug(slug: string): Promise<Pick<Registry, 'id'>> {
    return await getPublicRegistryIdBySlug(slug)
}
export async function listPublicByRegistryId(publicRegistryId: string) {
    const items = await registryItemService.listPublicByRegistryId(publicRegistryId)
    return listItemsWithTheResolvedPublicImageURL(items)
}