import * as THREE from "three";
import type { Show } from "@/domain/portfolio";
import { placeOf, restAt, STAY, stopAt, stopsOf, type Stop } from "@/domain/show";
import { clamp, eager, Follower, mix, outExpo, soft, unsoft } from "./easing";
import { createPhone, createStudio, createTexture, PHONE_HEIGHT } from "./model";
import { calm, leopardScreen, pictureOf, projectScreen } from "./screens";
import { watchRest, watchSwipe, type Axis } from "./swipe";

const LIGHT = { base: "#2aa9ff", glow: "#9fe0ff" };
const DISTANCE = 9;
const FOV = 26;
/** A move of the page in one frame, in screens, that only a link makes. */
const LEAP = 0.7;
/** Height of the world that fits on the screen. */
const VIEW = 2 * DISTANCE * Math.tan(THREE.MathUtils.degToRad(FOV / 2));

/** An app comes in with a swipe on the screen, the phone stays in place. Before games it turns over. */
const swiped = (from?: Show, to?: Show) => !!from && !from.wide && !!to?.app;

/** The phone keeps turning a little while the screens of one project change. */
const SWAY = 0.17;

type Pose = { x: number; y: number; size: number; turnX: number; turnY: number; turnZ: number };

/** Building the scene takes a third of a second, so it is built once and moves from page to page. */
/** One picture of every project, one after another: a jump over several projects must not show a dark screen. */
async function fetchFirstPictures(stages: (Show | undefined)[]) {
  if ((navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
  for (const show of stages) {
    const src = show?.beats[0].src;
    if (!src || src.endsWith(".mp4")) continue;
    await calm();
    await pictureOf(src).decode().catch(() => {});
  }
}

function buildStage(stages: (Show | undefined)[], still: boolean) {
  const canvas = document.createElement("canvas");
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const world = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 50);
  camera.position.z = DISTANCE;
  const mirror = new THREE.PMREMGenerator(renderer);
  world.environment = mirror.fromScene(createStudio(), 0.03).texture;
  const lights = [new THREE.DirectionalLight("#fff", 1.6), new THREE.DirectionalLight("#fff", 1.1)];
  lights[0].position.set(-3, -2, 2);
  lights[1].position.set(2.8, 1.8, -0.6);
  const { phone, display, swipe } = createPhone();
  world.add(phone, ...lights);

  /** `opened`: how far the first flight of the phone is; `power`: brightness of its screen. */
  const state = { opened: still ? 1 : 0, power: still ? 1 : 0 };
  const own = () => document.createElement("canvas");
  const first = own();
  const leopard = { map: createTexture(first), screen: leopardScreen(first, still, () => state.power) };
  const screens = stages.map((show) => {
    if (!show) return leopard;
    const picture = own();
    return { map: createTexture(picture), screen: projectScreen(picture, show, still) };
  });
  display.map = swipe.nextMap.value = leopard.map;

  /** Prepares a screen before it is needed. */
  async function warm(index: number) {
    const item = screens[index];
    if (!item || item === leopard || ready.has(index)) return;
    ready.add(index);
    await item.screen.warm();
    await calm();
    renderer.initTexture(item.map);
  }
  const ready = new Set<number>();
  void fetchFirstPictures(stages);
  return { canvas, renderer, world, camera, lights, phone, display, swipe, state, screens, warm };
}
let stageOnce: ReturnType<typeof buildStage> | undefined;

/** `dive`: the phone flies at the viewer until its screen fills the window, then `done` is called. */
export type PhoneRun = { stop(): void; dive(done: () => void): void };

/** On a narrow screen: the bottom of the menu and the space around the phone, in pixels. */
const NAV = 66;
const GAP = 14;

/** How quickly the phone comes to the next screen: a smaller number is slower. 5.5 takes a bit more than half a second. */
const PACE = 5.5;

/** Seconds of the flight into a project. */
const DIVE = 0.8;

/** The phone moves a little by itself once, to show that it can be swiped. */
let taught = false;

/** Runs the phone inside `.show`. Throws when the device has no WebGL. */
export function startPhone(root: HTMLElement, shows: Show[]): PhoneRun {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const stages: (Show | undefined)[] = [undefined, ...shows, undefined];
  const last = stages.length - 1;
  const stops = stopsOf(stages.map((show) => show?.beats.length ?? 0));
  const end = placeOf(stops.length - 1);
  const box = root.querySelector<HTMLElement>(".show-view")!;
  const scenes = [...box.querySelectorAll<HTMLElement>(".scene")];
  const list = box.querySelector<HTMLElement>(".show-list")!;
  const steps = box.querySelector<HTMLElement>(".show-steps")!;
  const links = [...list.querySelectorAll("a")];
  const name = box.querySelector<HTMLElement>(".name")!;
  const colors = stages.map((show) => ({ base: new THREE.Color((show ?? LIGHT).base), glow: new THREE.Color((show ?? LIGHT).glow) }));

  const { canvas, renderer, world, camera, lights, phone, display, swipe, state, screens, warm } = (stageOnce ??= buildStage(stages, still));
  box.querySelector(".show-phone")!.append(canvas);

  let unit = 1, narrow = false, top = 0;
  /** Where the text of every stage starts, in pixels from the top. */
  let texts: number[] = [];
  function resize() {
    const { clientWidth: width, clientHeight: height } = box;
    unit = height;
    top = root.getBoundingClientRect().top + scrollY;
    narrow = width <= 820 && height > 560;
    texts = scenes.map((scene) => (scene.firstElementChild as HTMLElement).offsetTop);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  /** x and y are parts of the visible width and height. */
  function pose(index: number): Pose {
    const wide = !!stages[index]?.wide;
    const width = VIEW * camera.aspect;
    const edge = index === 0 || index === last;
    const side = Math.PI / 2;
    if (narrow) {
      // Between the menu and the text. The panels of a phone browser hide a part of the screen, so the place is measured.
      const from = NAV + GAP, to = texts[index] - GAP;
      const free = (VIEW * (to - from)) / unit;
      const size = wide ? Math.min(width * 0.8, free * 1.8) : Math.min(free * 0.94, VIEW * 0.56, width * 1.5);
      return { x: 0, y: 0.5 - (from + to) / 2 / unit, size, turnX: 0.06, turnY: wide ? 0.16 : -0.3, turnZ: wide ? side : 0.05 };
    }
    const size = wide ? Math.min(width * 0.4, VIEW * 1.1) : VIEW * (edge ? 0.72 : 0.78);
    return {
      x: wide ? 0.09 : 0,
      y: index === 0 ? 0 : -0.045,
      size,
      turnX: 0.08,
      turnY: wide ? 0.3 : index === last ? 0.35 : -0.36,
      turnZ: wide ? side + 0.05 : index === last ? -0.06 : 0.07,
    };
  }

  const pointer = { x: 0, y: 0 };
  const look = { x: new Follower(0, 7), y: new Follower(0, 7) };
  const onPointer = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    pointer.x = (event.clientX / innerWidth) * 2 - 1;
    pointer.y = (event.clientY / innerHeight) * 2 - 1;
  };

  /** The screen where a finger came down. One flick goes to the next one, however far the page still rolls. */
  let held: number | undefined;
  const goal = () => {
    const position = (scrollY - top) / unit;
    if (held === undefined || position > end + 0.02) return clamp(position, 0, end);
    return clamp(position, placeOf(held - 1), Math.min(end, placeOf(held + 1)));
  };
  resize();
  const scroll = new Follower(goal(), PACE);
  if (scroll.value > 0.2) state.opened = state.power = 1;
  const base = new THREE.Color(), glow = new THREE.Color();
  let aim = scroll.value;
  let rested = 0, shown = -1, started = 0, before = 0, frames = 0;
  let diving: { start?: number; done: () => void } | undefined;
  const veil = box.querySelector<HTMLElement>(".show-veil")!;

  /** A swipe on its way. `at` counts in stops: 1.5 is halfway between the first and the second. `near`: the stop it starts from. */
  let trip: { axis: Axis; at: Follower; from: number; near: number; goal?: number } | undefined;
  /** The way of the finger from one screen to the next, in pixels. */
  const reach = (axis: Axis) => (axis === "y" ? box.clientHeight * 0.55 : box.clientWidth * (narrow ? 0.7 : 0.35));
  /** Between the first and the last stop a swipe up belongs to the phone. At the ends the page is scrolled as usual. */
  const upward = () => {
    const stop = trip?.goal ?? Math.round(stopAt(scroll.value, stops.length));
    return !still && stop > 0 && stop < stops.length - 1 && (scrollY - top) / unit < end;
  };

  /** Starts a swipe where the phone is now. */
  function begin(axis: Axis) {
    const from = trip?.at.value ?? stopAt(scroll.value, stops.length);
    taught = true;
    // The next swipe may come before the phone has arrived: it counts from where the phone is going.
    return (trip = { axis, at: trip?.at ?? new Follower(from, PACE), from, near: trip?.goal ?? Math.round(from) });
  }
  /** `speed`: of the finger, in stops per second. */
  function finish(goal: number, speed = 0) {
    if (!trip) return;
    trip.goal = goal;
    trip.at.launch(goal, speed);
    moveTo(placeOf(goal));
  }
  function step(by: number) {
    if (diving) return;
    const from = trip?.goal ?? Math.round(stopAt(scroll.value, stops.length));
    begin("x");
    finish(clamp(from + by, 1, stops.length - 1));
  }

  /** Moves the page at once: the phone follows on its own. */
  function moveTo(position: number) {
    held = undefined;
    scrollTo({ top: top + position * unit, behavior: "instant" });
    aim = goal();
  }

  const unwatchSwipe = watchSwipe(box, {
    start(axis) {
      if (diving || (scrollY - top) / unit > end + STAY || (axis === "y" && !upward())) return false;
      begin(axis);
      return true;
    },
    move(way) {
      if (!trip) return;
      const { near } = trip;
      trip.at.jump(clamp(trip.from - way / reach(trip.axis), Math.max(0, near - 1), Math.min(stops.length - 1, near + 1)));
    },
    end(speed) {
      if (!trip) return;
      const { near } = trip;
      const pace = clamp(-speed / reach(trip.axis), -6, 6);
      // A short quick swipe is enough, a slow one has to go a quarter of the way.
      const way = trip.at.value - trip.from + pace * 0.18;
      const goal = clamp(near + (Math.abs(way) > 0.25 ? Math.sign(way) : 0), 0, stops.length - 1);
      finish(goal, pace);
    },
  });

  const unwatchRest = watchRest((direction) => {
    if (still || trip || diving) return;
    const position = (scrollY - top) / unit;
    if (position >= end) held = undefined;
    const rest = restAt(held === undefined ? position : goal(), direction, stops.length);
    if (Math.abs(rest - position) * unit > 1.5) moveTo(rest);
    held = undefined;
  }, () => {
    if (still || trip || diving || (scrollY - top) / unit > end + 0.02) return;
    const seen = goal();
    if (held !== undefined && Math.abs(seen - (scrollY - top) / unit) * unit > 1.5) moveTo(seen); // the page still rolls after the last flick
    held = Math.round(stopAt(seen, stops.length));
  });

  const listening = new AbortController();
  for (const button of box.querySelectorAll<HTMLButtonElement>("[data-step]")) {
    button.addEventListener("click", () => step(Number(button.dataset.step)), { signal: listening.signal });
  }
  addEventListener("keydown", ({ key, target, altKey, ctrlKey, metaKey }) => {
    if ((key !== "ArrowLeft" && key !== "ArrowRight") || altKey || ctrlKey || metaKey) return;
    const place = (scrollY - top) / unit;
    if (place < 0.4 || place > end + 0.6 || (target as Element).closest?.("input, textarea")) return;
    step(key === "ArrowLeft" ? -1 : 1);
  }, { signal: listening.signal });

  /** What the phone shows now. */
  function whereabouts(target: number, seconds: number) {
    if (trip?.goal !== undefined) {
      const { at, goal: stop } = trip;
      const gap = at.value - stop;
      at.step(stop, seconds);
      if (still || (gap && gap * (at.value - stop) <= 0)) at.jump(stop); // it has arrived; no swing to the other side
      if (at.value === stop && !at.speed) {
        scroll.jump(placeOf(stop));
        trip = undefined;
      }
    }
    const now = trip ? trip.at.value : stopAt(still ? target : scroll.step(target, seconds), stops.length);
    if (now > 1.5) taught = true;
    const index = Math.min(stops.length - 1, Math.floor(now));
    return between(stops[index], stops[Math.min(stops.length - 1, index + 1)], now - index);
  }

  /** `turn`: the way from one stage to another. Inside a project only its beat changes. */
  function between(from: Stop, to: Stop, part: number) {
    if (!part) return { stage: from.stage, next: from.stage, turn: 0, beat: from.beat, nextBeat: from.beat };
    if (from.stage !== to.stage) return { stage: from.stage, next: to.stage, turn: part, beat: from.beat, nextBeat: to.beat };
    // The picture moves with the finger from the first pixel, so the pauses of the beat are left out.
    const beat = from.beat + 0.15 + 0.7 * unsoft(mix(part, soft(part), 0.3));
    return { stage: from.stage, next: from.stage, turn: 0, beat, nextBeat: beat };
  }

  /** The phone turns a little from screen to screen of one project: from -1 to 1. */
  function lean(stage: number, beat: number) {
    const count = stages[stage]?.beats.length ?? 0;
    return count > 1 ? (beat / (count - 1)) * 2 - 1 : -1;
  }

  function moveText(stage: number, next: number, turn: number, beat: number, nextBeat: number) {
    const half = swiped(stages[stage], stages[next]) ? 0.5 : 0.46;
    scenes.forEach((scene, index) => {
      const part = index === stage ? 1 - clamp(turn / half) : index === next ? clamp((turn - 1 + half) / half) : 0;
      const seen = soft(part);
      scene.style.visibility = seen > 0 ? "visible" : "hidden";
      scene.style.opacity = String(seen);
      if (!seen) return;
      const direction = index === stage ? -1 : 1;
      if (index && !still) {
        // The text goes where the finger goes. The line in front moves the most, so the lines never meet.
        const lines = [...scene.firstElementChild!.children] as HTMLElement[];
        lines.forEach((line, order) => {
          const place = direction < 0 ? lines.length - 1 - order : order;
          line.style.transform = `translate${trip?.axis === "x" ? "X" : "Y"}(${direction * (1 - seen) * (44 + place * 30)}px)`;
        });
      }
      const current = index === stage ? beat : nextBeat;
      scene.querySelectorAll<HTMLElement>(".beats p").forEach((line, order) => {
        line.style.opacity = String(soft(clamp(1 - (Math.abs(current - order) - 0.12) / 0.38)));
        if (!still) line.style.transform = `translate${trip?.axis === "x" ? "X" : "Y"}(${clamp((order - current) * 2, -1, 1) * 24}px)`;
      });
    });
  }

  function frame(now: number) {
    const time = now / 1000;
    started ||= time;
    const seconds = Math.min(0.05, time - (before || time));
    before = time;
    const age = time - started;
    if (state.opened < 1) state.opened = Math.min(1, age / 2.3);
    if (state.power < 1) state.power = state.opened >= 1 ? 1 : clamp((age - 0.95) / 0.35);
    // A new page gets its scroll position a moment later: go there at once, without running through all projects.
    // The same after a click on a link: no wheel or finger moves the page so far in one frame.
    const target = goal();
    if (frames++ < 6 || Math.abs(target - aim) > LEAP) {
      trip = undefined;
      scroll.jump(target);
    }
    aim = target;

    const { stage, next, turn: raw, beat, nextBeat } = whereabouts(target, seconds);
    if (!taught && !still && !trip && stage === 1 && !raw) {
      rested += seconds;
      if (rested > 0.9) {
        begin(narrow ? "y" : "x");
        finish(1);
        trip!.at.speed = 2;
      }
    }
    const turn = still ? Math.round(raw) : eager(raw);
    const swipes = swiped(stages[stage], stages[next]);
    const from = pose(stage), to = pose(next);
    const at = (key: keyof Pose) => mix(from[key], to[key], turn);
    const lookX = still ? 0 : look.x.step(pointer.x, seconds);
    const lookY = still ? 0 : look.y.step(pointer.y, seconds);
    const idle = still ? 0 : 1;
    const sway = still ? 0 : mix(lean(stage, beat), lean(next, nextBeat), turn) * SWAY;
    const enter = state.opened < 1 ? 1 - outExpo(clamp(age / 2.1)) : 0; // first show: the phone flies up and spins

    phone.scale.setScalar((at("size") / PHONE_HEIGHT) * (1 - Math.sin(turn * Math.PI) * (swipes ? 0.05 : 0.13)) * (1 - enter * 0.35));
    phone.position.set(at("x") * VIEW * camera.aspect, (at("y") - enter * 1.05) * VIEW + Math.sin(time * 1.1) * 0.025 * idle, 0);
    phone.rotation.set(at("turnX") + lookY * 0.09, at("turnY") + sway + (still ? 0 : swipes ? Math.sin(turn * Math.PI) * 0.3 : turn * Math.PI * 2) + lookX * 0.16 - enter * Math.PI * 3, 0);
    phone.rotateZ(at("turnZ") + Math.sin(time * 0.8) * 0.012 * idle);

    const visible = turn < 0.5 ? stage : next;
    if (diving) {
      // By the clock, not by frames: a slow phone shows fewer frames, but the flight is not longer.
      diving.start ??= time;
      const flown = Math.min(1, (time - diving.start) / DIVE);
      const part = soft(flown) ** 1.4;
      const wide = !!stages[visible]?.wide;
      // The screen of the phone has to cover the window from edge to edge.
      const across = wide ? PHONE_HEIGHT : PHONE_HEIGHT * 0.445;
      const down = wide ? PHONE_HEIGHT * 0.445 : PHONE_HEIGHT;
      const cover = Math.max((VIEW * camera.aspect) / across, VIEW / down);
      const { scale, position: place, rotation } = phone;
      scale.setScalar(mix(scale.x, cover, part));
      place.set(mix(place.x, 0, part), mix(place.y, 0, part), 0);
      rotation.set(mix(rotation.x, 0, part), mix(rotation.y, Math.round(rotation.y / (Math.PI * 2)) * Math.PI * 2, part), mix(rotation.z, wide ? Math.PI / 2 : 0, part));
      veil.style.opacity = String(soft(clamp((flown - 0.5) / 0.45)));
      if (flown >= 1) {
        diving.done();
        diving.done = () => {};
      }
    }
    const { map, screen } = screens[visible];
    if (visible !== shown) {
      shown = visible;
      screens[visible].screen.load();
      for (const near of [visible + 1, visible - 1, visible + 2]) warm(near);
      for (const other of screens) if (other.screen !== screen) other.screen.pause();
      links.forEach((link, index) => (index + 1 === visible ? link.setAttribute("aria-current", "true") : link.removeAttribute("aria-current")));
    }
    screen.play();
    if (screen.draw(time, visible === stage ? beat : nextBeat, { x: lookX, y: lookY }, trip?.axis === "x")) map.needsUpdate = true;
    swipe.swipe.value = 0;
    swipe.upward.value = trip?.axis !== "x";
    const touch = upward() ? "pinch-zoom" : "";
    if (box.style.touchAction !== touch) box.style.touchAction = touch;
    if (swipes && turn > 0 && turn < 1 && !still) {
      const other = visible === stage ? next : stage;
      const side = screens[other];
      side.screen.load();
      if (side.screen.draw(time, other === stage ? beat : nextBeat, { x: 0, y: 0 })) side.map.needsUpdate = true;
      display.map = screens[stage].map;
      swipe.nextMap.value = screens[next].map;
      swipe.swipe.value = turn; // already eased: easing it twice makes a jerk in the middle
    } else display.map = map;

    base.lerpColors(colors[stage].base, colors[next].base, turn);
    glow.lerpColors(colors[stage].glow, colors[next].glow, turn);
    box.style.setProperty("--base", `#${base.getHexString()}`);
    box.style.setProperty("--glow", `#${glow.getHexString()}`);
    for (const light of lights) light.color.copy(glow);

    moveText(stage, next, still ? turn : raw, beat, nextBeat);
    const apart = soft(stage ? 1 : clamp(raw * 1.1)) * 46;
    if (!still) name.style.transform = `translateX(${-apart}vw)`;
    // The names of the projects are away beside the first and the last words, the arrows only beside the first.
    const begun = stage ? 1 : clamp((raw - 0.7) / 0.3);
    const listed = Math.min(begun, stage === last ? 0 : next === last ? 1 - clamp(raw / 0.3) : 1);
    steps.style.opacity = String(begun);
    steps.style.visibility = begun ? "visible" : "hidden";
    list.style.opacity = String(listed);
    list.style.visibility = listed ? "visible" : "hidden";
    renderer.render(world, camera);
  }

  // Works only while the phone is on the screen.
  const watcher = new IntersectionObserver(([entry]) => {
    before = 0;
    renderer.setAnimationLoop(entry.isIntersecting ? frame : null);
    if (!entry.isIntersecting) for (const { screen } of screens) screen.pause();
  });
  watcher.observe(root);
  frame(performance.now()); // the phone is in place before the page is shown
  const sizes = new ResizeObserver(resize);
  sizes.observe(box);
  for (const scene of scenes) sizes.observe(scene.firstElementChild!);
  addEventListener("pointermove", onPointer, { passive: true });

  const dive = (done: () => void) => {
    if (diving) return;
    diving = { done };
    root.dataset.diving = "";
  };
  const stop = () => {
    delete root.dataset.diving;
    veil.style.opacity = "0";
    watcher.disconnect();
    unwatchSwipe();
    unwatchRest();
    listening.abort();
    sizes.disconnect();
    removeEventListener("pointermove", onPointer);
    renderer.setAnimationLoop(null);
    for (const { screen } of screens) screen.pause();
    // A newer page may already have taken the phone.
    if (canvas.parentElement && box.contains(canvas)) canvas.remove();
  };
  return { stop, dive };
}
