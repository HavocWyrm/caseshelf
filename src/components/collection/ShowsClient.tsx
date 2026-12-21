"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShowItem, Format } from "@/types/item";
import ItemCard from "@/components/collection/ItemCard";
import FilterBar, { CollectionFilters, matchesFilters, NO_FILTERS } from "@/components/ui/FilterBar";
import AddItemButton from "@/components/collection/AddItemButton";
import styles from "@/styles/collection.module.css";

type Props = {
    shows: ShowItem[];
    formats: Format[];
    franchises: string[];
};

export default function ShowsClient({ shows, formats, franchises }: Props) {
    const router = useRouter();
    const [filters, setFilters] = useState<CollectionFilters>(NO_FILTERS);

    const filtered = shows.filter((item) => matchesFilters(filters, item, item.format_name));

    return (
        <div className={styles.page}>
            <div className={styles.pageHeader}>
                <AddItemButton itemType="show" />
                <button className="btn-outline" onClick={() => router.push("/shows/sort")}>
                    Sort Library
                </button>
            </div>
            <FilterBar
                filters={filters}
                onChange={setFilters}
                franchiseOptions={franchises}
                typeOptions={formats.map((f) => f.name)}
                typeLabel="Formats"
            />
            {filtered.length === 0 ? (
                <p className="text-muted">No shows match your filters.</p>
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