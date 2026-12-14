// A small shared renderer for the product gallery and the still images.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { BOTTOM, CAP_Y, Capsules, RADIUS, makeBottle, makeCap, makeHeroCapsule, makePouch, seeded } from './bottle.js';
import { loadFonts } from './label.js';

export const THUMB_W = 1000;
export const THUMB_H = 1100;
let ready;

// Out-of-frame branches that throw dappled shade on the wall.
function shade() {
  const group = new THREE.Group();
  const r = seeded(31);
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.34, 0.3, 0.3, 0.8, 0, 1.2);
  shape.bezierCurveTo(-0.3, 0.8, -0.34, 0.3, 0, 0);
  const geometry = new THREE.ShapeGeometry(shape);
  const twig = new THREE.PlaneGeometry(5, 0.05);
  const material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
  [[-5.6, 7.7, -0.5], [-3.6, 8.9, -0.95]].forEach(([x, y, angle]) => {
    const branch = new THREE.Group();
    const parts = [new THREE.Mesh(twig, material)];
    for (let i = 0; i < 12; i++) {
      const leaf = new THREE.Mesh(geometry, material);
      leaf.position.x = -2.3 + i * 0.42;
      leaf.rotation.z = (i % 2 ? -0.75 : -2.4) + (r() - 0.5) * 0.5;
      leaf.scale.setScalar(0.8 + r() * 0.35);
      parts.push(leaf);
    }
    for (const part of parts) part.castShadow = true;
    branch.add(...parts);
    branch.position.set(x, y, 6);
    branch.rotation.z = angle;
    group.add(branch);
  });
  return group;
}

async function init() {
  await loadFonts();
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(THUMB_W, THUMB_H, false);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const sun = new THREE.DirectionalLight('#ffe6c4', 2.6);
  sun.position.set(-6, 8, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 9;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 0.5, far: 30 });
  scene.add(sun);
  const camera = new THREE.PerspectiveCamera(24, THUMB_W / THUMB_H, 0.1, 60);

  const plaster = new THREE.MeshStandardMaterial({ color: '#d3ad8a', roughness: 1 });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(30, 20), plaster);
  wall.position.z = -2.2;
  const table = new THREE.Mesh(new THREE.PlaneGeometry(30, 20).rotateX(-Math.PI / 2), plaster);
  table.position.y = -3.2;
  const block = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.9, 2.6), new THREE.MeshStandardMaterial({ color: '#dcc3a4', roughness: 1 }));
  block.position.y = -2.25;
  const room = new THREE.Group();
  for (const m of [wall, table, block]) m.receiveShadow = m.castShadow = true;
  room.add(wall, table, block, shade());

  const max = renderer.capabilities.getMaxAnisotropy();
  const bottle = makeBottle(max);
  const cap = makeCap();
  const pouch = makePouch(max);
  const capsule = makeHeroCapsule();
  const loose = new Capsules(14);
  scene.add(room, bottle.root, cap, pouch, capsule, loose.group);

  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const r = seeded(3);
  for (let i = 0; i < 14; i++) {
    const p = new THREE.Vector3(-1.5 - r() * 1.5, -3.2 + 0.13, -0.2 + r() * 2.6);
    loose.set(i, p, q.setFromEuler(e.set(Math.PI / 2, 0, r() * 6.3)), new THREE.Vector3(1, 1, 1));
  }

  // still: one of bottle, capsule, stone, spill, pouch. background: a colour, or null for a cut-out.
  return (canvas, still, { angle = 0, background = null } = {}) => {
    const staged = ['stone', 'spill', 'pouch'].includes(still);
    scene.background = background ? new THREE.Color(background) : null;
    scene.environmentIntensity = staged ? 0.55 : 0.85;
    room.visible = staged;
    block.visible = still !== 'spill';
    bottle.root.visible = cap.visible = ['bottle', 'stone', 'spill'].includes(still);
    pouch.visible = still === 'pouch';
    capsule.visible = still === 'capsule';
    loose.group.visible = still === 'spill';
    bottle.settle(still === 'spill' ? 1 : 0);
    camera.position.set(0, 0.9, 11.4);
    camera.lookAt(0, -0.05, 0);

    const root = bottle.root;
    root.rotation.set(0, angle, 0);
    root.position.set(0, 0, 0);
    root.scale.setScalar(1);
    cap.rotation.set(0, angle, 0);
    cap.position.set(0, CAP_Y, 0);
    cap.scale.setScalar(1);
    if (still === 'stone') {
      root.scale.setScalar(0.68);
      cap.scale.setScalar(0.68);
      root.position.y = -1.3 - BOTTOM * 0.68;
      cap.position.y = root.position.y + CAP_Y * 0.68;
      camera.position.set(0, 0.8, 11.8);
      camera.lookAt(0, -0.7, 0);
    } else if (still === 'spill') {
      root.rotation.set(0, 0.45, Math.PI / 2, 'YXZ');
      root.position.set(0.9, -3.2 + RADIUS, -0.5);
      cap.position.set(-0.7, -3.18, 2.1);
      camera.position.set(0.4, 5, 12.2);
      camera.lookAt(0.1, -2.2, 0.2);
    } else if (still === 'pouch') {
      pouch.position.set(0, -1.3 + 1.5 * 0.85, 0);
      pouch.scale.setScalar(0.85);
      pouch.rotation.y = 0.18;
      camera.position.set(0, 0.8, 11.8);
      camera.lookAt(0, -0.7, 0);
    } else if (still === 'capsule') {
      capsule.scale.setScalar(6);
      capsule.rotation.set(0.25, 0, -0.5);
    }
    renderer.render(scene, camera);
    const c = canvas.getContext('2d');
    c.clearRect(0, 0, canvas.width, canvas.height);
    c.drawImage(renderer.domElement, 0, 0, canvas.width, canvas.height);
  };
}

export const getThumb = () => (ready ??= init());
