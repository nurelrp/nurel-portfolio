"use client";

import type { PointerEvent } from "react";
import type { Profile } from "@/domain/portfolio";

/** The glow leans towards the cursor. */
function lean(event: PointerEvent<HTMLDivElement>) {
  if (event.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  const { style } = event.currentTarget;
  style.setProperty("--px", ((event.clientX / innerWidth) * 2 - 1).toFixed(3));
  style.setProperty("--py", ((event.clientY / innerHeight) * 2 - 1).toFixed(3));
}

export function Hero({ profile }: { profile: Profile }) {
  return (
    <div className="hero" id="top" onPointerMove={lean}>
      <div>
        <h1>
          <span>{profile.firstName}</span> <span>{profile.lastName}</span>
        </h1>
        <p>{profile.intro}</p>
        <a className="btn" href="#msg">Написать</a>
        <a className="btn o" href="#work">Проекты</a>
      </div>
    </div>
  );
}
