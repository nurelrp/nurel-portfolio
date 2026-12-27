"use client";

import { useEffect, useRef } from "react";
import type { Shot } from "@/domain/portfolio";

/** A silent clip that plays only while it is on the screen. */
export function Clip({ shot }: { shot: Shot }) {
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

  const { src, video: file, caption, width, height } = shot;
  return (
    <video ref={video} src={file} poster={src} width={width} height={height} aria-label={caption} muted loop playsInline controls preload="none" />
  );
}
