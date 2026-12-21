"use client";
import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Gamepad2, Film, Tv, Bookmark, Settings, X } from "lucide-react";
import styles from "@/styles/sidebar.module.css";

const typePages = [
    { name: "Games", icon: <Gamepad2 size={18} />, href: "/games" },
    { name: "Movies", icon: <Film size={18} />, href: "/movies" },
    { name: "Shows", icon: <Tv size={18} />, href: "/shows" },
];

const mainPages = [
    { name: "Wanted", icon: <Bookmark size={20} />, href: "/wanted" },
    { name: "Settings", icon: <Settings size={20} />, href: "/settings" },
];

type Props = {
    open: boolean;
    onClose: () => void;
};

export default function Sidebar({ open, onClose }: Props) {
    const pathname = usePathname();
    const sidebarRef = useRef<HTMLElement>(null);

    useEffect(() => {
        if (!open) return;
        sidebarRef.current?.querySelector<HTMLElement>(`.${styles.closeButton}`)?.focus();
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        document.addEventListener("keydown", onKeyDown);
        return () => document.removeEventListener("keydown", onKeyDown);
    }, [open, onClose]);

    return (
        <>
        <div className={`${styles.backdrop} ${open ? styles.backdropOpen : ""}`} onClick={onClose} aria-hidden="true" />
        <aside id="app-sidebar" ref={sidebarRef} className={`${styles.sidebar} ${open ? styles.sidebarOpen : ""}`}>
            <div className={styles.logo}>
                <Link href="/" title="Home" aria-label="Home" onClick={onClose}>
                    <Image src="/favicon.ico" alt="CaseShelf" width={32} height={32} unoptimized className={styles.favicon} />
                </Link>
                <button className={styles.closeButton} onClick={onClose} aria-label="Close menu">
                    <X size={20} />
                </button>
            </div>

            <nav className={styles.nav}>
                <div className={styles.subGroup}>
                    <span className={styles.subGroupLabel}>Collections</span>
                    <ul className={styles.navList}>
                        {typePages.map(({ name, icon, href }) => (
                            <li key={name}>
                                <Link
                                    href={href}
                                    onClick={onClose}
                                    className={`${styles.subNavItem} ${pathname.startsWith(href) ? styles.subNavItemActive : ""}`}
                                >
                                    <span className={styles.navIcon}>{icon}</span>
                                    <span className={styles.navLabel}>{name}</span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>

                <ul className={styles.navList}>
                    {mainPages.map(({ name, icon, href }) => (
                        <li key={name}>
                            <Link
                                href={href}
                                onClick={onClose}
                                className={`${styles.navItem} ${pathname.startsWith(href) ? styles.navItemActive : ""}`}
                            >
                                <span className={styles.navIcon}>{icon}</span>
                                <span className={styles.navLabel}>{name}</span>
                            </Link>
                        </li>
                    ))}
                </ul>
            </nav>
        </aside>
        </>
    );
}
