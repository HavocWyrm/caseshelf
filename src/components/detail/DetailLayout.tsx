"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { imageUrl } from "@/lib/helpers/image";
import { ItemImageState } from "@/types/item";
import styles from "@/styles/detail.module.css";

type Props = {
    title: string;
    images: ItemImageState["images"];
    isEditing: boolean;
    onEdit: () => void;
    onSave: () => void;
    onCancel: () => void;
    titleInput?: React.ReactNode;
    titleLock?: React.ReactNode;
    metadataSource?: React.ReactNode;
    topBarActions?: React.ReactNode;
    saveError?: string | null;
    children: React.ReactNode;
};

function Backdrop({ images }: { images: ItemImageState["images"] }) {
    const image = images.backdrop ?? images.cover;
    if (!image) return null;
    const fromCover = !images.backdrop;
    return (
        <div className={`${styles.backdrop} ${fromCover ? styles.backdropFromCover : ""}`} aria-hidden="true">
            <Image src={imageUrl(image.hash)} alt="" fill unoptimized priority className={styles.backdropImage} />
        </div>
    );
}

export default function DetailLayout({
    title,
    images,
    isEditing,
    onEdit,
    onSave,
    onCancel,
    titleInput,
    titleLock,
    metadataSource,
    topBarActions,
    saveError,
    children,
}: Props) {
    const router = useRouter();
    const hasArt = Boolean(images.backdrop ?? images.cover);

    return (
        <>
        <Backdrop images={images} />
        <div className={styles.page}>
            <div className={styles.topBar}>
                <button className={styles.backButton} onClick={() => router.back()}>
                    <ChevronLeft size={18} />
                    Back
                </button>
                {!isEditing && (
                    <div className={styles.topActions}>
                        {topBarActions}
                        <button className="btn" onClick={onEdit}>Edit</button>
                    </div>
                )}
            </div>

            <div className={`${styles.card} ${hasArt ? styles.cardOverImage : ""}`}>
                {isEditing ? (
                    <div className={styles.field}>
                        <span className={styles.fieldLabel}>Title</span>
                        {titleInput}
                    </div>
                ) : (
                    <h1 className={styles.title}>{title}{titleLock}</h1>
                )}
                {children}
                {!isEditing && metadataSource}
            </div>

            {isEditing && (
                <div className={styles.editControls}>
                    {saveError && <p className={styles.saveError} role="alert">{saveError}</p>}
                    <button className="btn-outline" onClick={onCancel}>Cancel</button>
                    <button className="btn" onClick={onSave}>Save</button>
                </div>
            )}
        </div>
        </>
    );
}
