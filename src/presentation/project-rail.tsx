"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import type { Project } from "@/domain/portfolio";
import { ProjectCard } from "./project-card";

const GLIDE_MS = 1100;

/** Survives a visit to a project page, so the visitor returns to the same card. */
let lastSeen = 0;

/** Cards sit on a curve; the one in the centre faces the viewer. */
export function ProjectRail({ projects }: { projects: Project[] }) {
  const rail = useRef<HTMLDivElement>(null);
  const target = useRef<number | null>(null);
  const settle = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const element = rail.current;
    if (!element) return;
    const bend = () => {
      const middle = element.scrollLeft + element.clientWidth / 2;
      let nearest = 0;
      let shortest = Infinity;
      slots(element).forEach((slot, index) => {
        const offset = (centre(element, slot) - middle) / slot.offsetWidth;
        const turn = Math.max(-1, Math.min(1, offset));
        slot.style.setProperty("--t", String(turn));
        slot.style.setProperty("--d", String(Math.abs(turn)));
        if (Math.abs(offset) < shortest) {
          shortest = Math.abs(offset);
          nearest = index;
        }
      });
      lastSeen = nearest;
      setCurrent(nearest);
    };
    if (lastSeen > 0) {
      const left = centre(element, slots(element)[lastSeen]) - element.clientWidth / 2;
      element.scrollTo({ left, behavior: "instant" });
    }
    bend();
    element.addEventListener("scroll", bend, { passive: true });
    addEventListener("resize", bend);
    return () => {
      element.removeEventListener("scroll", bend);
      removeEventListener("resize", bend);
      clearTimeout(settle.current);
    };
  }, []);

  function move(step: number) {
    const element = rail.current;
    if (!element) return;
    const next = Math.max(0, Math.min(projects.length - 1, (target.current ?? current) + step));
    target.current = next;

    // Turning cards re-trigger snapping, which would cancel the glide.
    element.style.scrollSnapType = "none";
    clearTimeout(settle.current);
    settle.current = setTimeout(() => {
      element.style.scrollSnapType = "";
      target.current = null;
    }, GLIDE_MS);

    const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
    const left = centre(element, slots(element)[next]) - element.clientWidth / 2;
    const from = element.scrollLeft;
    element.scrollTo({ left, behavior: calm ? "instant" : "smooth" });
    // Some browsers skip smooth scrolling altogether.
    setTimeout(() => {
      if (element.scrollLeft === from && target.current === next)
        element.scrollTo({ left, behavior: "instant" });
    }, 350);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    move(event.key === "ArrowLeft" ? -1 : 1);
  }

  return (
    <>
      <div className="rail" ref={rail} tabIndex={0} role="region" aria-label="Лента проектов" onKeyDown={onKeyDown}>
        {projects.map((project, index) => (
          <div className="slot" key={project.id}>
            <ProjectCard project={project} tone={index % 3} eager={index === 0} />
          </div>
        ))}
      </div>
      <div className="btns">
        <span className="count" aria-live="polite">
          {current + 1} из {projects.length}
        </span>
        <button type="button" aria-label="Предыдущий проект" onClick={() => move(-1)}>←</button>
        <button type="button" aria-label="Следующий проект" onClick={() => move(1)}>→</button>
      </div>
    </>
  );
}

const slots = (rail: HTMLElement) => [...rail.children] as HTMLElement[];
const centre = (rail: HTMLElement, slot: HTMLElement) =>
  slot.offsetLeft - rail.offsetLeft + slot.offsetWidth / 2;
