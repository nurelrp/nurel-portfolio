import type { Metadata, Viewport } from "next";
import { Onest } from "next/font/google";
import type { ReactNode } from "react";
import { siteUrl } from "@/infrastructure/site";
import "./globals.css";

const onest = Onest({ subsets: ["cyrillic", "latin"], variable: "--font" });

const title = "Нурэл Мамытов, мобильный разработчик";
const description = "Портфолио и резюме: сайты, мобильные приложения и игры. Бишкек.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  openGraph: { title, description, type: "website", locale: "ru_RU" },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#2aa9ff" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru" className={onest.variable} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
