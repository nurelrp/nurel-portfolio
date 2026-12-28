"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const SECTIONS = [
  { id: "work", label: "Проекты" },
  { id: "offer", label: "Услуги" },
  { id: "cv", label: "Резюме" },
  { id: "msg", label: "Написать" },
];

/** A second click on the same link does not change the address, and then the router leaves the page where it is. */
const show = (id: string) => document.getElementById(id)?.scrollIntoView();

export function Nav() {
  const [current, setCurrent] = useState("");

  useEffect(() => {
    // A section is current while it crosses the middle of the screen.
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ target, isIntersecting }) =>
          setCurrent((before) => (isIntersecting ? target.id : before === target.id ? "" : before)),
        ),
      { rootMargin: "-50% 0px -50% 0px" },
    );
    SECTIONS.forEach(({ id }) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });
    return () => observer.disconnect();
  }, []);

  return (
    <nav aria-label="Разделы">
      <Link href="/#top" onClick={() => show("top")}>
        <img src="/logo.svg" alt="На главную" width={40} height={40} />
      </Link>
      {SECTIONS.map(({ id, label }) => (
        <Link key={id} href={`/#${id}`} aria-current={current === id ? "true" : undefined} onClick={() => show(id)}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
