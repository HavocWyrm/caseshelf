"use client";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { ChevronLeft } from "lucide-react";
import { imageUrl } from "@/lib/helpers/image";
import { CollectionItem } from "@/types/item";
import styles from "@/styles/sort.module.css";
import pageStyles from "@/styles/page.module.css";

type Props = {
    items: CollectionItem[];
    type: "game" | "movie" | "show";
};

function getGroupLabel(item: CollectionItem): string {
    const genre = item.primary_genre_name ?? "No Genre";
    return item.type === "game" ? `${item.platform_name} — ${genre}` : genre;
}

export default function SortPageClient({ items, type }: Props) {
    const router = useRouter();
    const typeLabel = type === "game" ? "Games" : type === "movie" ? "Movies" : "Shows";
    const backHref = type === "game" ? "/games" : type === "movie" ? "/movies" : "/shows";

    const groups: { label: string; items: CollectionItem[] }[] = [];
    for (const item of items) {
        const label = getGroupLabel(item);
        const existing = groups.find((g) => g.label === label);
        if (existing) {
            existing.items.push(item);
        } else {
            groups.push({ label, items: [item] });
        }
    }

    let counter = 1;

    return (
        <div className={styles.page}>
            <div className={styles.topBar}>
                <button className={styles.backButton} onClick={() => router.push(backHref)}>
                    <ChevronLeft size={18} />
                    Back to {typeLabel}
                </button>
                <h1 className={styles.heading}>Sort Order — {typeLabel}</h1>
                <span className={styles.count}>{items.length} items</span>
            </div>

            {items.length === 0 ? (
                <p className={pageStyles.empty}>No owned {typeLabel.toLowerCase()} to sort yet.</p>
            ) : (
                groups.map((group) => (
                    <div key={group.label} className={styles.group}>
                        <h2 className={styles.groupLabel}>{group.label}</h2>
                        <ol className={styles.list} start={counter}>
                            {group.items.map((item) => {
                                const num = counter++;
                                return (
                                    <li key={item.id} className={styles.listItem}>
                                        <span className={styles.number}>{num}</span>
                                        <span className={styles.itemTitle}>
                                            {item.title}
                                            {item.release_year && <span className={styles.year}> ({item.release_year})</span>}
                                        </span>
                                        <span className={`${styles.thumb} ${item.type === "game" ? styles.thumbGame : ""}`} aria-hidden="true">
                                            {item.cover_hash && (
                                                <Image
                                                    src={imageUrl(item.cover_hash)}
                                                    alt=""
                                                    fill
                                                    unoptimized
                                                    className={styles.thumbImage}
                                                />
                                            )}
                                        </span>
                                    </li>
                                );
                            })}
                        </ol>
                    </div>
                ))
            )}
        </div>
    );
}