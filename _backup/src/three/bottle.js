import * as THREE from 'three';
import { bottleLabel, pouchLabel } from './label.js';

const { lerp } = THREE.MathUtils;
const ORANGE = '#d4450a';
const CREAM = '#f7ead2';
const JAR = 120; // capsules inside the bottle
export const BOTTOM = -1.9;
export const RADIUS = 1.05;
export const CAP_Y = 1.14;

const V = (x, y) => new THREE.Vector2(x, y);
function corner(pts, cx, cy, r, from, to, n = 10) {
  for (let i = 0; i <= n; i++) {
    const a = from + ((to - from) * i) / n;
    pts.push(V(cx + Math.cos(a) * r, cy + Math.sin(a) * r));
  }
}

function glassGeometry() {
  const p = [V(0, BOTTOM)];
  corner(p, 0.83, BOTTOM + 0.22, 0.22, -Math.PI / 2, 0);
  corner(p, 0.69, 0.72, 0.36, 0, Math.PI / 2, 18);
  for (const y of [1.2, 1.36, 1.52]) corner(p, 0.69, y, 0.045, -Math.PI / 2, Math.PI / 2, 6); // screw thread
  p.push(V(0.69, 1.62), V(0.6, 1.62));
  return new THREE.LatheGeometry(p, 80);
}

function capGeometry() {
  const p = [V(0.76, 0), V(0.83, 0), V(0.84, 0.03), V(0.84, 0.16), V(0.815, 0.18)];
  corner(p, 0.735, 0.5, 0.08, 0, Math.PI / 2, 8);
  p.push(V(0, 0.58), V(0, 0.52), V(0.74, 0.52), V(0.76, 0.48), V(0.76, 0));
  return new THREE.LatheGeometry(p, 80);
}

// Half a capsule, open end at the origin, pointing up (+y).
function halfCapsule(r, h, seg) {
  const p = [V(r, 0), V(r, h)];
  corner(p, 0, h, r, 0, Math.PI / 2, Math.round(seg / 3));
  return new THREE.LatheGeometry(p, seg);
}

const geo = {
  glass: glassGeometry(),
  cap: capGeometry(),
  label: new THREE.CylinderGeometry(RADIUS + 0.012, RADIUS + 0.012, 2.5, 80, 1, true),
  half: halfCapsule(0.125, 0.17, 18),
  big: halfCapsule(0.125, 0.17, 48),
  bigLid: halfCapsule(0.131, 0.15, 48),
};

// Deterministic random, so every load looks the same.
export function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

function texture(canvas, anisotropy) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = anisotropy;
  return t;
}

const shell = (color) => new THREE.MeshPhysicalMaterial({
  color, roughness: 0.34, clearcoat: 0.5, clearcoatRoughness: 0.2, envMapIntensity: 0.85,
});
const m4 = new THREE.Matrix4();
const flip = new THREE.Matrix4().makeRotationX(Math.PI);

// A set of two-tone capsules drawn in two calls.
export class Capsules {
  constructor(count) {
    this.count = count;
    this.top = new THREE.InstancedMesh(geo.half, shell(ORANGE), count);
    this.bottom = new THREE.InstancedMesh(geo.half, shell(CREAM), count);
    this.group = new THREE.Group();
    for (const mesh of [this.top, this.bottom]) {
      mesh.frustumCulled = false;
      mesh.castShadow = mesh.receiveShadow = true;
      this.group.add(mesh);
    }
  }

  set(i, position, quaternion, scale) {
    m4.compose(position, quaternion, scale);
    this.top.setMatrixAt(i, m4);
    this.bottom.setMatrixAt(i, m4.multiply(flip));
  }

  update() {
    this.top.instanceMatrix.needsUpdate = this.bottom.instanceMatrix.needsUpdate = true;
  }
}

const rnd = seeded(77);
const JAR_SEEDS = Array.from({ length: JAR }, (_, i) => {
  const a = i * 2.4;
  const r = 0.71 * Math.sqrt(0.06 + 0.94 * rnd());
  return {
    pos: new THREE.Vector3(Math.cos(a) * r, lerp(BOTTOM + 0.2, 0.62, i / JAR) + (rnd() - 0.5) * 0.1, Math.sin(a) * r),
    quat: new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd() * 6.3, rnd() * 6.3, rnd() * 6.3)),
  };
});
const ONE = new THREE.Vector3(1, 1, 1);
const tmp = new THREE.Vector3();

// frost: how strongly the wall blurs the capsules. It depends on size on screen.
export function makeBottle(anisotropy, frost = 0.4) {
  const root = new THREE.Group();
  // Frosted: the transmission pass blurs whatever stands behind or inside the wall
  const glass = new THREE.Mesh(geo.glass, new THREE.MeshPhysicalMaterial({
    color: '#fdfafc', transmission: 1, roughness: frost, thickness: 0.12, ior: 1.45,
    clearcoat: 0.6, clearcoatRoughness: 0.35, envMapIntensity: 1.1,
  }));
  glass.castShadow = true;
  // A thin milky layer, so the print stays readable over the capsules
  const haze = new THREE.Mesh(geo.glass, new THREE.MeshStandardMaterial({
    color: '#f4f1f5', transparent: true, opacity: 0.26, roughness: 0.7, depthWrite: false,
  }));
  haze.scale.setScalar(1.002);
  haze.renderOrder = 1;
  const label = new THREE.Mesh(geo.label, new THREE.MeshStandardMaterial({
    map: texture(bottleLabel(), anisotropy), transparent: true, roughness: 0.6, depthWrite: false,
  }));
  label.renderOrder = 2;
  label.position.y = BOTTOM + 1.45;
  label.rotation.y = Math.PI; // canvas centre faces the viewer
  const jar = new Capsules(JAR);
  root.add(glass, haze, label, jar.group);

  // tip 0: standing. tip 1: lying on its side, so the pile settles and thins out.
  const settle = (tip) => {
    JAR_SEEDS.forEach((s, i) => {
      tmp.copy(s.pos);
      tmp.x = lerp(tmp.x, (tmp.x + 0.72) * 0.62 - 0.72, tip);
      tmp.y = lerp(tmp.y, tmp.y * 0.92 + 0.12, tip);
      jar.set(i, tmp, s.quat, ONE);
    });
    jar.update();
  };
  settle(0);
  return { root, settle };
}

export function makeCap() {
  const cap = new THREE.Mesh(geo.cap, new THREE.MeshPhysicalMaterial({
    color: ORANGE, roughness: 0.38, clearcoat: 0.4, clearcoatRoughness: 0.25, envMapIntensity: 0.85, side: THREE.DoubleSide,
  }));
  cap.castShadow = cap.receiveShadow = true;
  return cap;
}

// The close-up capsule: orange lid, clear amber body, powder inside.
export function makeHeroCapsule() {
  const root = new THREE.Group();
  const lid = new THREE.Mesh(geo.bigLid, shell(ORANGE));
  const body = new THREE.Mesh(geo.big, new THREE.MeshPhysicalMaterial({
    color: '#f3b23c', transparent: true, opacity: 0.45, roughness: 0.08, clearcoat: 1, depthWrite: false, envMapIntensity: 1.4,
  }));
  body.rotation.x = Math.PI;
  const r = seeded(9);
  const grains = new THREE.InstancedMesh(
    new THREE.IcosahedronGeometry(0.014, 1), new THREE.MeshStandardMaterial({ roughness: 0.7 }), 260,
  );
  const color = new THREE.Color();
  for (let i = 0; i < 260; i++) {
    const a = r() * 6.3;
    const y = -r() * 0.26;
    const max = y < -0.17 ? Math.sqrt(Math.max(0, 0.0108 - (y + 0.17) ** 2)) : 0.104;
    const d = Math.sqrt(r()) * max;
    m4.makeScale(1, 1, 1).setPosition(Math.cos(a) * d, y, Math.sin(a) * d);
    grains.setMatrixAt(i, m4);
    grains.setColorAt(i, color.set(['#f6c45a', '#ffe6a8', '#e8952f', '#fff3d2'][i % 4]));
  }
  lid.castShadow = body.castShadow = true;
  root.add(lid, body, grains);
  return root;
}

// Refill pouch: two paper sides that bulge between sealed edges.
export function makePouch(anisotropy) {
  const root = new THREE.Group();
  const map = texture(pouchLabel(), anisotropy);
  for (const side of [1, -1]) {
    const g = new THREE.PlaneGeometry(2.4, 3, 40, 50);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i) / 1.2;
      const v = pos.getY(i) / 1.5; // -1 bottom, 1 top
      const across = Math.pow(Math.max(0, 1 - u * u), 0.6);
      const up = v > 0.72 ? 0 : Math.pow(Math.min(1, (0.72 - v) / 1.1), 0.75);
      const crease = 0.018 * Math.sin(u * 9 + v * 4) * (1 - Math.abs(v)) * across;
      pos.setZ(i, across * up * 0.5 + crease);
      pos.setX(i, pos.getX(i) * (1 - 0.05 * up));
    }
    g.computeVertexNormals();
    const mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map, roughness: 0.92, side: THREE.DoubleSide }));
    mesh.castShadow = mesh.receiveShadow = true;
    if (side < 0) mesh.rotation.y = Math.PI;
    root.add(mesh);
  }
  return root;
}
