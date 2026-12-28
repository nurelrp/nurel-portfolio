import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Такой страницы нет" };

export default function NotFound() {
  return (
    <main className="about">
      <div>
        <h1>Такой страницы нет</h1>
        <p>Возможно, ссылка устарела.</p>
        <p><Link className="btn" href="/">На главную</Link></p>
      </div>
    </main>
  );
}
