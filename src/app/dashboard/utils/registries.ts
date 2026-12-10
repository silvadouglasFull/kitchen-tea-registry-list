import { RegistryItem, RegistryItemInternal } from "@/modules/registry-item/domain/schemas/registry-item.schema";
import { getInternalImageUrl } from "@/modules/storage/infrastructure/cloudflare-r2/r2-storage-provider";
import { extractObjectKeyFromUrl } from "@/modules/storage/utils";

export async function listItemsWithTheResolvedPublicImageURL(items: RegistryItemInternal[] | RegistryItem[]) {
    return Promise.all(items.map(async (item) => {
        if (!item.imageUrl) {
            return item
        }
        try {
            const objectKey = extractObjectKeyFromUrl(item.imageUrl)
            return {
                ...item,
                imageUrl: await getInternalImageUrl(objectKey)
            }
        } catch {
            return item
        }
    }))
}