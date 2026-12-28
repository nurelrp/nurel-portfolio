import * as THREE from "three";
import type { Show } from "@/domain/portfolio";
import { locate, TURN, type ShowPlan } from "@/domain/show";
import { clamp, eager, Follower, mix, outExpo, soft } from "./easing";
import { createPhone, createStudio, createTexture, PHONE_HEIGHT } from "./model";
import { calm, leopardScreen, pictureOf, projectScreen } from "./screens";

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

/** Seconds of the flight into a project. */
const DIVE = 0.8;

/** Runs the phone inside `.show`. Throws when the device has no WebGL. */
export function startPhone(root: HTMLElement, shows: Show[], plan: ShowPlan): PhoneRun {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const stages: (Show | undefined)[] = [undefined, ...shows, undefined];
  const last = stages.length - 1;
  const box = root.querySelector<HTMLElement>(".show-view")!;
  const scenes = [...box.querySelectorAll<HTMLElement>(".scene")];
  const list = box.querySelector<HTMLElement>(".show-list")!;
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

  const goal = () => clamp((scrollY - top) / unit, 0, plan.total);
  resize();
  const scroll = new Follower(goal(), 5.5);
  if (scroll.value > 0.2) state.opened = state.power = 1;
  const base = new THREE.Color(), glow = new THREE.Color();
  let aim = scroll.value;
  let shown = -1, started = 0, before = 0, frames = 0;
  let diving: { start?: number; done: () => void } | undefined;
  const veil = box.querySelector<HTMLElement>(".show-veil")!;

  function moveText(stage: number, next: number, turn: number, beat: number) {
    const half = swiped(stages[stage], stages[next]) ? 0.5 : 0.46;
    scenes.forEach((scene, index) => {
      const part = index === stage ? 1 - clamp(turn / half) : index === next ? clamp((turn - 1 + half) / half) : 0;
      const seen = soft(part);
      scene.style.visibility = seen > 0 ? "visible" : "hidden";
      scene.style.opacity = String(seen);
      if (!seen) return;
      const direction = index === stage ? -1 : 1;
      if (index && !still) {
        [...scene.firstElementChild!.children].forEach((line, order) => {
          (line as HTMLElement).style.transform = `translateY(${direction * (1 - seen) * (44 + order * 30)}px)`;
        });
      }
      const current = index === stage ? beat : 0;
      scene.querySelectorAll<HTMLElement>(".beats p").forEach((line, order) => {
        line.style.opacity = String(soft(clamp(1 - (Math.abs(current - order) - 0.12) / 0.38)));
        if (!still) line.style.transform = `translateY(${clamp((order - current) * 2, -1, 1) * 24}px)`;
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
    if (frames++ < 6 || Math.abs(target - aim) > LEAP) scroll.jump(target);
    aim = target;

    const position = still ? target : scroll.step(target, seconds);
    const { stage, turn: raw, beat } = locate(plan, position);
    const next = Math.min(last, stage + 1);
    const turn = still ? Math.round(raw) : eager(raw);
    const swipes = swiped(stages[stage], stages[next]);
    const from = pose(stage), to = pose(next);
    const at = (key: keyof Pose) => mix(from[key], to[key], turn);
    const lookX = still ? 0 : look.x.step(pointer.x, seconds);
    const lookY = still ? 0 : look.y.step(pointer.y, seconds);
    const idle = still ? 0 : 1;
    const inside = clamp((position - plan.starts[stage]) / plan.holds[stage]) * 2 - 1;
    const sway = still ? 0 : mix(inside, -1, turn) * SWAY;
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
    if (screen.draw(time, visible === stage ? beat : 0, { x: lookX, y: lookY })) map.needsUpdate = true;
    swipe.swipe.value = 0;
    if (swipes && turn > 0 && turn < 1 && !still) {
      const other = visible === stage ? next : stage;
      const side = screens[other];
      side.screen.load();
      if (side.screen.draw(time, other === stage ? beat : 0, { x: 0, y: 0 })) side.map.needsUpdate = true;
      display.map = screens[stage].map;
      swipe.nextMap.value = screens[next].map;
      swipe.swipe.value = turn; // already eased: easing it twice makes a jerk in the middle
    } else display.map = map;

    base.lerpColors(colors[stage].base, colors[next].base, turn);
    glow.lerpColors(colors[stage].glow, colors[next].glow, turn);
    box.style.setProperty("--base", `#${base.getHexString()}`);
    box.style.setProperty("--glow", `#${glow.getHexString()}`);
    for (const light of lights) light.color.copy(glow);

    moveText(stage, next, still ? turn : raw, beat);
    const apart = soft(clamp((position - 0.02) / 0.7)) * 46;
    if (!still) name.style.transform = `translateX(${-apart}vw)`;
    const listed = clamp((Math.min(position - plan.starts[1], plan.starts[last] - TURN * 0.75 - position) + 0.2) / 0.2);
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
    sizes.disconnect();
    removeEventListener("pointermove", onPointer);
    renderer.setAnimationLoop(null);
    for (const { screen } of screens) screen.pause();
    // A newer page may already have taken the phone.
    if (canvas.parentElement && box.contains(canvas)) canvas.remove();
  };
  return { stop, dive };
}
