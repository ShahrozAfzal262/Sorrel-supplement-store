// Runs in headless Chrome: builds the studio set and path-traces it.
import * as THREE from 'three/webgpu';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { OIDNDenoiser, WebGPUPathTracer } from 'three-gpu-pathtracer/webgpu';
import { initUNetFromURL } from 'oidn-webgpu';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/figtree';
import '@fontsource/instrument-serif/400-italic.css';
import { bottleLabel, loadFonts } from './label.js';
import { BOTTOM, CAP_Y, RADIUS, geo } from './bottle.js';

export { THREE, BOTTOM, CAP_Y, RADIUS, geo };

export async function createStudio({ hdr, width, height }) {
  await loadFonts();
  const renderer = new THREE.WebGPURenderer({ antialias: false, alpha: true, trackTimestamp: true });
  renderer.setPixelRatio(1);
  renderer.setSize(width, height, false);
  renderer.toneMapping = THREE.NeutralToneMapping;
  await renderer.init();
  const tracer = new WebGPUPathTracer(renderer);
  tracer.setDenoiser(new OIDNDenoiser({ initUNetFromURL, auxWeightsUrl: '/node_modules/oidn-weights/rt_hdr_alb_nrm.tza' }));
  Object.assign(tracer, { maxBounces: 12, dynamicLowRes: false, renderDelay: 0, fadeDuration: 0, targetFrameTime: 250 });
  const env = await new HDRLoader().loadAsync(hdr);
  env.mapping = THREE.EquirectangularReflectionMapping;

  return {
    renderer, tracer, env,
    size(w, h) { renderer.setSize(w, h, false); },
    async shoot(scene, camera, samples) {
      tracer.maxSamples = samples;
      await tracer.setScene(scene, camera);
      const began = performance.now();
      do {
        if (performance.now() - began > 1500000) throw new Error('render timed out');
        tracer.renderSample();
        await new Promise(requestAnimationFrame);
      } while (!tracer.complete);
      tracer.renderSample();
      const el = document.createElement('canvas');
      el.width = renderer.domElement.width;
      el.height = renderer.domElement.height;
      el.getContext('2d').drawImage(renderer.domElement, 0, 0);
      console.log(`shot ${el.width}x${el.height} in ${((performance.now() - began) / 1000).toFixed(1)}s`);
      return el;
    },
  };
}

export const material = {
  // Frosted plastic: a rough, thin, slightly milky wall
  frost: () => new THREE.MeshPhysicalMaterial({
    color: '#e6eaf4', roughness: 0.42, transmission: 0.76, ior: 1.3, thickness: 0, specularIntensity: 1, side: THREE.DoubleSide,
  }),
  lid: () => new THREE.MeshPhysicalMaterial({ color: '#d9540f', roughness: 0.28, clearcoat: 0.6, clearcoatRoughness: 0.12, side: THREE.DoubleSide }),
  orange: () => new THREE.MeshPhysicalMaterial({ color: '#e8640f', roughness: 0.22, clearcoat: 0.8, clearcoatRoughness: 0.08 }),
  cream: () => new THREE.MeshPhysicalMaterial({ color: '#f0e2c8', roughness: 0.25, clearcoat: 0.8, clearcoatRoughness: 0.08 }),
};

// The showpiece capsule. Orange lid on the +y end, clear shell with loose golden grains on the other.
export function makeCapsule() {
  const root = new THREE.Group();
  const lid = new THREE.Mesh(geo.bigLid, material.lid());
  const shell = new THREE.Mesh(geo.big, new THREE.MeshPhysicalMaterial({ color: '#fff3d6', roughness: 0.03, transmission: 1, ior: 1.35, thickness: 0, side: THREE.DoubleSide }));
  shell.rotation.x = Math.PI;
  let seed = 9;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const colors = ['#dfa62f', '#e9bf5c', '#cf9424', '#f2d792'].map((color) => new THREE.MeshStandardMaterial({ color, roughness: 0.75 }));
  const grain = new THREE.IcosahedronGeometry(1, 0);
  // Packed body of powder with a rough coat of grains
  const core = new THREE.Mesh(geo.big, colors[0]);
  core.rotation.x = Math.PI;
  core.scale.set(0.86, 0.92, 0.86);
  root.add(lid, shell, core);
  for (let i = 0; i < 6000; i++) {
    const m = new THREE.Mesh(grain, colors[i % 4]);
    const a = rnd() * Math.PI * 2;
    const along = rnd();
    const y = along < 0.62 ? along / 0.62 * 0.17 * 0.9 : 0;
    if (y) m.position.set(Math.cos(a) * 0.109, -y, Math.sin(a) * 0.109);
    else {
      const b = Math.acos(rnd()); // the round end
      m.position.set(Math.cos(a) * Math.sin(b) * 0.109, -0.156 - Math.cos(b) * 0.113, Math.sin(a) * Math.sin(b) * 0.109);
    }
    m.scale.setScalar(0.002 + rnd() * 0.0035);
    m.rotation.set(rnd() * 6, rnd() * 6, 0);
    root.add(m);
  }
  return root;
}

// Everything that makes up one bottle, posed from a physics frame
export function makeSet(count) {
  const bottle = new THREE.Group();
  const glass = new THREE.Mesh(geo.glass, material.frost());
  const print = new THREE.CanvasTexture(bottleLabel());
  print.colorSpace = THREE.SRGBColorSpace;
  const label = new THREE.Mesh(geo.label, new THREE.MeshStandardMaterial({ map: print, transparent: true, roughness: 0.6 }));
  label.userData.print = true; // the see-through label is not part of the outline
  label.position.y = BOTTOM + 1.3;
  label.rotation.y = Math.PI;
  bottle.add(glass, label);

  const cap = new THREE.Group();
  const liner = new THREE.Mesh(new THREE.CircleGeometry(0.73, 60).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#efeaf0', roughness: 0.5 }));
  liner.position.y = 0.415;
  cap.add(new THREE.Mesh(geo.cap, material.lid()), liner);

  const pills = new THREE.Group();
  const lid = material.orange();
  const base = material.cream();
  for (let i = 0; i < count; i++) {
    const pill = new THREE.Group();
    const top = new THREE.Mesh(geo.bigLid, lid);
    const low = new THREE.Mesh(geo.big, base);
    low.rotation.x = Math.PI;
    pill.add(top, low);
    pills.add(pill);
  }
  const pose = (o, [x, y, z, a, b, c, d]) => { o.position.set(x, y, z); o.quaternion.set(a, b, c, d); };
  return {
    bottle, cap, pills,
    apply(frame) {
      pose(bottle, frame.bottle);
      if (frame.cap) pose(cap, frame.cap);
      frame.pills.forEach((p, i) => pose(pills.children[i], p));
    },
  };
}

const SHADOW = [74, 44, 20];
export const SAND = '#e9dfc9';
const SAND_RGB = [233, 223, 201];

// Keeps the product and its contact shadow, and makes everything else transparent.
// on: 'sand' blends the outline into the sand-coloured page. Leave it out for a clean cut-out.
export function cutOut(shot, plate, mask, { on, shade = 1 } = {}) {
  const { width, height } = shot;
  const read = (el) => el.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, width, height).data;
  const s = read(shot);
  const p = read(plate);
  const m = read(mask);
  const out = new ImageData(width, height);
  const o = out.data;
  for (let i = 0; i < s.length; i += 4) {
    const a = m[i] / 255;
    const ratio = (s[i] + s[i + 1] + s[i + 2]) / (p[i] + p[i + 1] + p[i + 2]);
    if (a > 0.004) {
      o[i + 3] = on ? 255 : a * 255;
      for (let c = 0; c < 3; c++) {
        o[i + c] = on
          ? a * s[i + c] + (1 - a) * Math.min(255, (s[i + c] / p[i + c]) * SAND_RGB[c])
          : Math.min(255, Math.max(0, (s[i + c] - (1 - a) * p[i + c]) / a));
      }
    } else {
      const dark = Math.max(0, 1 - ratio - 0.13); // drops the faint wide shade, keeps the contact shadow
      o[i + 3] = Math.min(0.85, dark * 1.4 * shade) * 255;
      for (let c = 0; c < 3; c++) o[i + c] = SHADOW[c];
    }
  }
  const el = document.createElement('canvas');
  el.width = width;
  el.height = height;
  el.getContext('2d').putImageData(out, 0, 0);
  return el;
}

// White silhouettes on black, drawn at twice the size for smooth edges
export async function createMasker(width, height) {
  const r = new THREE.WebGPURenderer({ antialias: true });
  r.setPixelRatio(1);
  r.setSize(width * 2, height * 2, false);
  await r.init();
  const white = new THREE.MeshBasicMaterial({ color: '#fff', side: THREE.DoubleSide });
  return async (objects, camera) => {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#000');
    scene.overrideMaterial = white;
    const parents = objects.map((o) => o.parent);
    const prints = [];
    for (const o of objects) o.traverse((m) => { if (m.userData.print && m.visible) { m.visible = false; prints.push(m); } });
    scene.add(...objects);
    await r.renderAsync(scene, camera);
    const el = document.createElement('canvas');
    el.width = width;
    el.height = height;
    const c = el.getContext('2d', { willReadFrequently: true });
    c.imageSmoothingQuality = 'high';
    c.drawImage(r.domElement, 0, 0, width, height);
    objects.forEach((o, i) => parents[i]?.add(o));
    for (const m of prints) m.visible = true;
    return el;
  };
}

// The set behind the "Twist. Pop. Pour." sequence. Each frame covers a screen of the given
// height from 20% down to 10% below its lower edge, so nothing is cut off when it scrolls away.
export async function createPour({ hdr, width, screen, samples, count }) {
  const height = Math.round(screen * 0.9);
  const studio = await createStudio({ hdr, width, height });
  const mask = await createMasker(width, height);
  const scene = new THREE.Scene();
  scene.environment = studio.env;
  scene.environmentIntensity = 1.15;
  scene.background = new THREE.Color(SAND);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: SAND, roughness: 1 }));
  floor.position.y = -3;
  const set = makeSet(count);
  const world = new THREE.Group();
  world.scale.setScalar(1.05);
  world.position.y = -3 - BOTTOM * 1.05;
  world.add(set.bottle, set.cap, set.pills);
  scene.add(floor);
  const camera = new THREE.PerspectiveCamera(28, width / screen, 0.1, 100);
  camera.setViewOffset(width, screen, 0, screen * 0.2, width, height);
  camera.position.set(0, 0.55, 14);
  camera.lookAt(0, 0, 0);
  const plate = await studio.shoot(scene, camera, samples);
  return async (frame) => {
    set.apply(frame);
    scene.add(world);
    scene.updateMatrixWorld(true);
    const shot = await studio.shoot(scene, camera, samples);
    const outline = await mask([world], camera);
    return cutOut(shot, plate, outline, { on: 'sand' });
  };
}
