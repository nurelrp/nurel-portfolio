import Link from "next/link";

export function Nav({ name }: { name: string }) {
  return (
    <nav aria-label="Разделы">
      <Link href="/#top">{name}</Link>
      <Link href="/#work">Проекты</Link>
      <Link href="/#cv">CV</Link>
      <Link href="/#msg">Написать</Link>
    </nav>
  );
}
