import Image from "next/image";
import Link from "next/link";
import { ViewTransition, type CSSProperties } from "react";
import type { Project } from "@/domain/portfolio";
import { Clip } from "./clip";

type Props = { project: Project; next: Project; tone: number };

export function ProjectDetails({ project, next, tone }: Props) {
  const { id, title, summary, tech, url, androidUrl, features, shots, video } = project;
  return (
    <main>
      <div className={`about tone-${tone}`}>
        <div>
          <Link className="back" href="/#work">← Все проекты</Link>
          <h1>{title}</h1>
          <p>{summary}</p>
          <p className="tech">{tech.join(", ")}</p>
          {url && <a className="btn" href={url} target="_blank" rel="noopener">Открыть</a>}
          {androidUrl && <a className="btn o" href={androidUrl} target="_blank" rel="noopener">Для Android</a>}
          {!url && !video && <Link className="btn" href="/#msg">Спросить о проекте</Link>}
        </div>
        <ViewTransition name={`cover-${id}`} share="morph" default="none">
          {video ? (
            <video className="cover" src={video} poster={`/projects/${id}-poster.webp`} controls playsInline preload="none" aria-label={`${title}: смотреть серию`} />
          ) : (
            <Image className="cover" src={`/projects/${id}.webp`} alt={`${title}: снимок экрана`} width={960} height={600} sizes="(max-width: 760px) 92vw, 50vw" loading="eager" />
          )}
        </ViewTransition>
      </div>
      <section>
        <h2>Что внутри</h2>
        <dl>
          {features.map(({ title, text }) => (
            <div className="row" key={title}>
              <dt>{title}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section>
        <h2>Как выглядит</h2>
        <ul className="shots">
          {shots.map((shot) => {
            const { src, video, caption, width, height } = shot;
            return (
              <li key={src} style={{ "--r": width / height } as CSSProperties}>
                {video ? (
                  <Clip shot={shot} />
                ) : (
                  <Image src={src} alt="" width={width} height={height} sizes="(max-width: 760px) 92vw, 60vw" />
                )}
                <p>{caption}</p>
              </li>
            );
          })}
        </ul>
      </section>
      <Link className="next" href={`/projects/${next.id}`}>
        <span>Следующий проект</span> <b>{next.title} →</b>
      </Link>
    </main>
  );
}
