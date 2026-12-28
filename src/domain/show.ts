/**
 * Plan of the first page: the name, then the projects, screen by screen. Every swipe or scroll goes to the next stop.
 */

/** One full screen of the show. `stage` 0 is the name, then the projects, then the last words; `beat` is a screen of a project. */
export type Stop = { stage: number; beat: number };

/** All distances of the scroll are in screen heights. First the name stands still, then the phone turns to the projects. */
const PAUSE = 0.1;
const TURN = 0.75;
/** Here the projects begin. */
const DECK = PAUSE + TURN;
/** The way from one screen of the projects to the next. */
const STEP = 0.5;
/** The last screen stays for this long, so that a small move of the wheel does not push it away. */
export const STAY = 0.2;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** `beats` holds the number of screens of every stage; a stage without a project has none and is one stop. */
export function stopsOf(beats: number[]): Stop[] {
  return beats.flatMap((count, stage) => Array.from({ length: Math.max(1, count) }, (_, beat) => ({ stage, beat })));
}

/** The first screen of a stage. */
export function firstStopOf(stops: Stop[], stage: number): number {
  return Math.max(0, stops.findIndex((stop) => stop.stage === stage));
}

/** Where the page is scrolled to when a stop is seen in full. */
export function placeOf(stop: number): number {
  return stop > 0 ? DECK + (stop - 1) * STEP : 0;
}

/** Which stop is seen at a place of the scroll: 1.5 is halfway between the first and the second. */
export function stopAt(position: number, count: number): number {
  const exact = position < DECK ? clamp((position - PAUSE) / TURN) : Math.min(count - 1, 1 + (position - DECK) / STEP);
  const whole = Math.round(exact);
  return Math.abs(exact - whole) < 0.005 ? whole : exact; // the browser rounds the scroll to pixels
}

/** This part of the way is enough to go on; less is an accident. */
const ENOUGH = 0.12;

/** Where the page comes to rest when the reader stops at `position`, so that it never stays between two screens. */
export function restAt(position: number, direction: number, count: number): number {
  if (position <= 0 || position >= placeOf(count - 1)) return position;
  const before = position < DECK ? 0 : Math.floor(1 + (position - DECK) / STEP + 1e-9);
  const from = placeOf(before), to = placeOf(before + 1);
  const part = (position - from) / (to - from);
  return (direction > 0 ? part > ENOUGH : part >= 1 - ENOUGH) ? to : from;
}
