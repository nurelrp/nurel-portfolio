import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import type { Project } from "@/domain/portfolio";

type Props = { project: Project; tone: number; eager: boolean };

export function ProjectCard({ project, tone, eager }: Props) {
  const { id, title, summary, tech, active, url } = project;
  return (
    <article className={`card tone-${tone}`}>
      <ViewTransition name={`cover-${id}`} share="morph" default="none">
        <Image
          src={`/projects/${id}.webp`}
          alt={`${title}: снимок экрана`}
          width={960}
          height={600}
          sizes="(max-width: 760px) 84vw, 760px"
          loading={eager ? "eager" : "lazy"}
        />
      </ViewTransition>
      <div>
        <h3>
          {title} {active && <span className="on">активный</span>}
        </h3>
        <p>{summary}</p>
        <p className="tech">{tech.join(", ")}</p>
        <div className="go">
          {/* Stretched over the whole card in CSS. */}
          <Link className="more" href={`/projects/${id}`} aria-label={`Подробнее: ${title}`}>
            Подробнее
          </Link>
          {url && (
            <a className="alt" href={url} target="_blank" rel="noopener" aria-label={`Открыть ${title}`}>
              Открыть
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
