"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const SECTIONS = [
  { id: "work", label: "Проекты" },
  { id: "offer", label: "Услуги" },
  { id: "cv", label: "CV" },
  { id: "msg", label: "Написать" },
];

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
      <Link href="/#top">
        <img src="/logo.svg" alt="На главную" width={40} height={40} />
        <span>бета</span>
      </Link>
      {SECTIONS.map(({ id, label }) => (
        <Link key={id} href={`/#${id}`} aria-current={current === id ? "true" : undefined}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
