"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLayoutEffect, useRef, type CSSProperties, type MouseEvent } from "react";
import type { Profile, Project } from "@/domain/portfolio";
import { firstStopOf, placeOf, STAY, stopsOf } from "@/domain/show";

type Props = { profile: Profile; projects: Project[]; others: Project[] };

/** Letters that decide how large the title can be: capitals are wider. */
const widest = (title: string) => Math.max(...title.split(" ").map((word) => word.length * (word === word.toUpperCase() ? 1.2 : 1)));

type PhoneRun = import("./phone/scene").PhoneRun;
type StartPhone = typeof import("./phone/scene").startPhone;
let startPhone: StartPhone | undefined;

/** The first page: a 3D phone shows the projects, one screen after another, with a swipe or a scroll. */
export function Showcase({ profile, projects, others }: Props) {
  const root = useRef<HTMLElement>(null);
  const phone = useRef<PhoneRun>(undefined);
  const router = useRouter();
  const stops = stopsOf([0, ...projects.map(({ show }) => show.beats.length), 0]);
  const at = (stop: number) => `calc(${placeOf(stop)} * 100lvh)`;

  useLayoutEffect(() => {
    const element = root.current;
    if (!element) return;
    let gone = false;
    const start = (run: StartPhone) => {
      if (gone) return;
      try {
        phone.current = run(element, projects.map(({ show }) => show));
      } catch {
        element.setAttribute("data-flat", ""); // no WebGL: a plain list of projects instead
      }
    };
    // Back from a project: the phone is there at once.
    if (startPhone) start(startPhone);
    else import("./phone/scene").then((scene) => start((startPhone = scene.startPhone))).catch(() => element.setAttribute("data-flat", ""));
    return () => {
      gone = true;
      phone.current?.stop();
      phone.current = undefined;
    };
  }, [projects]);

  /** The phone flies into the page of the project. A click that opens a new tab stays an ordinary link. */
  function enter(event: MouseEvent<HTMLAnchorElement>, href: string) {
    if (!phone.current || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    event.preventDefault();
    let gone = false;
    const open = () => {
      if (gone) return;
      gone = true;
      document.documentElement.dataset.dive = "";
      setTimeout(() => delete document.documentElement.dataset.dive, 1500);
      router.push(href);
    };
    phone.current.dive(open);
    setTimeout(open, 1500); // the page opens even when the flight is stuck
  }

  return (
    <header ref={root} className="show" id="top" style={{ height: `calc(${placeOf(stops.length - 1) + STAY + 1} * 100lvh)` }}>
      <div className="show-area" id="work" style={{ top: at(1), bottom: 0 }} />
      {stops.map(({ stage }, stop) => (
        <span key={stop} className="show-anchor" id={stage && firstStopOf(stops, stage) === stop && projects[stage - 1] ? `show-${projects[stage - 1].id}` : undefined} style={{ top: at(stop) }} />
      ))}
        <div className="show-view">
          <div className="scene intro">
            <div className="name">
              <p>{profile.role}</p>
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
                  <Link className="btn o" href={`/projects/${id}`} onClick={(event) => enter(event, `/projects/${id}`)}>Подробнее <span aria-hidden="true">→</span></Link>
                  {url && <a className="btn l" href={url} target="_blank" rel="noopener">Открыть</a>}
                </div>
              </div>
            </article>
          ))}
          <div className="scene wish">
            <div className="txt">
              <h2>И это не всё</h2>
              <p>{others.map(({ title }) => title).join(", ")}.</p>
              <div className="btns"><a className="btn" href="#more">Смотреть</a></div>
            </div>
          </div>
          <div className="show-phone" aria-hidden="true" />
          <div className="show-veil" aria-hidden="true" />
          <ul className="show-list">
            {projects.map(({ id, title, show }) => (
              <li key={id}><a href={`#show-${id}`}><span>{show.label ?? title}</span></a></li>
            ))}
          </ul>
          <div className="show-steps">
            <button type="button" data-step="-1" aria-label="Назад">←</button>
            <button type="button" data-step="1" aria-label="Дальше">→</button>
          </div>
        </div>
    </header>
  );
}
