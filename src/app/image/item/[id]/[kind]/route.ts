import { isImageKind } from "@/lib/helpers/lockableField";
import { ImageRejectedError, ImageTooLargeError, MAX_IMAGE_BYTES, readLimited } from "@/lib/image/process";
import { ItemNotFoundError, saveUploadedImage } from "@/lib/image/upload";
import { ImageResult } from "@/types/item";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string; kind: string }> };

function reply(status: number, body: ImageResult) {
    return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

// Unlike server actions, route handlers get no built-in cross-site protection.
function isSameOrigin(request: Request): boolean {
    const origin = request.headers.get("origin");
    const host = request.headers.get("x-forwarded-host")?.split(",")[0].trim() || request.headers.get("host");
    if (!origin || !host) return false;
    try {
        return new URL(origin).host === host;
    } catch {
        return false;
    }
}

export async function POST(request: Request, { params }: Context) {
    if (!isSameOrigin(request)) return reply(403, { ok: false, message: "Uploads must come from CaseShelf itself." });

    const { id, kind } = await params;
    const itemId = Number(id);
    if (!/^\d+$/.test(id) || !Number.isSafeInteger(itemId) || !isImageKind(kind)) {
        return reply(400, { ok: false, message: "Unknown item or image type." });
    }

    const declared = Number(request.headers.get("content-length"));
    if (declared > MAX_IMAGE_BYTES) return reply(413, { ok: false, message: new ImageTooLargeError().message });
    if (!request.body) return reply(400, { ok: false, message: "No image was sent." });

    try {
        const bytes = await readLimited(request.body);
        await saveUploadedImage(itemId, kind, bytes);
        return reply(200, { ok: true });
    } catch (error) {
        if (error instanceof ImageTooLargeError) return reply(413, { ok: false, message: error.message });
        if (error instanceof ImageRejectedError) return reply(415, { ok: false, message: error.message });
        if (error instanceof ItemNotFoundError) return reply(404, { ok: false, message: "That item no longer exists." });
        console.error(`Image upload for item ${itemId} failed:`, error);
        return reply(500, { ok: false, message: "Couldn't save the image. Please try again." });
    }
}
