"use client";

import { useEffect, useRef, type SyntheticEvent } from "react";
import type { Shot } from "@/domain/portfolio";

/** A silent clip that plays only while it is on the screen. */
export function Clip({ shot, controls = true }: { shot: Shot; controls?: boolean }) {
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const element = video.current;
    if (!element || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    const observer = new IntersectionObserver(
      ([{ isIntersecting }]) => {
        // The browser may refuse to autoplay; the controls are still there.
        if (isIntersecting) element.play().catch(() => {});
        else element.pause();
      },
      { threshold: 0.4 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const { src, video: file, caption, width, height, from = 0 } = shot;
  // Jumps over the loading screen at the start, also when the clip starts again.
  const skip = ({ currentTarget: element }: SyntheticEvent<HTMLVideoElement>) => {
    if (element.currentTime < from && !element.seeking) element.currentTime = from;
  };
  return (
    <video ref={video} src={file} poster={src} width={width} height={height} aria-label={caption} muted loop playsInline controls={controls} preload="none" onPlaying={skip} onTimeUpdate={skip} />
  );
}
