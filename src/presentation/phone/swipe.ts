export type Axis = "x" | "y";
type Handlers = {
  /** A movement has begun. Returns false when it is not wanted now. `pointer`: "touch", "mouse" or "pen". */
  start(axis: Axis, pointer: string): boolean;
  /** `way`: pixels from the start, to the right or down is more than 0. */
  move(way: number): void;
  /** `speed`: pixels per second at the moment of letting go. */
  end(speed: number): void;
};

/** Pixels before it is clear where the finger goes. */
const SLOP = 8;

/** Swipes with a finger or a mouse. `touch-action` says which of them the browser keeps for scrolling. */
export function watchSwipe(box: HTMLElement, { start, move, end }: Handlers) {
  let finger: { id: number; x: number; y: number; axis?: Axis } | undefined;
  let trail: { place: number; time: number }[] = [];

  const onDown = (event: PointerEvent) => {
    if (finger || !event.isPrimary || event.button) return;
    if (event.pointerType === "mouse" && (event.target as Element).closest("a, button")) return;
    finger = { id: event.pointerId, x: event.clientX, y: event.clientY };
  };
  const onMove = (event: PointerEvent) => {
    if (event.pointerId !== finger?.id) return;
    const { clientX: x, clientY: y } = event;
    if (!finger.axis) {
      const across = Math.abs(x - finger.x), along = Math.abs(y - finger.y);
      if (Math.max(across, along) < SLOP) return;
      const axis = along > across ? "y" : "x";
      if (!start(axis, event.pointerType)) {
        finger = undefined;
        return;
      }
      finger.axis = axis;
      finger.x = x; // from here on, so that nothing jumps
      finger.y = y;
      trail = [];
      box.setPointerCapture(event.pointerId); // also keeps a link under the finger from opening
      box.dataset.held = "";
    }
    const place = finger.axis === "x" ? x : y;
    trail = [...trail.filter(({ time }) => event.timeStamp - time < 90), { place, time: event.timeStamp }];
    move(place - finger[finger.axis]);
  };
  const onUp = (event: PointerEvent) => {
    if (event.pointerId !== finger?.id) return;
    const { axis } = finger;
    finger = undefined;
    if (!axis) return;
    delete box.dataset.held;
    const recent = trail.filter(({ time }) => event.timeStamp - time < 90);
    const [first] = recent, last = recent.at(-1);
    const time = last && first ? last.time - first.time : 0;
    end(time > 0 ? ((last!.place - first.place) / time) * 1000 : 0);
  };

  box.addEventListener("pointerdown", onDown);
  box.addEventListener("pointermove", onMove);
  box.addEventListener("pointerup", onUp);
  box.addEventListener("pointercancel", onUp);
  return () => {
    box.removeEventListener("pointerdown", onDown);
    box.removeEventListener("pointermove", onMove);
    box.removeEventListener("pointerup", onUp);
    box.removeEventListener("pointercancel", onUp);
    delete box.dataset.held;
  };
}

/** Calls `rest` when the page has stopped and no finger holds it (`direction`: 1 is down, -1 is up) and `touch` when a finger comes down. */
export function watchRest(rest: (direction: number) => void, touch: () => void) {
  // Older Safari has no `scrollend`: there a pause means the end.
  const signalled = "onscrollend" in window;
  let before = scrollY, direction = 1, touching = false, timer = 0;

  const wait = (time: number) => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      if (!touching) rest(direction);
    }, time);
  };
  const onScroll = () => {
    if (scrollY !== before) direction = Math.sign(scrollY - before);
    before = scrollY;
    if (signalled) window.clearTimeout(timer);
    else wait(170);
  };
  const onEnd = () => wait(90);
  const onTouch = (event: TouchEvent) => {
    if (!touching && event.touches.length) touch();
    touching = event.touches.length > 0;
    if (!touching) wait(170);
  };

  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("scrollend", onEnd);
  for (const type of ["touchstart", "touchend", "touchcancel"] as const) addEventListener(type, onTouch, { passive: true });
  return () => {
    window.clearTimeout(timer);
    removeEventListener("scroll", onScroll);
    removeEventListener("scrollend", onEnd);
    for (const type of ["touchstart", "touchend", "touchcancel"] as const) removeEventListener(type, onTouch);
  };
}
