"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, type CSSProperties } from "react";
import type { Profile, Project } from "@/domain/portfolio";
import { anchorOf, planShow } from "@/domain/show";

type Props = { profile: Profile; projects: Project[] };

/** Letters that decide how large the title can be: capitals are wider. */
const widest = (title: string) => Math.max(...title.split(" ").map((word) => word.length * (word === word.toUpperCase() ? 1.2 : 1)));

type StartPhone = typeof import("./phone/scene").startPhone;
let startPhone: StartPhone | undefined;

/** The first page: a 3D phone turns while scrolling and shows one project after another. */
export function Showcase({ profile, projects }: Props) {
  const root = useRef<HTMLElement>(null);
  const plan = planShow([0, ...projects.map(({ show }) => show.beats.length), 0]);
  const at = (stage: number) => `calc(${anchorOf(plan, stage)} * 100lvh)`;

  useLayoutEffect(() => {
    const element = root.current;
    if (!element) return;
    let stop: (() => void) | undefined;
    let gone = false;
    const start = (run: StartPhone) => {
      if (gone) return;
      try {
        stop = run(element, projects.map(({ show }) => show), planShow([0, ...projects.map(({ show }) => show.beats.length), 0]));
      } catch {
        element.setAttribute("data-flat", ""); // no WebGL: a plain list of projects instead
      }
    };
    // Back from a project: the phone is there at once.
    if (startPhone) start(startPhone);
    else import("./phone/scene").then((scene) => start((startPhone = scene.startPhone))).catch(() => element.setAttribute("data-flat", ""));
    return () => {
      gone = true;
      stop?.();
    };
  }, [projects]);

  return (
    <header ref={root} className="show" id="top" style={{ height: `calc(${plan.total + 1} * 100lvh)` }}>
      <div className="show-area" id="work" style={{ top: at(1), bottom: "150lvh" }} />
      {projects.map(({ id }, index) => (
        <span key={id} className="show-anchor" id={`show-${id}`} style={{ top: at(index + 1) }} />
      ))}
        <div className="show-view">
          <div className="scene intro">
            <div className="name">
              <p>{profile.role}</p>
              {/* The last name is only for the printed CV. */}
              <h1><span>{profile.firstName}</span> <b>{profile.lastName}</b></h1>
            </div>
            <img className="show-logo" src="/logo.svg" alt="" width={300} height={300} loading="lazy" />
            <div className="sub">
              <p>{profile.intro}</p>
              <div className="btns">
                <a className="btn" href="#msg">Написать</a>
                <a className="btn o" href="#work">Проекты</a>
              </div>
            </div>
          </div>
          {projects.map(({ id, title, kind, active, url, show }) => (
            <article className="scene work" key={id}>
              <div className="txt">
                <p className="kind">{active ? `${kind}, развиваю сейчас` : kind}</p>
                <h2 style={{ "--n": widest(title) } as CSSProperties}>{title}</h2>
                <div className="beats">{show.beats.map(({ text }) => <p key={text}>{text}</p>)}</div>
                <div className="btns">
                  {url && <a className="btn o" href={url} target="_blank" rel="noopener">Открыть</a>}
                  <Link className={url ? "btn l" : "btn o"} href={`/projects/${id}`}>Подробнее</Link>
                </div>
              </div>
            </article>
          ))}
          <div className="scene wish">
            <div className="txt">
              <h2>Нужно своё?</h2>
              <p>Расскажите идею, а я сделаю приложение, сайт или игру.</p>
              <div className="btns"><a className="btn" href="#msg">Написать</a></div>
            </div>
          </div>
          <div className="show-phone" aria-hidden="true" />
          <ul className="show-list">
            {projects.map(({ id, title, show }) => (
              <li key={id}><a href={`#show-${id}`}><span>{show.label ?? title}</span></a></li>
            ))}
          </ul>
        </div>
    </header>
  );
}
