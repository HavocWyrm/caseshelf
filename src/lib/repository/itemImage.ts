import "server-only";
import { PoolClient } from "pg";
import { Queryable } from "@/lib/db";
import { ImageKind, ImageSource } from "@/types/item";

export type StoredImage = { hash: string; width: number; height: number };

export async function imageGroupIds(db: Queryable, itemId: number): Promise<number[]> {
    const result = await db.query(
        `SELECT other.id::int AS id
     FROM collection_item item
     LEFT JOIN game itemGame ON itemGame.collection_item_id = item.id
     INNER JOIN collection_item other ON other.id = item.id
        OR (item.provider IS NOT NULL AND other.provider = item.provider AND other.provider_id = item.provider_id)
     LEFT JOIN game otherGame ON otherGame.collection_item_id = other.id
     WHERE item.id = $1
       AND (item.type <> 'game' OR otherGame.platform_id = itemGame.platform_id)
     ORDER BY other.id`,
        [itemId]
    );
    return result.rows.map((row) => row.id);
}

export async function upsertItemImage(
    client: PoolClient,
    itemId: number,
    kind: ImageKind,
    source: ImageSource,
    image: StoredImage,
    providerPath: string | null
): Promise<void> {
    await client.query(
        `INSERT INTO item_image (collection_item_id, kind, source, file_hash, provider_path, width, height)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     ON CONFLICT (collection_item_id, kind) DO UPDATE
     SET source = EXCLUDED.source, file_hash = EXCLUDED.file_hash, provider_path = EXCLUDED.provider_path,
         width = EXCLUDED.width, height = EXCLUDED.height, updated_at = now()`,
        [itemId, kind, source, image.hash, providerPath, image.width, image.height]
    );
}

export async function findProviderImage(db: Queryable, kind: ImageKind, providerPath: string): Promise<StoredImage | null> {
    const result = await db.query(
        `SELECT file_hash, width, height FROM item_image
     WHERE kind = $1 AND provider_path = $2
     ORDER BY updated_at DESC
     LIMIT 1`,
        [kind, providerPath]
    );
    const row = result.rows[0];
    return row ? { hash: row.file_hash, width: row.width, height: row.height } : null;
}

export async function findGroupUpload(client: PoolClient, itemId: number, kind: ImageKind): Promise<StoredImage | null> {
    const ids = (await imageGroupIds(client, itemId)).filter((id) => id !== itemId);
    if (ids.length === 0) return null;
    const result = await client.query(
        `SELECT file_hash, width, height FROM item_image
     WHERE collection_item_id = ANY($1::bigint[]) AND kind = $2 AND source = 'upload'
     ORDER BY updated_at DESC
     LIMIT 1`,
        [ids, kind]
    );
    const row = result.rows[0];
    return row ? { hash: row.file_hash, width: row.width, height: row.height } : null;
}
