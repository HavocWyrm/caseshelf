import "server-only";
import pool from "@/lib/db";
import { IMAGE_KIND } from "@/lib/helpers/lockableField";
import { imageTarget, MAX_IMAGE_BYTES, processImage, readLimited } from "@/lib/image/process";
import { imageExists, storeImage, touchImage } from "@/lib/image/store";
import { ProviderDetail, ProviderImage } from "@/lib/provider/provider";
import { findProviderImage, StoredImage } from "@/lib/repository/itemImage";
import { ImageKind, ItemType } from "@/types/item";

const DOWNLOAD_TIMEOUT_MS = 20_000;
const IMAGE_HOSTS = new Set(["image.tmdb.org", "images.igdb.com"]);

export type PreparedImage = StoredImage & { providerPath: string };

export type PreparedImages = {
    images: Partial<Record<ImageKind, PreparedImage>>;
    complete: boolean;
};

async function downloadImage(url: string): Promise<Buffer> {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" || !IMAGE_HOSTS.has(parsed.hostname)) {
        throw new Error(`Refusing to download an image from ${parsed.host}`);
    }
    const response = await fetch(parsed, { signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT_MS) });
    if (!response.ok || !response.body) throw new Error(`Image download failed (${response.status})`);
    return readLimited(response.body, MAX_IMAGE_BYTES);
}

async function fetchProviderImage(type: ItemType, kind: ImageKind, image: ProviderImage): Promise<PreparedImage> {
    const reusable = await findProviderImage(pool, kind, image.path);
    if (reusable && await imageExists(reusable.hash)) {
        await touchImage(reusable.hash);
        return { ...reusable, providerPath: image.path };
    }
    const processed = await processImage(await downloadImage(image.url), imageTarget(type, kind));
    const hash = await storeImage(processed.data);
    return { hash, width: processed.width, height: processed.height, providerPath: image.path };
}

export async function prepareProviderImages(itemId: number, detail: ProviderDetail): Promise<PreparedImages> {
    const [current, item] = await Promise.all([
        pool.query(`SELECT kind, provider_path, file_hash FROM item_image WHERE collection_item_id = $1`, [itemId]),
        pool.query(`SELECT locked_field FROM collection_item WHERE id = $1`, [itemId]),
    ]);
    const locked = new Set<string>(item.rows[0]?.locked_field ?? []);
    const prepared: PreparedImages = { images: {}, complete: true };

    for (const kind of IMAGE_KIND) {
        const image = detail.images[kind];
        if (!image || locked.has(kind)) continue;
        const existing = current.rows.find((row) => row.kind === kind);
        if (existing?.provider_path === image.path && await imageExists(existing.file_hash)) continue;
        try {
            prepared.images[kind] = await fetchProviderImage(detail.media_type, kind, image);
        } catch (error) {
            prepared.complete = false;
            console.warn(`Couldn't fetch the ${kind} for item ${itemId}:`, error instanceof Error ? error.message : error);
        }
    }
    return prepared;
}
