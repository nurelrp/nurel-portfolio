import type { Show } from "@/domain/portfolio";
import { clamp, soft } from "./easing";

/** Every screen is a canvas of the phone's size. */
export const SCREEN = { width: 624, height: 1350 };

type Media = HTMLImageElement | HTMLVideoElement;
export type Look = { x: number; y: number };
export type Screen = {
  load(): void;
  /** Draws every picture once, so that nothing is left to prepare during the scroll. */
  warm(): Promise<void>;
  play(): void;
  pause(): void;
  /** Returns true when the picture has changed. `sideways`: the next picture comes from the side, as in a swipe. */
  draw(time: number, beat: number, look: Look, sideways?: boolean): boolean;
};

async function svgImage(edit: (svg: string) => string) {
  const svg = await fetch("/logo.svg").then((response) => response.text());
  const image = new Image();
  // An SVG needs a size of its own to become a texture.
  image.src = "data:image/svg+xml," + encodeURIComponent(edit(svg).replace("<svg ", '<svg width="1024" height="1024" '));
  await image.decode();
  return image;
}
export const LOGO = svgImage((svg) => svg);
const EYELESS = svgImage((svg) => svg.replace(/<circle[^>]*>/g, ""));
EYELESS.catch(() => {});
LOGO.catch(() => {});

/** Waits for a moment when the browser has nothing else to do. */
export const calm = () => new Promise<void>((done) => ("requestIdleCallback" in window ? requestIdleCallback(() => done(), { timeout: 1500 }) : setTimeout(done, 200)));

const pictures = new Map<string, HTMLImageElement>();
/** Loads a picture once and keeps it, so the phone can show it at any moment. */
export function pictureOf(src: string) {
  let image = pictures.get(src);
  if (!image) pictures.set(src, (image = Object.assign(new Image(), { src })));
  return image;
}

/** The leopard: its eyes follow the pointer and blink. */
export function leopardScreen(canvas: HTMLCanvasElement, still: boolean, power: () => number): Screen {
  const g = canvas.getContext("2d")!;
  const { width, height } = SCREEN;
  const eye = new Path2D("M62 246L124 210Q122 236 98 246Q80 252 62 246Z");
  let face: HTMLImageElement | undefined;
  let drawn = "";
  EYELESS.then((image) => (face = image)).catch(() => {});
  return {
    load() {}, play() {}, pause() {},
    async warm() {},
    draw(time, _beat, look) {
      const blink = still ? 0 : clamp(1 - Math.abs(((time + 1.2) % 4.4) - 0.12) / 0.12);
      const key = [!!face, power(), blink, look.x.toFixed(2), look.y.toFixed(2)].join();
      if (key === drawn) return false;
      drawn = key;
      g.fillStyle = "#05070b";
      g.fillRect(0, 0, width, height);
      if (!face || power() <= 0) return true;
      g.globalAlpha = power();
      g.fillStyle = "#1c49e0";
      g.fillRect(0, 0, width, height);
      const scale = (width * 1.02) / 512;
      g.save();
      g.translate(width / 2 - 256 * scale, height / 2 - 262 * scale);
      g.scale(scale, scale);
      g.drawImage(face, 0, 0, 512, 512);
      g.fillStyle = "#1b2430";
      for (const side of [1, -1]) {
        g.save();
        g.translate(256, 6);
        g.scale(side, 1);
        g.clip(eye);
        g.beginPath();
        g.arc(94 + look.x * 13 * side, 231 + look.y * 7, 10, 0, 7);
        g.fill();
        g.fillRect(50, 200, 90, 58 * blink);
        g.restore();
      }
      g.restore();
      g.globalAlpha = 1;
      return true;
    },
  };
}

const isVideo = (media: Media): media is HTMLVideoElement => media instanceof HTMLVideoElement;
const ready = (media: Media) => (isVideo(media) ? media.readyState >= 2 : media.complete && media.naturalWidth > 0);
const sizeOf = (media: Media) => (isVideo(media) ? [media.videoWidth, media.videoHeight] : [media.naturalWidth, media.naturalHeight]);

/** Screens of one project. A wide one is drawn rotated, because the phone itself lies on its side. */
export function projectScreen(canvas: HTMLCanvasElement, { beats, wide, fill }: Show, still: boolean): Screen {
  const g = canvas.getContext("2d")!;
  const W = wide ? SCREEN.height : SCREEN.width;
  const H = wide ? SCREEN.width : SCREEN.height;
  const media = new Map<string, Media>();
  const starts = new Map(beats.map(({ src, from = 0 }) => [src, from]));
  const edges = new Map<Media, [string, string]>();
  let drawn = "";
  let warmed = false;

  function pixel(y: number) {
    const [red, green, blue] = g.getImageData(6, Math.min(H - 1, Math.floor(y)), 1, 1).data;
    return `rgb(${red},${green},${blue})`;
  }

  function put(item: Media, shift: number, sideways = false) {
    const [w, h] = sizeOf(item);
    g.save();
    if (wide || sideways) g.translate(shift * W, 0);
    else g.translate(0, shift * H);
    g.beginPath();
    g.rect(0, 0, W, H);
    g.clip();
    const tall = (h * W) / w;
    if (wide || fill || tall >= H * 0.99) {
      // Fills the screen.
      const scale = Math.max(W / w, H / h);
      g.drawImage(item, (W - w * scale) / 2, wide ? (H - h * scale) * 0.4 : 0, w * scale, h * scale);
    } else {
      // Room for the camera, then the app; the rest continues the app's own background.
      const top = Math.min(74, (H - tall) / 2);
      g.drawImage(item, 0, top, W, tall);
      if (!edges.has(item) && !shift) edges.set(item, [pixel(top + 6), pixel(top + tall - 6)]);
      const [above, below] = edges.get(item) ?? ["#000", "#000"];
      g.fillStyle = above;
      g.fillRect(0, 0, W, top + 1);
      g.fillStyle = below;
      g.fillRect(0, top + tall - 1, W, H);
    }
    g.restore();
  }

  const screen: Screen = {
    async warm() {
      if (warmed) return;
      warmed = true;
      screen.load();
      await Promise.all([...media.values()].map((item) => (isVideo(item) ? undefined : item.decode().catch(() => {}))));
      await calm();
      if (drawn) return; // already on the phone
      for (let beat = beats.length - 1; beat >= 0; beat--) screen.draw(0, beat, { x: 0, y: 0 });
    },
    load() {
      if (media.size) return;
      for (const { src } of beats) {
        if (media.has(src)) continue;
        if (src.endsWith(".mp4")) media.set(src, Object.assign(document.createElement("video"), { src, muted: true, loop: true, playsInline: true, preload: "auto" }));
        else media.set(src, pictureOf(src));
      }
    },
    play() {
      if (still) return;
      for (const item of media.values()) if (isVideo(item) && item.paused) item.play().catch(() => {});
    },
    pause() {
      for (const item of media.values()) if (isVideo(item)) item.pause();
    },
    draw(_time, beat, _look, sideways) {
      const index = Math.min(beats.length - 1, Math.floor(beat));
      const slide = soft(clamp((beat - index - 0.15) / 0.7));
      for (const [src, item] of media) {
        const from = starts.get(src) ?? 0;
        // The video jumps over its loading screen, also when it starts again.
        if (from && isVideo(item) && item.readyState && item.currentTime < from && !item.seeking) item.currentTime = from;
      }
      const wanted = media.get(beats[index].src);
      if (drawn && wanted && isVideo(wanted) && wanted.seeking) return false;
      // Until a video is loaded, another picture of the project stands in for it.
      const now = wanted && ready(wanted) ? wanted : [...media.values()].find(ready);
      const next = beats[index + 1] && media.get(beats[index + 1].src);
      if (!now || (slide > 0 && next && !ready(next))) return false;
      const key = [index, now === wanted, slide, !!slide && sideways, isVideo(now) ? now.currentTime : 0].join();
      if (key === drawn) return false;
      drawn = key;
      g.save();
      if (wide) {
        g.translate(SCREEN.width, 0);
        g.rotate(Math.PI / 2);
      }
      if (next && next !== now && slide > 0) {
        put(now, -slide, sideways);
        put(next, 1 - slide, sideways);
      } else put(now, 0);
      g.restore();
      return true;
    },
  };
  return screen;
}
