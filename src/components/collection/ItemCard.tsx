"use client";
import { CircleCheck, CircleDashed, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useModal } from "@/lib/helpers/ModalContext";
import { getDetailRoute } from "@/lib/helpers/itemRoute";
import { imageUrl } from "@/lib/helpers/image";
import { CollectionItem } from "@/types/item";
import { platformLogoMap, formatLogoMap } from "@/lib/helpers/logoMaps";
import styles from "@/styles/itemCard.module.css";

type Props = {
    item: CollectionItem;
};

function getLogoUrl(item: CollectionItem): string | null {
    if (item.type === "game") return item.platform_igdb_id === null ? null : platformLogoMap[item.platform_igdb_id] ?? null;
    if (item.type === "movie") return formatLogoMap[item.format_name] ?? null;
    if (item.type === "show") return formatLogoMap[item.format_name] ?? null;
    return null;
}

function getDetailText(item: CollectionItem): string {
    if (item.type === "game") return item.platform_short_name;
    if (item.type === "movie") return item.format_name;
    if (item.type === "show") return item.format_name;
    return "";
}

function CoverArt({ hash, game }: { hash: string | null; game: boolean }) {
    return (
        <div className={`${styles.art} ${game ? styles.artGame : ""}`} aria-hidden="true">
            {hash && <Image src={imageUrl(hash)} alt="" fill unoptimized className={styles.artImage} />}
        </div>
    );
}

export default function ItemCard({ item }: Props) {
    const { openDeleteModal } = useModal();
    const logoUrl = getLogoUrl(item);

    return (
        <div className={styles.card}>
            <div className={styles.box}>
                <CoverArt hash={item.cover_hash} game={item.type === "game"} />
                <div className={styles.bar}>
                    {logoUrl ? (
                        <Image
                            src={logoUrl}
                            alt={getDetailText(item)}
                            width={96}
                            height={20}
                            className={styles.logo}
                        />
                    ) : (
                        <span className={styles.detailText}>{getDetailText(item)}</span>
                    )}
                </div>
            </div>
            <span className={styles.status} title={item.owned ? "Owned" : "Wanted"}>
                {item.owned ? (
                    <CircleCheck size={16} aria-label="Owned" role="img" />
                ) : (
                    <CircleDashed size={16} aria-label="Wanted" role="img" />
                )}
            </span>
            <div className={styles.actions}>
                <button
                    className={`${styles.actionBtn} ${styles.actionBtnDanger}`}
                    onClick={() => openDeleteModal(item)}
                    title="Delete"
                >
                    <Trash2 size={14} />
                </button>
            </div>
            <Link href={getDetailRoute(item)} className={styles.titleLink}>
                {item.title}
            </Link>
        </div>
    );
}
