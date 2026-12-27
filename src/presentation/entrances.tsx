"use client";

import { useEffect } from "react";

const PARTS = ".steps h2,.steps li,.steps .btn,.cv h2,.cv .row,.end,.end .form,.end ul";

/**
 * Starts the entrance of a part when it comes into view; the look of every entrance is in the styles.
 * Only parts below the screen are hidden, so without scripts everything stays visible.
 */
export function Entrances() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting, boundingClientRect } of entries) {
          // Parts that were jumped over are shown as well.
          if (!isIntersecting && boundingClientRect.top > 0) continue;
          (target as HTMLElement).dataset.enter = "go";
          observer.unobserve(target);
        }
      },
      { rootMargin: "0px 0px -16% 0px" },
    );
    for (const part of document.querySelectorAll<HTMLElement>(PARTS)) {
      if (part.getBoundingClientRect().top < innerHeight) continue;
      part.dataset.enter = "wait";
      observer.observe(part);
    }
    return () => observer.disconnect();
  }, []);
  return null;
}
