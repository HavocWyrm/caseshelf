"use client";
import { useState } from "react";
import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";
import styles from "@/styles/layout.module.css";

export default function AppShell({ children }: { children: React.ReactNode }) {
    const [navOpen, setNavOpen] = useState(false);

    return (
        <div className={styles.container}>
            <Sidebar open={navOpen} onClose={() => setNavOpen(false)} />
            <div className={styles.contentWrapper}>
                <Header navOpen={navOpen} onOpenNav={() => setNavOpen(true)} />
                <main className={styles.main}>
                    {children}
                </main>
            </div>
        </div>
    );
}
