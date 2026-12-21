"use client";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import styles from "@/styles/header.module.css";

const sectionTitles: Record<string, string> = {
    "": "Dashboard",
    games: "Games",
    movies: "Movies",
    shows: "Shows",
    wanted: "Wanted",
    settings: "Settings",
};

type Props = {
    navOpen: boolean;
    onOpenNav: () => void;
};

export default function Header({ navOpen, onOpenNav }: Props) {
    const pathname = usePathname();
    const title = sectionTitles[pathname.split("/")[1]] ?? "CaseShelf";

    return (
        <header className={styles.header}>
            <div className={styles.headerContent}>
                <button
                    className={styles.menuButton}
                    onClick={onOpenNav}
                    aria-label="Open menu"
                    aria-expanded={navOpen}
                    aria-controls="app-sidebar"
                >
                    <Menu size={22} />
                </button>
                <h1 className={styles.headerTitle}>{title}</h1>
            </div>
        </header>
    );
}
