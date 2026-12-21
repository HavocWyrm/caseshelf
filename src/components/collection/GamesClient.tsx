"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { GameItem, Platform } from "@/types/item";
import ItemCard from "@/components/collection/ItemCard";
import FilterBar, { CollectionFilters, matchesFilters, NO_FILTERS } from "@/components/ui/FilterBar";
import AddItemButton from "@/components/collection/AddItemButton";
import styles from "@/styles/collection.module.css";

type Props = {
    games: GameItem[];
    platforms: Platform[];
    franchises: string[];
};

export default function GamesClient({ games, platforms, franchises }: Props) {
    const router = useRouter();
    const [filters, setFilters] = useState<CollectionFilters>(NO_FILTERS);

    const filtered = games.filter((item) => matchesFilters(filters, item, item.platform_name));

    return (
        <div className={styles.page}>
            <div className={styles.pageHeader}>
                <AddItemButton itemType="game" />
                <button className="btn-outline" onClick={() => router.push("/games/sort")}>
                    Sort Library
                </button>
            </div>
            <FilterBar
                filters={filters}
                onChange={setFilters}
                franchiseOptions={franchises}
                typeOptions={platforms.map((p) => p.name)}
                typeLabel="Platforms"
            />
            {filtered.length === 0 ? (
                <p className="text-muted">No games match your filters.</p>
            ) : (
                <div className={styles.itemsGrid}>
                    {filtered.map((item) => (
                        <ItemCard key={item.id} item={item} />
                    ))}
                </div>
            )}
        </div>
    );
}