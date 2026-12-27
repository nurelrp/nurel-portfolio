import type { Metadata, Viewport } from "next";
import { Onest } from "next/font/google";
import type { ReactNode } from "react";
import { PLAIN } from "@/presentation/plain";
import "./globals.css";

const onest = Onest({ subsets: ["cyrillic", "latin"], variable: "--font" });

const title = "Нурэл Мамытов, мобильный разработчик";
const description = "Портфолио и резюме: сайты, мобильные приложения и игры. Бишкек.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: "website", locale: "ru_RU" },
};
export const viewport: Viewport = { themeColor: "#a9daf4" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru" className={onest.variable} data-scroll-behavior="smooth" data-plain={PLAIN || undefined}>
      <body>{children}</body>
    </html>
  );
}
