"use server";
import pool, { withTransaction } from "@/lib/db";
import { startup } from "@/lib/startup";
import { isImageKind } from "@/lib/helpers/lockableField";
import { getProviderStatuses } from "@/lib/providerSetting";
import { applyMetadata } from "@/lib/provider/applyMetadata";
import { fetchDetail, isItemType, providerFor } from "@/lib/provider/lookup";
import { imageGroupIds } from "@/lib/repository/itemImage";
import { ImageKind, ImageResult } from "@/types/item";

// Bigint ids arrive from the page as strings.
export async function removeItemImage(rawItemId: number | string, kind: ImageKind): Promise<ImageResult> {
    const itemId = typeof rawItemId === "string" && /^\d{1,15}$/.test(rawItemId) ? Number(rawItemId) : rawItemId;
    if (typeof itemId !== "number" || !Number.isSafeInteger(itemId) || itemId <= 0 || !isImageKind(kind)) {
        return { ok: false, message: "Unknown item or image type." };
    }
    await startup();

    const groupIds = await withTransaction(async (client) => {
        const ids = await imageGroupIds(client, itemId);
        await client.query(`SELECT id FROM collection_item WHERE id = ANY($1::bigint[]) FOR UPDATE`, [ids]);
        await client.query(
            `DELETE FROM item_image WHERE collection_item_id = ANY($1::bigint[]) AND kind = $2 AND source = 'upload'`,
            [ids, kind]
        );
        await client.query(
            `UPDATE collection_item SET locked_field = array_remove(locked_field, $2), images_fetched_at = NULL
       WHERE id = ANY($1::bigint[])`,
            [ids, kind]
        );
        return ids;
    });
    if (groupIds.length === 0) return { ok: false, message: "That item no longer exists." };

    const result = await pool.query(
        `SELECT collectionItem.type, collectionItem.provider_id, game.platform_id
     FROM collection_item collectionItem
     LEFT JOIN game ON game.collection_item_id = collectionItem.id
     WHERE collectionItem.id = $1`,
        [itemId]
    );
    const item = result.rows[0];
    if (!item?.provider_id || !isItemType(item.type)) return { ok: true };
    const statuses = await getProviderStatuses();
    if (!statuses[providerFor(item.type).provider].configured) return { ok: true };

    try {
        const detail = await fetchDetail(item.type, item.provider_id, item.platform_id);
        for (const id of groupIds) await applyMetadata(id, detail);
        return { ok: true };
    } catch {
        return { ok: true, message: "Removed. The provider's picture couldn't be fetched just now; it will return on the next image repair." };
    }
}
