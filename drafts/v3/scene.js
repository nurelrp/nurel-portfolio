import * as THREE from "three";

// Every beat is one screen of the project: a picture (or the same video) and a line of text.
const PROJECTS = [
  { id: "numo", title: "Numo", kind: "Игра, развиваю сейчас", url: "https://summa-ten.vercel.app", base: "#0f3a4d", glow: "#27a79b", beats: [
    ["shots/numo.webp", "Головоломка с цифрами: 150 уровней, марафон и задача дня."],
    ["shots/numo-2.webp", "Ведёшь пальцем по соседним плиткам, чтобы цепочка дала ровно нужное число."]] },
  { id: "moneta", title: "Moneta", kind: "Приложение, развиваю сейчас", url: "https://savely-phi.vercel.app", base: "#1c1a5c", glow: "#5a50ea", beats: [
    ["shots/moneta.mp4", "Цели накоплений, учёт расходов и уроки по 2 минуты."],
    ["shots/moneta.mp4", "Траты можно записать голосом. А перед покупкой приложение подскажет, укладывается ли она в план."]] },
  { id: "lingiraf", title: "Лингираф", kind: "Приложение, развиваю сейчас", url: "https://nurelrp.github.io/lingiraf/", base: "#0e4c70", glow: "#4fb4ea", beats: [
    ["shots/lingiraf.mp4", "Жираф Тилли учит пяти языкам, работает без интернета."],
    ["shots/lingiraf.mp4", "Верный ответ загорается зелёным, неверный красным, и сразу видно объяснение."]] },
  { id: "arithmetix", title: "Arithmetix", kind: "Приложение, развиваю сейчас", url: "https://arithmetix-phi.vercel.app", base: "#331a68", glow: "#8455f5", beats: [
    ["shots/arithmetix.mp4", "Сова Карэн учит считать в уме и на абакусе."],
    ["shots/arithmetix.mp4", "24 урока на абакусе и 12 уроков быстрого счёта. Ошибка возвращается в конце, чтобы её исправить."]] },
  { id: "kochoor", title: "KOCHOOR", kind: "Игра", url: "https://ala-too.dvoika-game.workers.dev", wide: true, base: "#5c2413", glow: "#ec8a3c", beats: [
    ["shots/kochoor-1.webp", "Игра по кыргызским эпосам: бои и книги-комиксы."],
    ["shots/kochoor-2.webp", "Ведёшь своего бойца сам: ходишь, бьёшь, делаешь рывок и включаешь суперсилу."],
    ["shots/kochoor-3.webp", "«Манас», «Эр Төштүк» и «Курманжан датка»: по 7 глав и 42 рисунка."]] },
  { id: "dvoika", title: "Двойка", kind: "Игра", url: "https://dvoika-server.dvoika-game.workers.dev/play/", wide: true, base: "#180a0e", glow: "#a8152a", beats: [
    ["shots/dvoika.webp", "Хоррор-прятки в 3D, игра с друзьями по сети."],
    ["shots/dvoika-4.webp", "Дома мама, в дневнике двойка. Найди ручку, дневник и записку с подписью."],
    ["shots/dvoika-3.webp", "Исправь оценку и не попадись. 9 уровней: от дома до дачи."]] },
  { id: "ustat", title: "Ustat", kind: "Сайт", url: "https://ustat-eight.vercel.app", base: "#561440", glow: "#e24c98", beats: [
    ["shots/ustat-1.webp", "Площадка, где заказчики находят веб-разработчиков: портфолио и заявки."]] },
  { id: "gol", title: "Гол-Таблица", kind: "Сайт", url: "https://football-app-blush-eight.vercel.app", base: "#07301f", glow: "#1fb56a", beats: [
    ["shots/gol-3.webp", "Новости, результаты и таблицы пяти лиг и Лиги чемпионов."]] },
  { id: "demo", title: "Сайты для бизнеса", label: "Для бизнеса", kind: "Демо, компании вымышленные", url: "https://nurel-mamytov.vercel.app", wide: true, base: "#143d60", glow: "#5fb2e4", beats: [
    ["shots/demo-1.webp", "Доставка еды: клиент, кухня и курьеры на одной карте."],
    ["shots/demo-2.webp", "Магазин: каталог для покупателя и кабинет для владельца."],
    ["shots/demo-4.webp", "Медцентр: расписание врачей и запись на приём."]] },
  { id: "9b", title: "9 «Б»", kind: "Видео", base: "#4a230f", glow: "#f08a45", beats: [
    ["shots/9b.mp4", "Мини-сериал для Reels о школе. Анимация собрана кодом."]] },
];
const LEOPARD = { id: "leopard", base: "#a9daf4", glow: "#e6f5fd" };
const STAGES = [LEOPARD, ...PROJECTS, LEOPARD];
const LAST = STAGES.length - 1;
// Scroll plan, in screen heights: a stage holds still while its beats change, then the phone turns.
const TURN = .6, holds = STAGES.map((s) => (s.beats ? .3 + (s.beats.length - 1) * .5 : .15)), starts = [];
holds.reduce((at, h, i) => ((starts[i] = at), at + h + TURN), 0);
const TOTAL = starts[LAST] + holds[LAST];
function locate(q) {
  let i = LAST; while (i && q < starts[i]) i--;
  const past = q - starts[i] - holds[i], n = STAGES[i].beats?.length ?? 1;
  return { i, raw: i === LAST ? 0 : clamp(past / TURN), beat: n > 1 ? clamp((q - starts[i] - .15) / (holds[i] - .3)) * (n - 1) : 0 };
}
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, r = document) => r.querySelector(s);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * t * (t * (t * 6 - 15) + 10);

/* ---------- page ---------- */
const main = $("#main");
PROJECTS.forEach((p, i) => {
  main.insertAdjacentHTML("beforeend", `<section class="scene work"><div class="txt"><p class="kind">${p.kind}</p><h2 style="--n:${Math.max(...p.title.split(" ").map((w) => w.length * (w === w.toUpperCase() ? 1.2 : 1)))}">${p.title}</h2><div class="beats">${p.beats.map(([, t]) => `<p>${t}</p>`).join("")}</div><div class="btns">${p.url ? `<a class="btn" href="${p.url}" target="_blank" rel="noopener">Открыть</a>` : ""}<a class="btn ${p.url ? "l" : ""}" href="http://127.0.0.1:4173/projects/${p.id}">Подробнее</a></div></div></section>`);
  $("#list").insertAdjacentHTML("beforeend", `<li><button data-go="${i + 1}">${p.label ?? p.title}</button></li>`);
});
main.insertAdjacentHTML("beforeend", `<section class="scene end"><div class="txt"><h2>Есть задача?</h2><p>Напишите, что нужно сделать. Обсудим работу, цену и срок.</p></div><dl><a href="https://wa.me/996704983111"><dt>WhatsApp</dt><dd>0704 983 111</dd></a><a href="https://t.me/+996704983111"><dt>Telegram</dt><dd>0704 983 111</dd></a><a href="https://instagram.com/nurelmamytov_"><dt>Instagram</dt><dd>@nurelmamytov_</dd></a></dl></section>`);
const scenes = [...main.querySelectorAll(".scene")], list = $("#list"), marks = [...list.querySelectorAll("button")];
const top_ = (i) => (starts[i] + (i === LAST ? holds[i] : i ? .06 : 0)) * innerHeight;
const layout = () => { $("#track").style.height = `${(TOTAL + 1) * 100}vh`; };
layout();
addEventListener("click", (e) => {
  const to = e.target.closest("[data-go]");
  if (!to) return;
  e.preventDefault();
  scrollTo({ top: top_(+to.dataset.go), behavior: still ? "auto" : "smooth" });
});

/* ---------- screens: every picture is drawn on a canvas of the phone's size ---------- */
const SW = 624, SH = 1350;
const logo = new Image();
const logoReady = fetch("logo.svg").then((r) => r.text()).then((svg) => {
  logo.src = "data:image/svg+xml," + encodeURIComponent(svg.replace(/<circle[^>]*>/g, "").replace("<svg ", '<svg width="1024" height="1024" '));
  return logo.decode();
});
const EYE = new Path2D("M62 246L124 210Q122 236 98 246Q80 252 62 246Z");
const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
addEventListener("pointermove", (e) => { pointer.x = e.clientX / innerWidth * 2 - 1; pointer.y = e.clientY / innerHeight * 2 - 1; });

const hex = (d) => `rgb(${d[0]},${d[1]},${d[2]})`;
function makeScreen(stage) {
  const canvas = document.createElement("canvas");
  canvas.width = SW; canvas.height = SH;
  const g = canvas.getContext("2d", { willReadFrequently: false });
  g.fillStyle = "#05070b"; g.fillRect(0, 0, SW, SH);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const screen = { map, power: 1, load() {}, draw() {}, play() {}, pause() {} };
  if (stage === LEOPARD) {
    screen.power = still ? 1 : 0;
    screen.draw = (t) => {
      g.fillStyle = "#05070b"; g.fillRect(0, 0, SW, SH);
      if (screen.power <= 0) { map.needsUpdate = true; return; }
      g.globalAlpha = screen.power;
      g.fillStyle = "#7cc6ee"; g.fillRect(0, 0, SW, SH);
      const k = SW * 1.02 / 512; g.save(); g.translate(SW / 2 - 256 * k, SH / 2 - 262 * k); g.scale(k, k);
      if (logo.complete && logo.width) g.drawImage(logo, 0, 0, 512, 512);
      const blink = still ? 0 : clamp(1 - Math.abs(((t + 1.2) % 4.4) - .12) / .12) ;
      for (const s of [1, -1]) {
        g.save(); g.translate(256, 6); g.scale(s, 1); g.clip(EYE);
        g.fillStyle = "#1b2430"; g.beginPath(); g.arc(94 + pointer.sx * 13 * s, 231 + pointer.sy * 7, 10, 0, 7); g.fill();
        g.fillRect(50, 200, 90, 58 * blink); g.restore();
      }
      g.restore(); g.globalAlpha = 1; map.needsUpdate = true;
    };
    logoReady.then(() => screen.draw(1));
    return screen;
  }
  // Wide projects are drawn rotated: the phone itself turns on its side.
  const W = stage.wide ? SH : SW, H = stage.wide ? SW : SH;
  const put = (m, shift, pan) => {
    const w = m.videoWidth || m.width, h = m.videoHeight || m.height, x = stage.wide ? shift * W : 0, y = stage.wide ? 0 : shift * H;
    g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, W, H); g.clip();
    if (stage.wide || h / w >= H / W - .02 || stage.id === "9b") { const k = Math.max(W / w, H / h); g.drawImage(m, (W - w * k) / 2, stage.wide ? (H - h * k) * .4 : (H - h * k) * pan, w * k, h * k); }
    else {
      const fh = h * W / w, top = Math.min(74, (H - fh) / 2); // room for the camera, then the app, then its own background
      g.drawImage(m, 0, top, W, fh);
      if (!m.edges) { const a = g.getImageData(6, top + 6, 1, 1).data, b = g.getImageData(6, Math.min(H - 1, top + fh - 6) | 0, 1, 1).data; if (!shift) m.edges = [hex(a), hex(b)]; }
      const [a, b] = m.edges ?? ["#000", "#000"];
      g.fillStyle = a; g.fillRect(0, 0, W, top + 1); g.fillStyle = b; g.fillRect(0, top + fh - 1, W, H);
    }
    g.restore();
  };
  const media = new Map(); let last = "";
  screen.load = () => {
    if (media.size) return;
    for (const [src] of stage.beats) if (!media.has(src)) {
      if (src.endsWith(".mp4")) { const v = Object.assign(document.createElement("video"), { src, muted: true, loop: true, playsInline: true, preload: "auto" }); media.set(src, v); }
      else { const img = new Image(); img.src = src; media.set(src, img); }
    }
  };
  const ready = (m) => (m.tagName === "VIDEO" ? m.readyState >= 2 : m.complete && m.width);
  screen.draw = (t, beat = 0) => {
    const n = Math.floor(beat), f = smooth(clamp((beat - n - .2) / .6)), a = media.get(stage.beats[n][0]), next = stage.beats[n + 1], b = next && media.get(next[0]);
    if (!ready(a) || (b && !ready(b))) return;
    const key = [n, f.toFixed(4), a.currentTime ?? 0, beat.toFixed(3)].join();
    if (key === last) return; last = key;
    g.save();
    if (stage.wide) { g.translate(SW, 0); g.rotate(Math.PI / 2); }
    if (b && b !== a && f > 0) { put(a, -f, 0); put(b, 1 - f, 0); } else put(a, 0, 0);
    g.restore(); map.needsUpdate = true;
  };
  screen.play = () => { for (const m of media.values()) if (m.tagName === "VIDEO" && m.paused && !still) m.play().catch(() => {}); };
  screen.pause = () => { for (const m of media.values()) m.pause?.(); };
  return screen;
}
const leopard = makeScreen(LEOPARD);
const screens = STAGES.map((s) => (s === LEOPARD ? leopard : makeScreen(s)));

/* ---------- phone ---------- */
const renderer = new THREE.WebGLRenderer({ canvas: $("#gl"), alpha: true, antialias: true });
renderer.toneMapping = THREE.ACESFilmicToneMapping;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(26, 1, .1, 50);
camera.position.z = 9;
const VIEW = 2 * 9 * Math.tan(THREE.MathUtils.degToRad(13));

const studio = new THREE.Scene(); // soft boxes that only show up as reflections
studio.background = new THREE.Color("#33404d");
[[0, 5, 2, 6, 3, 5], [-6, 1, 2, 1.2, 8, 7], [6, 0, 3, .7, 8, 9], [0, -5, 1, 7, 2, 1.2], [2.5, 2, 7, 1, 4, 2.5], [0, 0, -8, 16, 16, 1.5]].forEach(([x, y, z, w, h, power]) => {
  const box = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1, 1).multiplyScalar(power), side: THREE.DoubleSide }));
  box.position.set(x, y, z); box.lookAt(0, 0, 0); studio.add(box);
});
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(studio, .03).texture;
const rimA = new THREE.DirectionalLight("#fff", 1.6), rimB = new THREE.DirectionalLight("#fff", 1.1);
rimA.position.set(-3, -2, 2); rimB.position.set(2.8, 1.8, -.6);
scene.add(rimA, rimB);

const H = 2.1, WID = 1.01, R = .165;
const rounded = (w, h, r) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s; };
const face = (w, h, r) => { const geo = new THREE.ShapeGeometry(rounded(w, h, r), 20), p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5); return geo; };
const slab = (w, h, r, d, b, mat) => { const geo = new THREE.ExtrudeGeometry(rounded(w - 2 * b, h - 2 * b, r - b), { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 5, curveSegments: 24 }); geo.translate(0, 0, -(d - 2 * b) / 2); return new THREE.Mesh(geo, mat); };
const metal = new THREE.MeshStandardMaterial({ color: "#b9c6d2", metalness: 1, roughness: .24 });
const D = .105, phone = new THREE.Group();
phone.add(slab(WID, H, R, D, .022, metal));
const glass = new THREE.Mesh(face(WID - .034, H - .034, R - .017), new THREE.MeshPhysicalMaterial({ color: "#04060a", roughness: .08, clearcoat: 1 }));
glass.position.z = D / 2 + .001; phone.add(glass);
const panel = (map) => { const m = new THREE.Mesh(face(WID - .075, H - .075, R - .037), new THREE.MeshBasicMaterial({ map, toneMapped: false })); m.position.z = D / 2 + .002; return m; };
const display = panel(leopard.map); phone.add(display);
const shine = new THREE.Mesh(display.geometry, new THREE.MeshPhysicalMaterial({ color: "#000", transparent: true, opacity: .1, roughness: .05, metalness: 0, clearcoat: 1, blending: THREE.AdditiveBlending }));
shine.position.z = D / 2 + .003; phone.add(shine);
const island = new THREE.Mesh(face(.25, .068, .034), new THREE.MeshBasicMaterial({ color: "#000" })); island.position.set(0, H / 2 - .1, D / 2 + .004); phone.add(island);
const backMat = new THREE.MeshPhysicalMaterial({ color: "#17456b", roughness: .32, metalness: .2, clearcoat: .7, clearcoatRoughness: .25 });
const back = new THREE.Mesh(face(WID - .034, H - .034, R - .017), backMat); back.rotation.y = Math.PI; back.position.z = -D / 2 - .001; phone.add(back);
const badge = new THREE.Mesh(new THREE.PlaneGeometry(.52, .52), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false }));
badge.visible = false;
fetch("logo.svg").then((r) => r.text()).then(async (svg) => { // an SVG texture needs a size of its own
  const img = new Image(); img.src = "data:image/svg+xml," + encodeURIComponent(svg.replace("<svg ", '<svg width="512" height="512" ')); await img.decode();
  const t = new THREE.Texture(img); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; badge.material.map = t; badge.material.needsUpdate = true; badge.visible = true;
});
badge.rotation.y = Math.PI; badge.position.set(0, -.12, -D / 2 - .003); phone.add(badge);
const bump = slab(.44, .44, .12, .05, .012, backMat); bump.position.set(.24, .77, -D / 2 - .015); phone.add(bump);
const lensMat = new THREE.MeshPhysicalMaterial({ color: "#05080d", roughness: .05, clearcoat: 1 });
[[.34, .87], [.34, .67], [.14, .77]].forEach(([x, y]) => {
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(.082, .082, .03, 40), metal), lens = new THREE.Mesh(new THREE.CylinderGeometry(.066, .066, .034, 40), lensMat);
  for (const m of [ring, lens]) { m.rotation.x = Math.PI / 2; m.position.set(x, y, -D / 2 - .05); phone.add(m); }
});
[[WID / 2, .32, .26], [-WID / 2, .5, .15], [-WID / 2, .28, .15]].forEach(([x, y, h]) => { const b = slab(.018, h, .009, .04, .004, metal); b.position.set(x, y, 0); phone.add(b); });
scene.add(phone);

/* ---------- motion ---------- */
let narrow = false;
function resize() {
  const w = innerWidth, h = $("#gl").clientHeight;
  narrow = w <= 820 && h > 560;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix(); layout();
}
addEventListener("resize", resize); resize();

// Where the phone stands on every stage: x and y are parts of the visible width and height.
function pose(i) {
  const s = STAGES[i], wide = !!s.wide, vw = VIEW * camera.aspect;
  if (narrow) {
    const size = wide ? vw * .9 : Math.min(VIEW * .49, vw * 1.5);
    return { x: 0, y: i === LAST ? .17 : wide ? .15 : .115, k: (i === LAST ? size * .74 : size) / H, ry: wide ? .16 : -.3, rx: .06, rz: wide ? Math.PI / 2 : .05 };
  }
  const size = wide ? Math.min(vw * .4, VIEW * 1.1) : VIEW * (i === 0 || i === LAST ? .72 : .78);
  return { x: wide ? .09 : 0, y: i === 0 ? 0 : -.045, k: size / H, ry: wide ? .3 : i === LAST ? .35 : -.36, rx: .08, rz: wide ? Math.PI / 2 + .05 : i === LAST ? -.06 : .07 };
}
const colors = STAGES.map((s) => ({ base: new THREE.Color(s.base), glow: new THREE.Color(s.glow) })), cBase = new THREE.Color(), cGlow = new THREE.Color();

let p = clamp(scrollY / innerHeight, 0, TOTAL), shown = -1, opened = still || p > .2 ? 1 : 0, begin = 0, before = 0;
if (opened) leopard.power = 1;
const bg = $("#bg"), names = document.querySelectorAll(".intro h1 span"), sub = $(".intro .sub"), nav = $("nav");
const outExpo = (t) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t));

function frame(now) {
  const t = now / 1000;
  if (!begin) begin = t;
  const age = t - begin, dt = Math.min(.1, t - before), ease = (speed) => 1 - Math.exp(-speed * dt); before = t;
  if (opened < 1) opened = Math.min(1, age / 2.3);
  const goal = clamp(scrollY / innerHeight, 0, TOTAL);
  p = still ? goal : mix(p, goal, ease(7));
  if (Math.abs(p - goal) < .0004) p = goal;
  pointer.sx = mix(pointer.sx, pointer.x, ease(4.5)); pointer.sy = mix(pointer.sy, pointer.y, ease(4.5));

  const { i, raw, beat } = locate(p), j = Math.min(LAST, i + 1), turn = smooth(raw), a = pose(i), b = pose(j);
  const now_ = turn < .5 ? i : j, at = (k) => mix(a[k], b[k], turn), vw = VIEW * camera.aspect;
  const enter = opened < 1 ? 1 - outExpo(clamp(age / 2.1)) : 0; // first show: the phone flies up and spins
  const idle = still ? 0 : 1;
  phone.scale.setScalar(at("k") * (1 - Math.sin(turn * Math.PI) * .13) * (1 - enter * .35));
  phone.position.set(at("x") * vw, (at("y") - enter * 1.05) * VIEW + Math.sin(t * 1.1) * .025 * idle, 0);
  phone.rotation.set(at("rx") + pointer.sy * .09 * idle, at("ry") + (still ? 0 : turn * Math.PI * 2) + pointer.sx * .16 * idle - enter * Math.PI * 3, 0);
  phone.rotation.order = "XYZ";
  phone.rotateZ(at("rz") + Math.sin(t * .8) * .012 * idle);

  if (now_ !== shown) {
    for (const s of [screens[now_], screens[now_ + 1], screens[now_ - 1]]) s?.load();
    screens.forEach((s, n) => n !== now_ && s !== screens[now_] && s.pause());
    display.material.map = screens[now_].map; display.material.needsUpdate = true; shown = now_;
    marks.forEach((m, n) => (n + 1 === now_ ? m.setAttribute("aria-current", "true") : m.removeAttribute("aria-current")));
  }
  screens[now_].play();
  if (screens[now_] === leopard && leopard.power < 1) leopard.power = opened >= 1 ? 1 : clamp((age - .95) / .35);
  screens[now_].draw(t, now_ === i ? beat : 0);
  island.visible = !STAGES[now_].wide || turn < .5;

  cBase.lerpColors(colors[i].base, colors[j].base, turn); cGlow.lerpColors(colors[i].glow, colors[j].glow, turn);
  bg.style.setProperty("--base", "#" + cBase.getHexString()); bg.style.setProperty("--glow", "#" + cGlow.getHexString());
  rimA.color.copy(cGlow); rimB.color.copy(cGlow);

  scenes.forEach((el, n) => {
    const o = n === i ? 1 - clamp(raw / .34) : n === j ? clamp((raw - .66) / .34) : 0;
    el.style.visibility = o > 0 ? "visible" : "hidden"; el.style.opacity = o;
    if (!o) return;
    if (n && !still) for (const [q, c] of [...el.firstElementChild.children].entries()) c.style.transform = `translateY(${((n === i ? -1 : 1) * (1 - o) * (40 + q * 26)).toFixed(1)}px)`;
    el.querySelectorAll(".beats p").forEach((line, k) => { const near = Math.abs((n === i ? beat : 0) - k); line.style.opacity = clamp(1 - (near - .2) / .3); line.style.transform = still ? "" : `translateY(${clamp((k - (n === i ? beat : 0)) * 2, -1, 1) * 22}px)`; });
  });
  const out = clamp((p - .02) / .4) * 40, e1 = opened < 1 ? 1 - outExpo(clamp((age - .55) / 1.3)) : 0, e2 = opened < 1 ? 1 - outExpo(clamp((age - 1.1) / 1)) : 0;
  names[0].style.transform = `translateX(${-(out + e1 * 60)}vw)`; names[1].style.transform = `translateX(${out + e1 * 60}vw)`;
  sub.style.transform = `translateY(${e2 * 140}px)`; sub.style.opacity = 1 - e2; nav.style.transform = `translateY(${-e2 * 90}px)`;
  const l = clamp((Math.min(p - starts[1], starts[LAST] - TURN - p) + .2) / .2); list.style.opacity = l; list.style.visibility = l ? "visible" : "hidden";
  renderer.render(scene, camera);
}
Promise.race([logoReady, new Promise((r) => setTimeout(r, 900))]).then(() => renderer.setAnimationLoop(frame));
Object.assign(window, { __p: () => [p, shown, opened, starts, top_] });
