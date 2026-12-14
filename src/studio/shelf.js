// The row of ordinary supplement bottles: amber glass, white plastic, paper labels.
import { JARS, SPOTS, TALL, WIDE } from '../data/shelf.js';
import { THREE } from './studio.js';

const physical = (o) => new THREE.MeshPhysicalMaterial(o);
const lathe = (points) => new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), 128);
const ease = (k) => (1 - Math.cos(k * Math.PI)) / 2;

// Round foot, straight wall, shoulder, neck
function body(r, foot, wall, neck, neckR, top) {
  const points = [[0, 0]];
  for (let i = 0; i <= 8; i++) points.push([r - foot + foot * Math.sin((i / 8) * Math.PI / 2), foot - foot * Math.cos((i / 8) * Math.PI / 2)]);
  for (let i = 0; i <= 20; i++) points.push([r + (neckR - r) * ease(i / 20), wall + (neck - wall) * (i / 20)]);
  points.push([neckR, top]);
  return lathe(points);
}

// Screw cap with a fine grip and soft edges
function lid(r, h) {
  const b = Math.min(0.05, h * 0.2);
  const g = lathe([[0, 0], [r - b * 0.5, 0], [r, b * 0.5], [r, h - b], [r - b * 0.3, h - b * 0.3], [r - b, h], [0, h]]);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = p.getZ(i);
    if (Math.hypot(x, z) < r - 0.005) continue;
    const k = 1 + 0.012 * Math.cos(Math.atan2(z, x) * 64);
    p.setX(i, x * k);
    p.setZ(i, z * k);
  }
  g.computeVertexNormals();
  return g;
}

// Paper around the front half, the name fitted to what a straight-on view can show
function paper(name, r, h) {
  const el = document.createElement('canvas');
  el.width = 1024;
  el.height = Math.round((1024 * h) / (Math.PI * r));
  const c = el.getContext('2d');
  c.fillStyle = '#e6dfd2';
  c.fillRect(0, 0, el.width, el.height);
  let px = 215;
  do { px -= 4; c.font = `800 ${px}px "Figtree Variable", sans-serif`; } while (c.measureText(name).width > 600);
  c.fillStyle = '#0d0b0a';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(name, 512, el.height * 0.48);
  const map = new THREE.CanvasTexture(el);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return new THREE.Mesh(
    new THREE.CylinderGeometry(r, r, h, 96, 1, true, -Math.PI / 2, Math.PI),
    new THREE.MeshStandardMaterial({ map, roughness: 0.65, side: THREE.DoubleSide }),
  );
}

function jar({ label, glass, w, h, cap: [capW, capH, color], round }) {
  const group = new THREE.Group();
  const r = w / 2;
  const amber = glass === 'amber';
  const capY = h - capH;
  const neckR = Math.min(capW / 2 - 0.05, r - 0.03);
  const wall = amber ? capY - 0.4 : round ? capY - 0.5 : capY - 0.16;
  const neck = capY - (amber ? 0.12 : 0.03);
  const shape = [r, amber ? 0.09 : 0.12, wall, neck, neckR, capY + capH * 0.5];
  if (amber) {
    group.add(new THREE.Mesh(body(...shape), physical({ color: '#d98a2e', roughness: 0.06, transmission: 0.92, ior: 1.5, thickness: 0, side: THREE.DoubleSide })));
    // What is left inside, dark behind the glass
    const fill = new THREE.Mesh(body(r - 0.06, 0.08, wall - 0.1, wall - 0.02, r * 0.5, wall), new THREE.MeshStandardMaterial({ color: '#6b3a14', roughness: 0.9 }));
    fill.position.y = 0.05;
    group.add(fill);
  } else {
    group.add(new THREE.Mesh(body(...shape), physical({ color: '#ddd6c9', roughness: 0.42, clearcoat: 0.25, clearcoatRoughness: 0.3, side: THREE.DoubleSide })));
  }
  const top = new THREE.Mesh(lid(capW / 2, capH), color === 'metal'
    ? new THREE.MeshStandardMaterial({ color: '#b5b0a8', metalness: 0.9, roughness: 0.38 })
    : physical({ color, roughness: 0.36, clearcoat: 0.3, clearcoatRoughness: 0.25 }));
  top.position.y = capY;
  const from = amber ? 0.28 : 0.34;
  const tall = wall - from - (amber ? 0.02 : 0.1);
  const tag = paper(label, r + 0.006, tall);
  tag.position.y = from + tall / 2;
  group.add(top, tag);
  return group;
}

export const SHELF_SIZE = [1800, Math.round((1800 * TALL) / WIDE)];

export function buildShelf(scene, camera) {
  const jars = JARS.map((o, i) => {
    const one = jar(o);
    one.position.x = SPOTS[i].x + SPOTS[i].width / 2 - WIDE / 2;
    one.rotation.y = [0.1, -0.08, 0.05, -0.04, 0.06, -0.06, 0.09, -0.07, 0.03][i];
    scene.add(one);
    return one;
  });
  scene.environmentIntensity = 0.72;
  const key = new THREE.SpotLight('#fff1dc', 2600, 0, 0.3, 0.4, 2);
  key.radius = 4;
  key.position.set(-26, 20, 24);
  scene.add(key, key.target);
  // A very long lens, so every bottle is seen straight on
  const far = 150;
  const tilt = 0.06;
  const middle = TALL / 2 - 0.1;
  camera.fov = (2 * Math.atan(TALL / 2 / far) * 180) / Math.PI;
  camera.near = 50;
  camera.far = 400;
  camera.updateProjectionMatrix();
  camera.position.set(0, middle + Math.sin(tilt) * far, Math.cos(tilt) * far);
  camera.lookAt(0, middle, 0);
  return jars;
}
