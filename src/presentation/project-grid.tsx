import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import type { Project } from "@/domain/portfolio";

export function ProjectGrid({ projects }: { projects: Project[] }) {
  return (
    <div className="grid">
      {projects.map(({ id, title, short, kind, active }) => (
        <Link key={id} href={`/projects/${id}`}>
          <ViewTransition name={`cover-${id}`} share="morph" default="none">
            <figure>
              <Image src={`/projects/${id}.webp`} alt="" width={960} height={600} sizes="(max-width: 760px) 92vw, 58vw" />
            </figure>
          </ViewTransition>
          <h3>{title}</h3>
          <p className="kind">{active ? `${kind}, развиваю сейчас` : kind}</p>
          <p>{short}</p>
        </Link>
      ))}
    </div>
  );
}
