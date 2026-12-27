import Link from "next/link";

export default function NotFound() {
  return (
    <main className="about tone-2">
      <div>
        <h1>Такой страницы нет</h1>
        <p>Возможно, ссылка устарела.</p>
        <p><Link className="btn" href="/">На главную</Link></p>
      </div>
    </main>
  );
}
