import "server-only";
import sharp from "sharp";
import { MAX_IMAGE_BYTES } from "@/lib/helpers/image";
import { ImageKind, ItemType } from "@/types/item";

export { MAX_IMAGE_BYTES };
const MAX_INPUT_PIXELS = 50_000_000;
const WEBP_QUALITY = 82;

sharp.cache(false);

export class ImageRejectedError extends Error {
    readonly code = "IMAGE_REJECTED";
    constructor(message: string) {
        super(message);
        this.name = "ImageRejectedError";
    }
}

export class ImageTooLargeError extends Error {
    readonly code = "IMAGE_TOO_LARGE";
    constructor() {
        super(`Images must be ${MAX_IMAGE_BYTES / 1024 / 1024} MB or smaller.`);
        this.name = "ImageTooLargeError";
    }
}

type ImageTarget = { width: number; height: number; fit: "cover" | "inside" };

export function imageTarget(type: ItemType, kind: ImageKind): ImageTarget {
    if (kind === "backdrop") return { width: 1280, height: 720, fit: "cover" };
    if (type === "game") return { width: 528, height: 704, fit: "cover" };
    return { width: 500, height: 750, fit: "cover" };
}

function startsWith(bytes: Buffer, signature: number[], offset = 0): boolean {
    return bytes.length >= offset + signature.length && signature.every((byte, index) => bytes[offset + index] === byte);
}

export function isSupportedImage(bytes: Buffer): boolean {
    const jpeg = startsWith(bytes, [0xff, 0xd8, 0xff]);
    const png = startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    const webp = startsWith(bytes, [0x52, 0x49, 0x46, 0x46]) && startsWith(bytes, [0x57, 0x45, 0x42, 0x50], 8);
    return jpeg || png || webp;
}

export type ProcessedImage = { data: Buffer; width: number; height: number };

export async function processImage(bytes: Buffer, target: ImageTarget): Promise<ProcessedImage> {
    if (!isSupportedImage(bytes)) throw new ImageRejectedError("Only JPEG, PNG and WebP images are supported.");
    try {
        const { data, info } = await sharp(bytes, { limitInputPixels: MAX_INPUT_PIXELS })
            .rotate()
            .resize({
                width: target.width,
                height: target.height,
                fit: target.fit,
                position: target.fit === "cover" ? sharp.strategy.attention : undefined,
                withoutEnlargement: target.fit === "inside",
            })
            .webp({ quality: WEBP_QUALITY })
            .toBuffer({ resolveWithObject: true });
        return { data, width: info.width, height: info.height };
    } catch {
        throw new ImageRejectedError("That image couldn't be read. It may be damaged, or larger than 50 megapixels.");
    }
}

export async function readLimited(body: ReadableStream<Uint8Array>, limit = MAX_IMAGE_BYTES): Promise<Buffer> {
    const reader = body.getReader();
    const chunks: Uint8Array[] = [];
    let total = 0;
    while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.byteLength;
        if (total > limit) {
            await reader.cancel().catch(() => undefined);
            throw new ImageTooLargeError();
        }
        chunks.push(value);
    }
    return Buffer.concat(chunks);
}
