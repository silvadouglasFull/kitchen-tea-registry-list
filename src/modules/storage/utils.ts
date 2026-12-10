
/**
 * Builds the S3 object key for a registry item photo.
 * Uses a UUID segment to prevent collisions on re-uploads.
 */
export function buildRegistryItemKey(
    registryId: string,
    itemId: string,
    uuid: string,
    extension: string,
): string {
    return `registries/${registryId}/items/${itemId}/${uuid}.${extension}`;
}

/**
 * Builds the S3 object key for an organizer profile photo.
 */
export function buildOrganizerProfileKey(
    organizerId: string,
    uuid: string,
    extension: string,
): string {
    return `organizers/${organizerId}/profile/${uuid}.${extension}`;
}

/**
 * Extrai a objectKey de uma URL completa do S3/Garage/R2.
 *
 * Exemplos suportados:
 * - Path-style (Garage): http://localhost:3900/kitchen-tea-local/registries/123/foto.webp
 *   -> Retorna: "registries/123/foto.webp"
 * - Virtual-hosted (R2/CDN): https://seusite.com
 *   -> Retorna: "registries/123/foto.webp"
 */
export function extractObjectKeyFromUrl(
    imageUrl: string,
    bucketName = "kitchen-tea-local"
): string {
    try {
        if (!imageUrl.startsWith("http://") && !imageUrl.startsWith("https://")) {
            return imageUrl.replace(/^\/+/, "");
        }
        const url = new URL(imageUrl);
        let pathname = decodeURIComponent(url.pathname).replace(/^\/+/, "");
        const bucketPrefix = `${bucketName}/`;
        if (pathname.startsWith(bucketPrefix)) {
            pathname = pathname.slice(bucketPrefix.length);
        }
        return pathname;
    } catch {
        return imageUrl;
    }
}