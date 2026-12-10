import { listItemsWithTheResolvedPublicImageURL } from "@/app/dashboard/utils/registries";
import { registryItemService } from "@/modules/registry-item/application/services/registry-item-service";
import { registryService } from "@/modules/registry/application/services/registry-service";
import { Registry, RegistryPublicView } from "@/modules/registry/domain/schemas/registry.schema";
import { findPublicRegistryBySlug, getPublicRegistryIdBySlug } from "@/modules/registry/infrastructure/services/public-registry-service";
import { PageProps } from './page-props.types';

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

export async function generateMetadata({ params }: PageProps) {
    const { slug } = await params;
    const data = await registryService.getPublicBySlug(slug);
    if (!data) return { title: "Registry not found" };
    return { title: `${data.title} — Kitchen Tea Registry` };
}

