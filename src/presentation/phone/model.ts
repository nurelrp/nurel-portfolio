import * as THREE from "three";
import { LOGO, SCREEN } from "./screens";

const HEIGHT = 2.1;
const WIDTH = 1.01;
const RADIUS = 0.165;
const DEPTH = 0.105;
export const PHONE_HEIGHT = HEIGHT;

function rounded(w: number, h: number, r: number) {
  const shape = new THREE.Shape();
  const x = -w / 2, y = -h / 2, q = Math.PI / 2;
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.absarc(x + w - r, y + r, r, -q, 0, false);
  shape.lineTo(x + w, y + h - r);
  shape.absarc(x + w - r, y + h - r, r, 0, q, false);
  shape.lineTo(x + r, y + h);
  shape.absarc(x + r, y + h - r, r, q, q * 2, false);
  shape.lineTo(x, y + r);
  shape.absarc(x + r, y + r, r, q * 2, q * 3, false);
  return shape;
}

/** A flat rounded rectangle whose texture fills it from edge to edge. */
function face(w: number, h: number, r: number) {
  const geometry = new THREE.ShapeGeometry(rounded(w, h, r), 20);
  const { position, uv } = geometry.attributes;
  for (let i = 0; i < position.count; i++) uv.setXY(i, position.getX(i) / w + 0.5, position.getY(i) / h + 0.5);
  return geometry;
}

function slab(w: number, h: number, r: number, depth: number, bevel: number, material: THREE.Material) {
  const geometry = new THREE.ExtrudeGeometry(rounded(w - 2 * bevel, h - 2 * bevel, r - bevel), {
    depth: depth - 2 * bevel, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5, curveSegments: 24,
  });
  geometry.translate(0, 0, bevel - depth / 2);
  return new THREE.Mesh(geometry, material);
}

export function createPhone() {
  const phone = new THREE.Group();
  const put = (mesh: THREE.Mesh, x: number, y: number, z: number) => {
    mesh.position.set(x, y, z);
    phone.add(mesh);
    return mesh;
  };
  const front = DEPTH / 2, behind = -DEPTH / 2;
  const metal = new THREE.MeshStandardMaterial({ color: "#b9c6d2", metalness: 1, roughness: 0.24 });
  const paint = new THREE.MeshPhysicalMaterial({ color: "#1238b8", roughness: 0.32, metalness: 0.2, clearcoat: 0.7, clearcoatRoughness: 0.25 });
  const dark = new THREE.MeshPhysicalMaterial({ color: "#04060a", roughness: 0.08, clearcoat: 1 });

  put(slab(WIDTH, HEIGHT, RADIUS, DEPTH, 0.022, metal), 0, 0, 0);
  const cover = face(WIDTH - 0.034, HEIGHT - 0.034, RADIUS - 0.017);
  put(new THREE.Mesh(cover, dark), 0, 0, front + 0.001);
  put(new THREE.Mesh(cover, paint), 0, 0, behind - 0.001).rotation.y = Math.PI;

  const glass = face(WIDTH - 0.075, HEIGHT - 0.075, RADIUS - 0.037);
  const display = new THREE.MeshBasicMaterial({ toneMapped: false });
  // The next screen comes in from the right or from below, where the finger takes it.
  const swipe = { nextMap: { value: null as THREE.Texture | null }, swipe: { value: 0 }, upward: { value: false } };
  display.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, swipe);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform sampler2D nextMap;\nuniform float swipe;\nuniform bool upward;")
      .replace("#include <map_fragment>", `
        vec4 here = texture2D(map, vMapUv + (upward ? vec2(0.0, -swipe) : vec2(swipe, 0.0)));
        vec4 there = texture2D(nextMap, vMapUv + (upward ? vec2(0.0, 1.0 - swipe) : vec2(swipe - 1.0, 0.0)));
        diffuseColor *= (upward ? 1.0 - vMapUv.y : vMapUv.x) + swipe < 1.0 ? here : there;`);
  };
  put(new THREE.Mesh(glass, display), 0, 0, front + 0.002);
  const shine = new THREE.MeshPhysicalMaterial({ color: "#000", transparent: true, opacity: 0.1, roughness: 0.05, clearcoat: 1, blending: THREE.AdditiveBlending });
  put(new THREE.Mesh(glass, shine), 0, 0, front + 0.003);
  put(new THREE.Mesh(face(0.25, 0.068, 0.034), new THREE.MeshBasicMaterial({ color: "#000" })), 0, HEIGHT / 2 - 0.1, front + 0.004);

  // The back: logo and three cameras.
  const badge = put(new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.52)), 0, -0.12, behind - 0.003);
  badge.rotation.y = Math.PI;
  badge.visible = false;
  LOGO.then((image) => {
    const map = new THREE.Texture(image);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    map.needsUpdate = true;
    badge.material = new THREE.MeshBasicMaterial({ map, transparent: true, toneMapped: false });
    badge.visible = true;
  }).catch(() => {});
  put(slab(0.44, 0.44, 0.12, 0.05, 0.012, paint), 0.24, 0.77, behind - 0.015);
  for (const [x, y] of [[0.34, 0.87], [0.34, 0.67], [0.14, 0.77]]) {
    put(new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.03, 40), metal), x, y, behind - 0.05).rotation.x = Math.PI / 2;
    put(new THREE.Mesh(new THREE.CylinderGeometry(0.066, 0.066, 0.034, 40), dark), x, y, behind - 0.05).rotation.x = Math.PI / 2;
  }
  // Side buttons.
  for (const [side, y, h] of [[1, 0.32, 0.26], [-1, 0.5, 0.15], [-1, 0.28, 0.15]]) put(slab(0.018, h, 0.009, 0.04, 0.004, metal), (side * WIDTH) / 2, y, 0);

  return { phone, display, swipe };
}

/** Soft boxes around the phone: they are seen only as reflections. */
export function createStudio() {
  const studio = new THREE.Scene();
  studio.background = new THREE.Color("#33404d");
  const boxes = [[0, 5, 2, 6, 3, 5], [-6, 1, 2, 1.2, 8, 7], [6, 0, 3, 0.7, 8, 9], [0, -5, 1, 7, 2, 1.2], [2.5, 2, 7, 1, 4, 2.5], [0, 0, -8, 16, 16, 1.5]];
  for (const [x, y, z, w, h, power] of boxes) {
    const box = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1, 1).multiplyScalar(power), side: THREE.DoubleSide }));
    box.position.set(x, y, z);
    box.lookAt(0, 0, 0);
    studio.add(box);
  }
  return studio;
}

export function createTexture(canvas: HTMLCanvasElement) {
  canvas.width = SCREEN.width;
  canvas.height = SCREEN.height;
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return map;
}
