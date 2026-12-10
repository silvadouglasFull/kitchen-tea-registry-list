import { registryItemService } from "@/modules/registry-item/application/services/registry-item-service";
import { RegistryItemInternal } from "@/modules/registry-item/domain/schemas/registry-item.schema";
import { listItemsWithTheResolvedPublicImageURL } from "../../utils/registries";

export async function getItemsByRegistryId(
    registryId: string,
    userId: string,
): Promise<RegistryItemInternal[]> {
    const items = await registryItemService.listInternalByRegistryId(registryId, userId);
    return listItemsWithTheResolvedPublicImageURL(items)
}