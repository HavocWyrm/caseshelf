"use client";
import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown, X } from "lucide-react";
import styles from "@/styles/filterBar.module.css";

type Props = {
    label: string;
    options: string[];
    selected: string[];
    onChange: (selected: string[]) => void;
};

export default function MultiSelect({ label, options, selected, onChange }: Props) {
    const [isOpen, setIsOpen] = useState(false);
    const rootRef = useRef<HTMLDivElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const listId = useId();

    useEffect(() => {
        if (!isOpen) return;
        const closeOnOutside = (event: MouseEvent) => {
            if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false);
        };
        const closeOnEscape = (event: KeyboardEvent) => {
            if (event.key !== "Escape") return;
            setIsOpen(false);
            buttonRef.current?.focus();
        };
        document.addEventListener("mousedown", closeOnOutside);
        document.addEventListener("keydown", closeOnEscape);
        return () => {
            document.removeEventListener("mousedown", closeOnOutside);
            document.removeEventListener("keydown", closeOnEscape);
        };
    }, [isOpen]);

    const toggle = (option: string) => {
        onChange(selected.includes(option) ? selected.filter((value) => value !== option) : [...selected, option]);
    };

    const summary =
        selected.length === 0 ? `All ${label.toLowerCase()}`
            : selected.length === 1 ? selected[0]
                : `${selected.length} ${label.toLowerCase()}`;

    return (
        <div ref={rootRef} className={styles.multiSelect}>
            <button
                ref={buttonRef}
                type="button"
                className={`${styles.multiSelectButton} ${selected.length > 0 ? styles.multiSelectActive : ""}`}
                aria-haspopup="true"
                aria-expanded={isOpen}
                aria-controls={listId}
                onClick={() => setIsOpen((open) => !open)}
            >
                <span className={styles.multiSelectSummary}>{summary}</span>
                <ChevronDown size={14} className={styles.multiSelectChevron} aria-hidden />
            </button>
            {selected.length > 0 && (
                <button
                    type="button"
                    className={styles.multiSelectClear}
                    aria-label={`Clear ${label.toLowerCase()}`}
                    title={`Clear ${label.toLowerCase()}`}
                    onClick={() => onChange([])}
                >
                    <X size={14} aria-hidden />
                </button>
            )}
            {isOpen && (
                <div id={listId} className={styles.multiSelectMenu} role="group" aria-label={label}>
                    {options.length === 0 ? (
                        <p className={styles.multiSelectEmpty}>No {label.toLowerCase()} yet.</p>
                    ) : (
                        options.map((option) => (
                            <label key={option} className={styles.multiSelectOption}>
                                <input type="checkbox" checked={selected.includes(option)} onChange={() => toggle(option)} />
                                <span>{option}</span>
                            </label>
                        ))
                    )}
                </div>
            )}
        </div>
    );
}
