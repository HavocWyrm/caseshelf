import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "@/styles/globals.css";
import AppShell from "@/components/layout/AppShell";
import { ModalProvider } from "@/lib/helpers/ModalContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CaseShelf",
  description: "A management and organisation tool for your physical media collection.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} app-body`}>
        <ModalProvider>
          <AppShell>{children}</AppShell>
        </ModalProvider>
      </body>
    </html>
  );
}