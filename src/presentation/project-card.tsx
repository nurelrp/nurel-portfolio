import Image from "next/image";
import type { Project } from "@/domain/portfolio";

export function ProjectCard({ project, eager }: { project: Project; eager: boolean }) {
  const { id, title, summary, tech, active, url, androidUrl } = project;
  return (
    <article className="card">
      <Image
        src={`/projects/${id}.webp`}
        alt={`${title}: снимок экрана`}
        width={960}
        height={600}
        sizes="(max-width: 760px) 84vw, 760px"
        loading={eager ? "eager" : "lazy"}
      />
      <div>
        <h3>
          {title} {active && <span className="on">активный</span>}
        </h3>
        <p>{summary}</p>
        <p className="tech">{tech.join(", ")}</p>
        {url && (
          <div className="go">
            <a href={url} target="_blank" rel="noopener" aria-label={`Открыть ${title}`}>
              Открыть
            </a>
            {androidUrl && (
              <a className="alt" href={androidUrl} target="_blank" rel="noopener" aria-label={`Для Android: скачать ${title}`}>
                Для Android
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
