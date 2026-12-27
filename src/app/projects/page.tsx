import type { Metadata } from "next";
import Link from "next/link";
import { projects } from "@/infrastructure/projects";
import { Nav } from "@/presentation/nav";
import { ProjectGrid } from "@/presentation/project-grid";

export const metadata: Metadata = {
  title: "Проекты Нурэла Мамытова",
  description: "Игры, приложения, сайты и анимация.",
};

export default function ProjectsPage() {
  return (
    <>
      <Nav />
      <main>
        <section className="works">
          <h1>Проекты</h1>
          <ProjectGrid projects={projects} />
        </section>
        <Link className="next" href="/#msg">
          <span>Хотите такой же?</span> <b>Написать →</b>
        </Link>
      </main>
    </>
  );
}
