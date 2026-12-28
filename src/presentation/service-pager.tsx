"use client";

import { useEffect } from "react";
import { pageAfter, pageAtRest } from "@/domain/pages";
import { Follower } from "./phone/easing";
import { watchRest, watchSwipe } from "./phone/swipe";

/** How quickly a card comes: the same as the screens of the phone. */
const PACE = 5.5;

/**
 * One swipe over the services shows the next card, as in a feed of short videos.
 * The parts to read and to write in, below, are scrolled as usual.
 */
export function ServicePager() {
  useEffect(() => {
    const list = document.querySelector<HTMLElement>(".services");
    const after = document.querySelector<HTMLElement>(".steps");
    if (!list || !after || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cards = [...list.children] as HTMLElement[];

    let pages: number[] = [];
    const measure = () => {
      // The cards stick to the top, so their places are counted from the list.
      let y = list.getBoundingClientRect().top + scrollY;
      const places = cards.map((card) => {
        const place = y;
        y += card.offsetHeight + parseFloat(getComputedStyle(card).marginBottom);
        return place;
      });
      // A card that does not fit has to be scrolled to be read.
      const fits = cards.every((card) => card.offsetHeight <= innerHeight + 2);
      pages = fits ? [...places, after.getBoundingClientRect().top + scrollY].map(Math.round) : [];
      list.toggleAttribute("data-paged", fits);
    };
    measure();
    const sizes = new ResizeObserver(measure);
    sizes.observe(document.body);
    addEventListener("resize", measure);

    let frame = 0;
    const halt = () => cancelAnimationFrame(frame);
    /** `speed`: pixels per second at the start. */
    const glide = (goal: number, speed = 0) => {
      halt();
      const size = innerHeight;
      const at = new Follower(scrollY / size, PACE);
      at.launch(goal / size, speed / size);
      let before = performance.now();
      const step = (now: number) => {
        const y = at.step(goal / size, Math.min(0.05, Math.max(0, now - before) / 1000)) * size;
        before = now;
        const arrived = Math.abs(y - goal) < 0.5;
        scrollTo({ top: arrived ? goal : y, behavior: "instant" });
        if (!arrived) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    };

    let from = 0, way = 0;
    const unwatchSwipe = watchSwipe(list, {
      start(axis, pointer) {
        if (axis === "x" || pointer === "mouse" || !pages.length) return false;
        halt();
        measure();
        from = scrollY;
        way = 0;
        return true;
      },
      move(now) {
        way = now;
        scrollTo({ top: from - way, behavior: "instant" });
      },
      end(speed) {
        const moved = -way - speed * 0.18;
        if (Math.abs(moved) < innerHeight * 0.12) return glide(from);
        const direction = Math.sign(moved);
        // Above the first card and below the last one there are no cards to stop at.
        glide(pageAfter(pages, from, direction) ?? from + direction * innerHeight * 0.85, -speed);
      },
    });

    // Only the reader's own wheel or finger is finished for them, never a jump from a link.
    let driven = false;
    const onDrive = () => {
      driven = true;
      halt();
    };
    const unwatchRest = watchRest((direction) => {
      if (!driven) return;
      driven = false;
      const rest = pageAtRest(pages, scrollY, direction);
      if (Math.abs(rest - scrollY) > 1.5) glide(rest);
    }, () => {});
    addEventListener("wheel", onDrive, { passive: true });
    after.addEventListener("touchmove", onDrive, { passive: true });
    addEventListener("pointerdown", halt);
    addEventListener("keydown", halt);
    return () => {
      halt();
      unwatchSwipe();
      unwatchRest();
      sizes.disconnect();
      removeEventListener("resize", measure);
      removeEventListener("wheel", onDrive);
      after.removeEventListener("touchmove", onDrive);
      removeEventListener("pointerdown", halt);
      removeEventListener("keydown", halt);
      list.removeAttribute("data-paged");
    };
  }, []);
  return null;
}
