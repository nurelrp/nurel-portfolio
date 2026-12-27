"use client";

import { useEffect } from "react";

const PARTS = ".steps h2,.steps li,.steps .btn,.cv h2,.cv .row,.end,.end .form,.end ul";

/**
 * Starts the entrance of a part every time it comes into view from below; the look of every entrance is in the styles.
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
        }
      },
      { rootMargin: "0px 0px -16% 0px" },
    );
    // Endless movements run only in a section that is on the screen: the 3D phone needs the power.
    const awake = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) target.toggleAttribute("data-asleep", !isIntersecting);
    });
    for (const section of document.querySelectorAll("#offer,.steps,.end")) awake.observe(section);
    // A part that went back below the screen is ready to play again.
    const reset = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting, boundingClientRect } of entries)
        if (!isIntersecting && boundingClientRect.top > 0) (target as HTMLElement).dataset.enter = "wait";
    });
    for (const part of document.querySelectorAll<HTMLElement>(PARTS)) {
      if (part.getBoundingClientRect().top >= innerHeight) part.dataset.enter = "wait";
      observer.observe(part);
      reset.observe(part);
    }
    return () => {
      observer.disconnect();
      reset.disconnect();
      awake.disconnect();
    };
  }, []);
  return null;
}
