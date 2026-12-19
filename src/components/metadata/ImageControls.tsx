"use client";
import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ImageIcon, ImagePlus, Upload } from "lucide-react";
import { removeItemImage } from "@/actions/pages/image";
import { ACCEPTED_IMAGE_TYPES, imageUrl, MAX_IMAGE_BYTES } from "@/lib/helpers/image";
import { ImageKind, ImageResult, ItemImageState, ItemType } from "@/types/item";
import modalStyles from "@/styles/modal.module.css";
import styles from "@/styles/metadata.module.css";

type Props = {
    itemId: number;
    mediaType: ItemType;
    images: ItemImageState["images"];
};

const SLOT_LABEL: Record<ImageKind, string> = { cover: "Cover", backdrop: "Backdrop" };

async function uploadImage(itemId: number, kind: ImageKind, file: File): Promise<ImageResult> {
    if (!(ACCEPTED_IMAGE_TYPES as readonly string[]).includes(file.type)) {
        return { ok: false, message: "Choose a JPEG, PNG or WebP image." };
    }
    if (file.size > MAX_IMAGE_BYTES) {
        return { ok: false, message: `Images must be ${MAX_IMAGE_BYTES / 1024 / 1024} MB or smaller.` };
    }
    try {
        const response = await fetch(`/image/item/${itemId}/${kind}`, {
            method: "POST",
            headers: { "Content-Type": file.type },
            body: file,
        });
        return await response.json() as ImageResult;
    } catch {
        return { ok: false, message: "Couldn't upload the image. Please try again." };
    }
}

export default function ImageControls({ itemId, mediaType, images }: Props) {
    const router = useRouter();
    const [isOpen, setIsOpen] = useState(false);
    const [busy, setBusy] = useState<ImageKind | null>(null);
    const [message, setMessage] = useState<{ kind: ImageKind; text: string; isError: boolean } | null>(null);

    const run = async (kind: ImageKind, action: () => Promise<ImageResult>) => {
        setBusy(kind);
        setMessage(null);
        const result = await action().catch((): ImageResult => ({ ok: false, message: "Something went wrong. Reload the page and try again." }));
        setBusy(null);
        if (!result.ok) {
            setMessage({ kind, text: result.message, isError: true });
            return;
        }
        if (result.message) setMessage({ kind, text: result.message, isError: false });
        router.refresh();
    };

    return (
        <>
            <button type="button" className="btn-outline" onClick={() => setIsOpen(true)}>
                <ImageIcon size={14} aria-hidden /> Images
            </button>

            {isOpen && (
                <div className={modalStyles.overlay} onClick={() => setIsOpen(false)}>
                    <div className={modalStyles.modal} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="image-controls-title">
                        <div className={modalStyles.modalHeader}>
                            <h2 id="image-controls-title" className={modalStyles.modalTitle}>Images</h2>
                            <button className={modalStyles.closeButton} onClick={() => setIsOpen(false)} aria-label="Close">✕</button>
                        </div>
                        <div className={styles.imageSlots}>
                            {(Object.keys(SLOT_LABEL) as ImageKind[]).map((kind) => {
                                const image = images[kind];
                                const label = SLOT_LABEL[kind];
                                const inputId = `image-upload-${kind}`;
                                const frame = kind === "backdrop" ? styles.imageFrameBackdrop : mediaType === "game" ? styles.imageFrameGame : styles.imageFrameCover;
                                return (
                                    <section key={kind} className={styles.imageSlot}>
                                        <input
                                            id={inputId}
                                            type="file"
                                            accept={ACCEPTED_IMAGE_TYPES.join(",")}
                                            className={`${styles.visuallyHidden} ${styles.imageFileInput}`}
                                            disabled={busy !== null}
                                            onChange={(e) => {
                                                const file = e.target.files?.[0];
                                                e.target.value = "";
                                                if (file) void run(kind, () => uploadImage(itemId, kind, file));
                                            }}
                                        />
                                        <label
                                            htmlFor={inputId}
                                            className={`${styles.imageFrame} ${frame} ${image ? "" : styles.imageFrameEmpty} ${busy ? styles.imageFrameBusy : ""}`}
                                        >
                                            {image ? (
                                                <>
                                                    <Image src={imageUrl(image.hash)} alt="" fill unoptimized className={styles.imageFill} />
                                                    <span className={styles.imageOverlay}>
                                                        <Upload size={16} aria-hidden /> {busy === kind ? "Saving…" : "Replace"}
                                                    </span>
                                                    <span className={styles.visuallyHidden}>{label}</span>
                                                </>
                                            ) : (
                                                <span className={styles.imageEmpty}>
                                                    <ImagePlus size={20} aria-hidden />
                                                    {busy === kind ? "Saving…" : `Add ${label.toLowerCase()}`}
                                                </span>
                                            )}
                                        </label>
                                        <div className={styles.imageSlotFooter}>
                                            <span className={styles.imageSlotTitle}>{label}</span>
                                            {image?.source === "upload" && (
                                                <button
                                                    type="button"
                                                    className={styles.imageRemove}
                                                    disabled={busy !== null}
                                                    onClick={() => run(kind, () => removeItemImage(itemId, kind))}
                                                >
                                                    Remove upload
                                                </button>
                                            )}
                                        </div>
                                    </section>
                                );
                            })}
                        </div>
                        {message && (
                            <p className={message.isError ? styles.imageError : styles.imageStatus} role={message.isError ? "alert" : "status"}>
                                {message.text}
                            </p>
                        )}
                    </div>
                </div>
            )}
        </>
    );
}
