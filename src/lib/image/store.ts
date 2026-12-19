import "server-only";
import { createHash, randomUUID } from "crypto";
import { createReadStream } from "fs";
import fs from "fs/promises";
import path from "path";
import { Readable } from "stream";

export const IMAGE_HASH = /^[0-9a-f]{64}$/;
const FOLDER = /^[0-9a-f]{2}$/;
const FILE = /^([0-9a-f]{64})\.webp$/;
const TEMP_FILE = /^[0-9a-f]{64}\.webp\.[0-9a-f-]+\.tmp$/;

const IMAGE_DIR = path.resolve(process.env.IMAGE_DIR || path.join(process.cwd(), "data", "images"));

export function imagePath(hash: string): string {
    if (!IMAGE_HASH.test(hash)) throw new Error("Invalid image hash");
    return path.join(IMAGE_DIR, hash.slice(0, 2), `${hash}.webp`);
}

export async function imageExists(hash: string): Promise<boolean> {
    try {
        await fs.access(imagePath(hash));
        return true;
    } catch {
        return false;
    }
}

export async function touchImage(hash: string): Promise<void> {
    const now = new Date();
    await fs.utimes(imagePath(hash), now, now).catch(() => undefined);
}

export async function storeImage(bytes: Buffer): Promise<string> {
    const hash = createHash("sha256").update(bytes).digest("hex");
    if (await imageExists(hash)) {
        await touchImage(hash);
        return hash;
    }
    const target = imagePath(hash);
    await fs.mkdir(path.dirname(target), { recursive: true });
    const temp = `${target}.${randomUUID()}.tmp`;
    try {
        await fs.writeFile(temp, bytes, { flag: "wx" });
        await fs.rename(temp, target);
    } catch (error) {
        await fs.rm(temp, { force: true });
        throw error;
    }
    return hash;
}

export async function openImage(hash: string): Promise<{ stream: ReadableStream<Uint8Array>; size: number } | null> {
    if (!IMAGE_HASH.test(hash)) return null;
    const file = imagePath(hash);
    try {
        const stats = await fs.stat(file);
        if (!stats.isFile()) return null;
        return { stream: Readable.toWeb(createReadStream(file)) as ReadableStream<Uint8Array>, size: stats.size };
    } catch {
        return null;
    }
}

export type StoredFile = { path: string; hash: string | null; modifiedAt: number };

export async function* storedImageFiles(): AsyncGenerator<StoredFile> {
    let folders: string[];
    try {
        folders = await fs.readdir(IMAGE_DIR);
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code === "ENOENT") return;
        throw error;
    }
    for (const folder of folders.filter((name) => FOLDER.test(name))) {
        const folderPath = path.join(IMAGE_DIR, folder);
        const names = await fs.readdir(folderPath).catch(() => [] as string[]);
        for (const name of names) {
            const hash = FILE.exec(name)?.[1] ?? null;
            if (!hash && !TEMP_FILE.test(name)) continue;
            const filePath = path.join(folderPath, name);
            const stats = await fs.stat(filePath).catch(() => null);
            if (stats?.isFile()) yield { path: filePath, hash, modifiedAt: stats.mtimeMs };
        }
    }
}

export async function removeStoredFile(file: StoredFile): Promise<void> {
    await fs.rm(file.path, { force: true });
}
