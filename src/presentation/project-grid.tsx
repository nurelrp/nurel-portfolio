import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/domain/portfolio";

export function ProjectGrid({ projects, className = "" }: { projects: Project[]; className?: string }) {
  return (
    <div className={`grid ${className}`}>
      {projects.map(({ id, title, short, kind, active, featured }) => (
        <Link key={id} id={featured ? undefined : `show-${id}`} href={`/projects/${id}`}>
          <figure>
            <Image src={`/projects/${id}.webp`} alt="" width={960} height={600} sizes="(max-width: 760px) 92vw, 58vw" />
          </figure>
          <h3>{title}</h3>
          <p className="kind">{active ? `${kind}, развиваю сейчас` : kind}</p>
          <p>{short}</p>
        </Link>
      ))}
    </div>
  );
}
