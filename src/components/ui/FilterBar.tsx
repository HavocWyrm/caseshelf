"use client";
import MultiSelect from "@/components/ui/MultiSelect";
import formStyles from "@/styles/form.module.css";
import styles from "@/styles/filterBar.module.css";

export type OwnedFilter = "all" | "owned" | "wanted";

export type CollectionFilters = {
    search: string;
    owned: OwnedFilter;
    franchises: string[];
    types: string[];
};

export const NO_FILTERS: CollectionFilters = { search: "", owned: "all", franchises: [], types: [] };

type Props = {
    filters: CollectionFilters;
    onChange: (filters: CollectionFilters) => void;
    franchiseOptions: string[];
    typeOptions: string[];
    typeLabel: string;
};

export function hasActiveFilters(filters: CollectionFilters): boolean {
    return filters.search !== "" || filters.owned !== "all" || filters.franchises.length > 0 || filters.types.length > 0;
}

export function matchesFilters(
    filters: CollectionFilters,
    item: { title: string; owned: boolean; franchise_name: string | null },
    type: string
): boolean {
    if (filters.search && !item.title.toLowerCase().includes(filters.search.toLowerCase())) return false;
    if (filters.owned === "owned" && !item.owned) return false;
    if (filters.owned === "wanted" && item.owned) return false;
    if (filters.franchises.length > 0 && !(item.franchise_name && filters.franchises.includes(item.franchise_name))) return false;
    if (filters.types.length > 0 && !filters.types.includes(type)) return false;
    return true;
}

export default function FilterBar({ filters, onChange, franchiseOptions, typeOptions, typeLabel }: Props) {
    return (
        <div className={styles.bar}>
            <input
                className={formStyles.input}
                type="text"
                placeholder="Search title..."
                aria-label="Search title"
                value={filters.search}
                onChange={(e) => onChange({ ...filters, search: e.target.value })}
            />
            <select
                className={formStyles.select}
                aria-label="Owned or wanted"
                value={filters.owned}
                onChange={(e) => onChange({ ...filters, owned: e.target.value as OwnedFilter })}
            >
                <option value="all">All</option>
                <option value="owned">Owned</option>
                <option value="wanted">Wanted</option>
            </select>
            <MultiSelect
                label="Franchises"
                options={franchiseOptions}
                selected={filters.franchises}
                onChange={(franchises) => onChange({ ...filters, franchises })}
            />
            <MultiSelect
                label={typeLabel}
                options={typeOptions}
                selected={filters.types}
                onChange={(types) => onChange({ ...filters, types })}
            />
            {hasActiveFilters(filters) && (
                <button type="button" className={styles.clearAll} onClick={() => onChange(NO_FILTERS)}>
                    Clear filters
                </button>
            )}
        </div>
    );
}
