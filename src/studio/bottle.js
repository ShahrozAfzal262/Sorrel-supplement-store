import * as THREE from 'three';
import { pouchLabel } from './label.js';

// The shapes: bottle, lid, label, capsule and refill pouch.
export const BOTTOM = -1.9;
export const RADIUS = 1.05;
export const CAP_Y = 1.17;

const V = (x, y) => new THREE.Vector2(x, y);
function corner(pts, cx, cy, r, from, to, n = 10) {
  for (let i = 0; i <= n; i++) {
    const a = from + ((to - from) * i) / n;
    pts.push(V(cx + Math.cos(a) * r, cy + Math.sin(a) * r));
  }
}

// Straight body, soft S-curve shoulders, wide threaded neck.
function glassGeometry() {
  const p = [V(0, BOTTOM)];
  corner(p, 0.82, BOTTOM + 0.23, 0.23, -Math.PI / 2, 0);
  const shoulder = new THREE.CubicBezierCurve(V(1.05, 0.32), V(1.06, 0.78), V(0.77, 0.7), V(0.745, 1.02));
  p.push(...shoulder.getPoints(28));
  for (const y of [1.22, 1.35, 1.48]) corner(p, 0.7, y, 0.04, -Math.PI / 2, Math.PI / 2, 6); // screw thread
  p.push(V(0.7, 1.6), V(0.62, 1.6));
  return new THREE.LatheGeometry(p, 96);
}

// Low, glossy lid with fine ribs along its lower edge only.
function capGeometry() {
  const p = [V(0.75, 0), V(0.815, 0), V(0.82, 0.012), V(0.82, 0.135), V(0.806, 0.15)];
  corner(p, 0.727, 0.392, 0.08, 0, Math.PI / 2, 10);
  p.push(V(0, 0.474), V(0, 0.42), V(0.73, 0.42), V(0.75, 0.39), V(0.75, 0));
  const g = new THREE.LatheGeometry(p, 480);
  const at = g.attributes.position;
  for (let i = 0; i < at.count; i++) {
    const y = at.getY(i);
    if (y < 0.011 || y > 0.14 || Math.hypot(at.getX(i), at.getZ(i)) < 0.8) continue;
    const k = Math.floor(i / p.length) % 4 < 2 ? 1 : 0.978;
    at.setX(i, at.getX(i) * k);
    at.setZ(i, at.getZ(i) * k);
  }
  g.computeVertexNormals();
  return g;
}

// Half a capsule, open end at the origin, pointing up (+y).
function halfCapsule(r, h, seg) {
  const p = [V(r, 0), V(r, h)];
  corner(p, 0, h, r, 0, Math.PI / 2, Math.round(seg / 3));
  return new THREE.LatheGeometry(p, seg);
}

export const geo = {
  glass: glassGeometry(),
  cap: capGeometry(),
  label: new THREE.CylinderGeometry(RADIUS + 0.004, RADIUS + 0.004, 2.2, 80, 1, true),
  big: halfCapsule(0.125, 0.17, 48),
  bigLid: halfCapsule(0.131, 0.15, 48),
};

// Refill pouch: two paper sides that bulge between sealed edges.
export function makePouch(anisotropy) {
  const root = new THREE.Group();
  const map = new THREE.CanvasTexture(pouchLabel());
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = anisotropy;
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
