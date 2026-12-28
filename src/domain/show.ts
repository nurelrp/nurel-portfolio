/**
 * Plan of the first page. Scrolling brings the reader from the name to the projects and then on to the rest of the page.
 * What the phone shows changes only with a swipe: from stop to stop.
 */

/** One full screen of the show. `stage` 0 is the name, then the projects, then the last words; `beat` is a screen of a project. */
export type Stop = { stage: number; beat: number };

/** All distances of the scroll are in screen heights. First the name stands still, then the phone turns to the projects. */
export const PAUSE = 0.1;
export const TURN = 0.75;
/** Here the projects begin. */
export const DECK = PAUSE + TURN;
/** The projects stay for this long, so that a small move of the wheel does not push them away. */
export const STAY = 0.35;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** `beats` holds the number of screens of every stage; a stage without a project has none and is one stop. */
export function stopsOf(beats: number[]): Stop[] {
  return beats.flatMap((count, stage) => Array.from({ length: Math.max(1, count) }, (_, beat) => ({ stage, beat })));
}

/** The first screen of a stage. */
export function firstStopOf(stops: Stop[], stage: number): number {
  return Math.max(0, stops.findIndex((stop) => stop.stage === stage));
}

/** How far the way from the name to the projects is: 0 is the name, 1 is the projects. */
export function turnAt(position: number): number {
  const part = clamp((position - PAUSE) / TURN);
  return part > 0.995 ? 1 : part; // the browser rounds the scroll to pixels
}

/** This part of the way is enough to go on; less is an accident. */
const ENOUGH = 0.12;

/** Where the page comes to rest when the reader stops at `position`, so that it never stays between the name and the projects. */
export function restAt(position: number, direction: number): number {
  if (position <= 0 || position >= DECK) return position;
  const part = position / DECK;
  return (direction > 0 ? part > ENOUGH : part >= 1 - ENOUGH) ? DECK : 0;
}
