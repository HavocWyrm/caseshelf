import "server-only";
import pool, { withTransaction } from "@/lib/db";
import { startup } from "@/lib/startup";
import { imageTarget, processImage } from "@/lib/image/process";
import { storeImage } from "@/lib/image/store";
import { isItemType } from "@/lib/provider/lookup";
import { imageGroupIds, upsertItemImage } from "@/lib/repository/itemImage";
import { ImageKind } from "@/types/item";

export class ItemNotFoundError extends Error {
    readonly code = "ITEM_NOT_FOUND";
    constructor(itemId: number) {
        super(`Item ${itemId} not found`);
        this.name = "ItemNotFoundError";
    }
}

export async function saveUploadedImage(itemId: number, kind: ImageKind, bytes: Buffer): Promise<void> {
    await startup();
    const result = await pool.query(`SELECT type FROM collection_item WHERE id = $1`, [itemId]);
    const type = result.rows[0]?.type;
    if (!isItemType(type)) throw new ItemNotFoundError(itemId);

    const processed = await processImage(bytes, imageTarget(type, kind));
    const hash = await storeImage(processed.data);
    const image = { hash, width: processed.width, height: processed.height };

    await withTransaction(async (client) => {
        const ids = await imageGroupIds(client, itemId);
        await client.query(`SELECT id FROM collection_item WHERE id = ANY($1::bigint[]) FOR UPDATE`, [ids]);
        for (const id of ids) await upsertItemImage(client, id, kind, "upload", image, null);
        await client.query(
            `UPDATE collection_item SET locked_field = array_append(locked_field, $2)
       WHERE id = ANY($1::bigint[]) AND NOT ($2 = ANY(locked_field))`,
            [ids, kind]
        );
    });
}
