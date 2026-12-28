/** Closer than this, in pixels, the page is already in its place. */
const NEAR = 8;

/** The place where one swipe from `y` leads: always the very next one. `direction`: 1 is down the page, -1 is up. */
export function pageAfter(pages: number[], y: number, direction: number): number | undefined {
  return direction > 0 ? pages.find((page) => page > y + NEAR) : pages.findLast((page) => page < y - NEAR);
}

/** Where the page comes to rest after the wheel, so that it never stays between two cards. Outside the cards it stays free. */
export function pageAtRest(pages: number[], y: number, direction: number): number {
  if (!pages.length || y <= pages[0] || y >= pages[pages.length - 1]) return y;
  if (pages.some((page) => Math.abs(page - y) <= NEAR)) return y;
  const after = pages.findIndex((page) => page > y);
  const from = pages[after - 1], to = pages[after];
  const part = (y - from) / (to - from);
  // A tenth of the way is enough to go on; less is an accident.
  return (direction > 0 ? part > 0.1 : part >= 0.9) ? to : from;
}
