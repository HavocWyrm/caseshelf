export const MAX_IMAGE_BYTES = 25 * 1024 * 1024;

export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export function imageUrl(hash: string): string {
    return `/image/${hash}`;
}
