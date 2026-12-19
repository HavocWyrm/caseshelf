import "server-only";
import pool from "@/lib/db";
import { getProviderStatuses } from "@/lib/providerSetting";
import { applyMetadata } from "@/lib/provider/applyMetadata";
import { fetchDetail, providerFor } from "@/lib/provider/lookup";
import { ProviderDetail } from "@/lib/provider/provider";
import { imageExists } from "@/lib/image/store";
import { JobAlreadyRunningError, runJob } from "@/lib/job/jobRun";
import { ItemType } from "@/types/item";
import { JobSummary } from "@/types/job";

async function clearMissingFiles(): Promise<number> {
    const rows = await pool.query(`SELECT id::int AS id, collection_item_id::int AS item_id, kind, source, file_hash FROM item_image`);
    const present = new Map<string, boolean>();
    let cleared = 0;
    for (const row of rows.rows) {
        if (!present.has(row.file_hash)) present.set(row.file_hash, await imageExists(row.file_hash));
        if (present.get(row.file_hash)) continue;
        await pool.query(`DELETE FROM item_image WHERE id = $1`, [row.id]);
        await pool.query(
            `UPDATE collection_item
       SET images_fetched_at = NULL,
           locked_field = CASE WHEN $2 = 'upload' THEN array_remove(locked_field, $3) ELSE locked_field END
       WHERE id = $1`,
            [row.item_id, row.source, row.kind]
        );
        cleared += 1;
    }
    return cleared;
}

export async function runRepairImages(runId?: number): Promise<JobSummary> {
    return runJob("repair_images", runId, async (progress) => {
        progress.add("missingFiles", await clearMissingFiles());

        const statuses = await getProviderStatuses();
        const items = await pool.query(
            `SELECT collectionItem.id::int AS id, collectionItem.type, collectionItem.provider_id, game.platform_id
       FROM collection_item collectionItem
       LEFT JOIN game ON game.collection_item_id = collectionItem.id
       WHERE collectionItem.provider_id IS NOT NULL AND collectionItem.images_fetched_at IS NULL
       ORDER BY collectionItem.id`
        );

        const details = new Map<string, Promise<ProviderDetail>>();
        for (const item of items.rows) {
            const type = item.type as ItemType;
            if (!statuses[providerFor(type).provider].configured) {
                await progress.count("skipped");
                continue;
            }
            const key = `${type}:${item.provider_id}:${item.platform_id ?? ""}`;
            if (!details.has(key)) details.set(key, fetchDetail(type, item.provider_id, item.platform_id));
            try {
                const result = await applyMetadata(item.id, await details.get(key)!);
                await progress.count(result.imagesComplete ? "fetched" : "incomplete");
            } catch {
                await progress.count("failed");
            }
        }
    });
}

export function queueImageRepair(): void {
    void runRepairImages().catch((error) => {
        if (!(error instanceof JobAlreadyRunningError)) console.error("Image repair failed to start:", error);
    });
}
