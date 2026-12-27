"use client";

import { useEffect, useRef } from "react";

// Half of the head; the other half is its mirror. The same drawing as in public/logo.svg.
const OUTLINE =
  "M0 88L62 82L88 92C92 44 134 28 168 44C202 62 204 108 184 146L200 206L230 272L204 274L214 328L180 328L172 374L132 378L92 424L48 450L0 458Z";
const SHADE =
  "M184 146L200 206L230 272L204 274L214 328L180 328L172 374L132 378L92 424L48 450L0 458L0 424L54 414L104 378L138 330L150 262L168 200Z";
const DARK = [
  "M112 98C114 72 138 60 156 70C174 82 174 106 164 128L140 112Z", // ear
  "M30 306L34 246L64 222L146 184L140 222L112 250L68 262L50 306Z", // around the eye
  "M0 292L46 298L34 326L0 350Z", // nose
  "M0 104L15 128L0 158Z", "M40 108L64 112L56 146L36 136Z", "M84 124L110 134L98 164L80 154Z", "M28 166L50 164L44 196L26 200Z",
  "M176 214L190 238L180 262L166 240Z", "M158 284L176 292L168 318L150 308Z",
];
const INK = "#1b2430";
const ICE = "#7fc3e8";

function Half({ mirrored = false }: { mirrored?: boolean }) {
  return (
    // The mirrored half overlaps by a hair, otherwise a seam shows in the middle.
    <g transform={mirrored ? "translate(1.2 0) scale(-1 1)" : undefined}>
      <path d={OUTLINE} fill="#fff" />
      <path d={SHADE} fill={ICE} />
      {DARK.map((d) => <path key={d} d={d} fill={INK} />)}
      <path d="M0 348L0 372Q28 398 78 380" fill="none" stroke={INK} strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
      <g className="eye">
        <path d="M62 246L124 210Q122 236 98 246Q80 252 62 246Z" fill={ICE} />
        <circle className="pupil" data-side={mirrored ? -1 : 1} cx="94" cy="234" r="11" fill={INK} />
      </g>
    </g>
  );
}

/** The leopard from the logo. Its eyes follow the mouse. */
export function Leopard() {
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!matchMedia("(hover:hover) and (prefers-reduced-motion:no-preference)").matches) return;
    function look(event: PointerEvent) {
      if (!svg.current) return;
      const { x, y, width, height } = svg.current.getBoundingClientRect();
      const dx = event.clientX - x - width / 2;
      const dy = event.clientY - y - height * 0.45;
      const reach = Math.min(1, Math.hypot(dx, dy) / 220);
      const angle = Math.atan2(dy, dx);
      svg.current.querySelectorAll<SVGElement>(".pupil").forEach((pupil) => {
        const across = Math.cos(angle) * reach * 15 * Number(pupil.dataset.side);
        pupil.style.transform = `translate(${across}px,${Math.sin(angle) * reach * 6}px)`;
      });
    }
    addEventListener("pointermove", look, { passive: true });
    return () => removeEventListener("pointermove", look);
  }, []);

  return (
    <svg ref={svg} className="leo" viewBox="0 0 512 512" aria-hidden="true">
      <g transform="translate(256 6)">
        {[1, -1].map((side) => (
          <path key={side} d={OUTLINE} transform={`scale(${side} 1)`} fill={INK} stroke={INK} strokeWidth="30" strokeLinejoin="round" />
        ))}
        <Half />
        <Half mirrored />
      </g>
    </svg>
  );
}
