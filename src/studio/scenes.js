// The product stills: cut-outs for the page and full photographs for the cards.
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { makePouch } from './bottle.js';
import { SHELF_SIZE, buildShelf } from './shelf.js';
import { THREE, BOTTOM, CAP_Y, createMasker, createStudio, cutOut, geo, makeCapsule, makeSet, material, SAND } from './studio.js';

let studio;
let size = '';

const identity = [0, 0, 0, 1];

async function cutout(width, height, samples, build, { background = SAND, whole = false } = {}) {
  const scene = new THREE.Scene();
  scene.environment = studio.env;
  scene.environmentIntensity = 1.15;
  scene.background = new THREE.Color(background);
  const camera = new THREE.PerspectiveCamera(20, width / height, 0.1, 100);
  const objects = build(scene, camera);
  scene.updateMatrixWorld(true);
  const shot = await studio.shoot(scene, camera, samples);
  const mask = await (await createMasker(width, height))(objects, camera);
  const plate = document.createElement('canvas'); // no floor, so no shadow to keep
  plate.width = width;
  plate.height = height;
  const c = plate.getContext('2d');
  c.fillStyle = background;
  c.fillRect(0, 0, width, height);
  const cut = cutOut(shot, plate, mask);
  return whole ? cut : trim(cut);
}

// Crops to the object, so the page can size and place it exactly
function trim(el) {
  const { data } = el.getContext('2d').getImageData(0, 0, el.width, el.height);
  const rows = new Uint32Array(el.height);
  const cols = new Uint32Array(el.width);
  for (let i = 3, n = 0; i < data.length; i += 4, n++) {
    if (data[i] < 40) continue;
    rows[Math.floor(n / el.width)]++;
    cols[n % el.width]++;
  }
  const solid = (v) => v > 4; // ignores a stray pixel
  const [x0, x1, y0, y1] = [cols.findIndex(solid), cols.findLastIndex(solid), rows.findIndex(solid), rows.findLastIndex(solid)];
  const out = document.createElement('canvas');
  out.width = x1 - x0 + 1;
  out.height = y1 - y0 + 1;
  out.getContext('2d').drawImage(el, -x0, -y0);
  return out;
}

// ---- Photographs: a set, hard sunlight and a soft room ----

let cache = '';
const random = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// A CC0 surface from polyhaven.com. repeat: how often it tiles.
async function surface(name, { repeat = [1, 1], color = '#fff', bump = 1, roughness = 1, plain = false } = {}) {
  const load = async (kind) => {
    const t = await new THREE.TextureLoader().loadAsync(`${cache}/${name}_${kind}.jpg`);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...repeat);
    if (kind === 'diff') t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  return new THREE.MeshStandardMaterial({
    map: plain ? null : await load('diff'), normalMap: await load('nor'), normalScale: new THREE.Vector2(bump, bump), color, roughness, side: THREE.DoubleSide,
  });
}

// Travertine: banded, speckled and pitted.
function travertine() {
  const el = document.createElement('canvas');
  el.width = el.height = 2048;
  const c = el.getContext('2d');
  c.scale(2, 2);
  const r = random(12);
  c.fillStyle = '#d9c3ab';
  c.fillRect(0, 0, 1024, 1024);
  const blot = (x, y, w, h, color) => { // soft-edged patch
    c.save();
    c.translate(x, y);
    c.scale(w, h);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, color);
    g.addColorStop(1, color.replace(/[\d.]+\)$/, '0)'));
    c.fillStyle = g;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  };
  for (let i = 0; i < 260; i++) {
    blot(r() * 1024, r() * 1024, 60 + r() * 190, 14 + r() * 50, i % 2 ? 'rgba(232,212,190,0.22)' : 'rgba(128,98,74,0.16)');
  }
  // Pits gather in loose rows, as they do in real travertine
  for (let i = 0; i < 1300; i++) {
    const row = Math.floor(r() * 15) * 70 + (r() - 0.5) * 46;
    const size = 1 + r() ** 4 * 11;
    c.fillStyle = i % 4 ? `rgba(88,62,44,${0.25 + r() * 0.35})` : 'rgba(240,224,204,0.4)';
    c.beginPath();
    c.ellipse(r() * 1024, row, size * 1.7, size * (0.5 + r() * 0.5), (r() - 0.5) * 0.7, 0, 6.3);
    c.fill();
  }
  const t = new THREE.CanvasTexture(el);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}


async function stone(repeat, bump = 0.5) {
  const mat = await surface('worn_rock_natural_01', { repeat, bump, plain: true });
  mat.map = travertine();
  mat.map.repeat.set(...repeat);
  return mat;
}

async function prop(name, scale) {
  const { scene } = await new GLTFLoader().loadAsync(`${cache}/${name}/model.gltf`);
  scene.scale.setScalar(scale);
  return scene;
}

function painted(size, draw) {
  const el = document.createElement('canvas');
  el.width = el.height = size;
  draw(el.getContext('2d'), size);
  const t = new THREE.CanvasTexture(el);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

// Late-morning sun: far away and slightly wide, so shadows soften with distance
function sunlight(scene, [x, y, z], power = 5, width = 0.9, color = '#ffe9d0') {
  const far = new THREE.Vector3(x, y, z).setLength(40);
  const sun = new THREE.SpotLight(color, power * 1600, 0, 0.5, 0.2, 2);
  sun.radius = width;
  sun.position.copy(far);
  sun.target.position.set(0, 0, 0);
  scene.add(sun, sun.target);
}

// The sprigs hang outside the picture and only throw their shade into it
async function shade(scene, spots) {
  const plant = await prop('shrub_04', 30);
  for (const [x, y, z, rx, ry, rz, k = 1] of spots) {
    const copy = plant.clone();
    copy.scale.multiplyScalar(k);
    copy.position.set(x, y, z);
    copy.rotation.set(rx, ry, rz);
    scene.add(copy);
  }
}

function productSet(o, { open = false } = {}) {
  const set = makeSet(o.sim.count);
  const frame = o.sim.pour[open ? 1 : 0];
  set.apply({ ...frame, cap: open ? frame.cap : [0, CAP_Y, 0, ...identity] });
  const world = new THREE.Group();
  world.add(set.bottle, set.cap, set.pills);
  world.position.y = -BOTTOM; // stands on y = 0
  return { world, ...set };
}

// Loose capsules lying flat: [x, z, turn]
function scatter(scene, spots, y = 0, lids = material.orange(), bases = material.cream()) {
  for (const [x, z, turn] of spots) {
    const pill = new THREE.Group();
    const low = new THREE.Mesh(geo.big, bases);
    low.rotation.x = Math.PI;
    pill.add(new THREE.Mesh(geo.bigLid, lids), low);
    pill.rotation.set(Math.PI / 2, 0, turn);
    pill.position.set(x, y + 0.13, z);
    scene.add(pill);
  }
}

// A block of stone with worn edges and a pitted face
function rock(w, h, d, mat) {
  const g = new THREE.BoxGeometry(w, h, d, 90, 60, 70);
  const p = g.attributes.position;
  const v = new THREE.Vector3();
  const wave = (x, y, z) => Math.sin(x * 2.1 + y * 1.3) * Math.cos(y * 2.7 - z * 1.9) + 0.5 * Math.sin(x * 5.3 - z * 4.1) * Math.cos(y * 6.1 + x) + 0.25 * Math.sin(x * 13 + z * 11) * Math.cos(y * 15 - z * 9);
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const gap = [w / 2 - Math.abs(v.x), h / 2 - Math.abs(v.y), d / 2 - Math.abs(v.z)].sort((a, b) => a - b);
    const edge = Math.max(0, 1 - gap[1] / 0.16);
    const n = wave(v.x, v.y, v.z);
    v.multiplyScalar(1 - edge ** 2 * (0.03 + 0.016 * n) + 0.004 * n);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return new THREE.Mesh(g, mat);
}

async function photo(o, w, h, build) {
  const scene = new THREE.Scene();
  scene.environment = studio.env;
  scene.environmentIntensity = 0.62;
  scene.background = new THREE.Color('#d2c0ab');
  const camera = new THREE.PerspectiveCamera(22, w / h, 0.1, 200);
  await build(scene, camera);
  scene.updateMatrixWorld(true);
  return studio.shoot(scene, camera, o.samples);
}

const view = (camera, fov, from, to) => {
  camera.fov = fov;
  camera.updateProjectionMatrix();
  camera.position.set(...from);
  camera.lookAt(...to);
};

const SCENES = {
  // The bottle on its own, seen straight on
  bottle: {
    size: [1000, 1640],
    make: (o, w, h) => cutout(w, h, o.samples, (scene, camera) => {
      const set = makeSet(o.sim.count);
      set.apply({ ...o.sim.pour[0], cap: [0, CAP_Y, 0, ...identity] });
      const world = new THREE.Group();
      world.add(set.bottle, set.cap, set.pills);
      scene.add(world);
      camera.fov = 12;
      camera.updateProjectionMatrix();
      camera.position.set(0, 0.5, 18);
      camera.lookAt(0, -0.13, 0);
      return [world];
    }),
  },
  // One capsule close up: glossy lid, clear half, golden powder
  capsule: {
    size: [1300, 760],
    make: (o, w, h) => cutout(w, h, o.samples * 2, (scene, camera) => {
      const pill = makeCapsule();
      pill.rotation.z = Math.PI / 2;
      pill.rotation.x = 0.1;
      scene.add(pill);
      camera.fov = 10;
      camera.updateProjectionMatrix();
      camera.position.set(0, 0.4, 4.2);
      camera.lookAt(0, 0, 0);
      return [pill];
    }),
  },

  // Nine ordinary bottles in a row. The page cuts them apart with src/data/shelf.js.
  shelf: {
    size: SHELF_SIZE,
    make: (o, w, h) => cutout(w, h, o.samples, buildShelf, { whole: true }),
  },

  // On a block of stone against a plaster wall, in leaf shade
  stone: {
    size: [1000, 1100],
    make: (o, w, h) => photo(o, w, h, async (scene, camera) => {
      const wall = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), await surface('beige_wall_001', { repeat: [5, 4], color: '#cbb8a2', bump: 1.6, plain: true }));
      wall.position.set(0, 5, -3);
      const block = rock(6, 5, 4.4, await stone([1, 0.9]));
      block.position.y = -2.5;
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 30).rotateX(-Math.PI / 2), await surface('beige_wall_001', { repeat: [5, 4], color: '#cbb8a2', bump: 1.6, plain: true }));
      floor.position.y = -5;
      const { world } = productSet(o);
      world.rotation.y = 0.12;
      scene.add(wall, block, floor, world);
      await shade(scene, [[-9, 8.6, 5, 0.5, 0.4, -2.2], [-5.5, 10.2, 6, 0.2, 1.3, -2.6], [-11, 5.5, 4, 0.2, 2, -1.8, 1.2]]);
      // The sprig you can see, hanging into the top left corner
      const sprig = await prop('shrub_04', 15);
      sprig.position.set(-3.5, 7.2, 1);
      sprig.rotation.set(0.15, 0.2, -2.75);
      scene.add(sprig);
      sunlight(scene, [-9, 9, 10], 3.6, 0.5);
      view(camera, 22, [0.2, 2.4, 22], [0, 0.95, 0]);
    }),
  },

  // Tipped over on a warm stone slab, lid beside it
  spill: {
    size: [1000, 1100],
    make: (o, w, h) => photo(o, w, h, async (scene, camera) => {
      const slab = new THREE.Mesh(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), await stone([8, 8]));
      const set = productSet(o, { open: true });
      scene.add(slab, set.world);
      await shade(scene, [[-8, 8, -6, 0.6, 0, -2], [-3, 10, -8, 0.3, 1, -2.4], [-12, 7, -2, 0.2, 2, -1.9]]);
      sunlight(scene, [-8, 9, -7], 4, 0.5);
      view(camera, 22, [-2.2, 13, 15], [-0.35, 0.5, 0.35]);
    }),
  },

  // The refill pouch on the same stone
  pouch: {
    size: [1000, 1100],
    make: (o, w, h) => photo(o, w, h, async (scene, camera) => {
      const wall = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), await surface('beige_wall_001', { repeat: [5, 4], color: '#cbb8a2', bump: 1.6, plain: true }));
      wall.position.set(0, 5, -4);
      const top = new THREE.Mesh(new THREE.PlaneGeometry(40, 14).rotateX(-Math.PI / 2), await stone([6, 2]));
      top.position.z = 3;
      const pouch = makePouch(8);
      pouch.scale.setScalar(1.35);
      pouch.position.y = 2.02;
      pouch.rotation.set(-0.08, 0.16, 0);
      const { world } = productSet(o);
      world.position.set(2.75, -BOTTOM * 0.9, -1.2);
      world.scale.setScalar(0.9);
      scene.add(wall, top, pouch, world);
      scatter(scene, [[-1.9, 1.9, 0.6], [-2.5, 1.2, 2.2], [1.5, 2.2, 1.2]]);
      await shade(scene, [[-9, 8.6, 5, 0.5, 0.4, -2.2], [-12, 5.5, 4, 0.2, 2, -1.8, 1.2]]);
      sunlight(scene, [-9, 8, 9], 3.6, 0.5);
      view(camera, 20, [0.4, 3.4, 22], [0.45, 1.75, 0]);
    }),
  },

  // A glass of water and one capsule on a sunny counter
  glass: {
    size: [1000, 1250],
    make: (o, w, h) => photo(o, w, h, async (scene, camera) => {
      const counter = new THREE.Mesh(new THREE.PlaneGeometry(60, 30).rotateX(-Math.PI / 2), await stone([8, 4], 0.3));
      counter.position.z = 6;
      const wall = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), await surface('beige_wall_001', { repeat: [6, 4], color: '#cbb8a2', bump: 1.6, plain: true }));
      wall.position.set(0, 10, -7);
      const { world } = productSet(o);
      world.position.x = 1.55;
      world.position.z = -1.6;
      world.rotation.y = -0.15;

      const clear = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0, transmission: 1, ior: 1.5, thickness: 1 });
      const ring = (r, y) => new THREE.Vector2(r, y);
      const tumbler = new THREE.Mesh(new THREE.LatheGeometry([ring(0, 0), ring(1.02, 0), ring(1.08, 0.08), ring(1.24, 4), ring(1.21, 4.04), ring(1.17, 4), ring(1.01, 0.36), ring(0.9, 0.28), ring(0, 0.28)], 96), clear);
      const fluid = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0, transmission: 1, ior: 1.33, thickness: 1 });
      const water = new THREE.Mesh(new THREE.LatheGeometry([ring(0, 0.285), ring(0.89, 0.285), ring(1, 0.365), ring(1.122, 3.05), ring(1.09, 3.02), ring(0, 3.0)], 96), fluid);
      for (const m of [tumbler, water]) m.visibleToShadowRays = false; // light passes through
      const drink = new THREE.Group();
      drink.add(tumbler, water);
      drink.position.set(-1.35, 0, 0.5);
      scene.add(counter, wall, world, drink);
      scatter(scene, [[0.35, 2.9, 1.15]]);
      const sprig = await prop('shrub_04', 13);
      sprig.position.set(-3.6, 0.4, -4.6);
      sprig.rotation.set(0, 0.6, 0);
      scene.add(sprig);
      await shade(scene, [[-9, 7, -5, 0.5, 0.4, -2.2], [-7, 10, -4, 0.2, 1.3, -2.4]]);
      sunlight(scene, [-11, 8, -3.5], 4, 0.5);
      view(camera, 21, [0.2, 4.6, 20], [0.15, 1.85, 0]);
    }),
  },

  // From above: capsules, greens, spice and fruit on linen
  flatlay: {
    size: [1000, 1250],
    make: (o, w, h) => photo(o, w, h, async (scene, camera) => {
      const cloth = new THREE.PlaneGeometry(24, 28, 260, 300).rotateX(-Math.PI / 2);
      const p = cloth.attributes.position;
      for (let i = 0; i < p.count; i++) { // soft creases
        const x = p.getX(i);
        const z = p.getZ(i);
        const fold = (a, at, width, height) => height * Math.exp(-(((x * Math.cos(a) + z * Math.sin(a) + 0.4 * Math.sin(z * 0.7 + x * 0.3) - at) / width) ** 2));
        p.setY(i, fold(0.5, 2.6, 0.5, 0.35) + fold(0.75, -2.9, 0.4, 0.28) + fold(-0.6, 3.9, 0.45, 0.3) + fold(1.2, 4.8, 0.5, 0.35) + fold(-0.3, -4.2, 0.4, 0.3) + 0.05 * Math.sin(x * 1.3 + z * 0.9));
      }
      cloth.computeVertexNormals();
      scene.add(new THREE.Mesh(cloth, await surface('rough_linen', { repeat: [9, 10], color: '#efe5d6', bump: 1.2, plain: true })));
      const rnd = random(17);
      scatter(scene, [[-0.6, -1.1, 0.5], [0.5, -0.5, 2.1], [-0.2, 0.35, 1.2], [1.15, 0.5, 0.3], [0.3, 1.35, 2.6], [-1.15, 0.9, 1.75], [1.5, -1.45, 1.4], [0.65, 2.4, 0.8]], 0.02);

      // Spinach: wide blades with pale veins
      const veins = painted(1024, (c, n) => {
        c.fillStyle = '#39611f';
        c.fillRect(0, 0, n, n);
        for (let i = 0; i < 900; i++) { c.fillStyle = i % 2 ? 'rgba(30,60,16,.16)' : 'rgba(98,140,58,.13)'; c.beginPath(); c.arc(rnd() * n, rnd() * n, 6 + rnd() * 34, 0, 7); c.fill(); }
        c.strokeStyle = 'rgba(176,200,120,.85)';
        c.lineCap = 'round';
        const line = (x0, y0, x1, y1, k) => { c.lineWidth = k; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, y0 + (y1 - y0) * 0.35, x1, y1); c.stroke(); };
        line(n / 2, n, n / 2, 20, 11);
        for (let i = 0; i < 7; i++) for (const d of [-1, 1]) line(n / 2, n * (0.9 - i * 0.12), n / 2 + d * n * 0.44, n * (0.66 - i * 0.11), 5);
      });
      const blade = (length, width) => {
        const g = new THREE.PlaneGeometry(1, 1, 50, 70);
        const q = g.attributes.position;
        for (let i = 0; i < q.count; i++) {
          const u = q.getX(i) * 2;
          const v = q.getY(i) + 0.5;
          const half = Math.max(0.02, Math.sin(Math.PI * Math.min(1, v * 0.97 + 0.03) ** 0.72)) ** 0.75;
          const rib = Math.abs(Math.sin((v * 8.3 - Math.abs(u) * 1.7) * Math.PI)) * 0.05;
          q.setXYZ(i, u * half * width * 0.5, (v - 0.5) * length, 0.16 + (1 - Math.abs(u)) * 0.13 + rib * Math.abs(u) + 0.1 * Math.sin(v * 5 + u * 2) * Math.abs(u) - 0.1 * u * u);
        }
        g.computeVertexNormals();
        return new THREE.Mesh(g.rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ map: veins, roughness: 0.45, clearcoat: 0.25, clearcoatRoughness: 0.35, side: THREE.DoubleSide }));
      };
      [[-2.3, -3.5, 0.6, 3.4, 2.1], [-3.1, -2.4, 1.5, 3, 1.9], [-1.2, -4.4, -0.2, 3, 1.8]].forEach(([x, z, r, l, b], i) => {
        const leaf = blade(l, b);
        leaf.position.set(x, 0.05 + i * 0.12, z);
        leaf.rotation.y = r;
        const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 1.1, 10).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#9db266', roughness: 0.6 }));
        stalk.position.set(0, 0.2, l / 2 + 0.4);
        leaf.add(stalk);
        scene.add(leaf);
      });

      // Almonds
      const skin = painted(512, (c, n) => {
        c.fillStyle = '#9a5f34';
        c.fillRect(0, 0, n, n);
        for (let i = 0; i < 500; i++) { c.strokeStyle = i % 2 ? 'rgba(70,36,14,.28)' : 'rgba(208,150,98,.28)'; c.lineWidth = 1 + rnd() * 3; const x = rnd() * n; c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + 14, n * 0.3, x - 14, n * 0.6, x + 8, n); c.stroke(); }
      });
      const nut = new THREE.SphereGeometry(1, 48, 36);
      const n = nut.attributes.position;
      for (let i = 0; i < n.count; i++) {
        const y = n.getY(i);
        const a = Math.atan2(n.getZ(i), n.getX(i));
        const k = (1 - 0.34 * (y * 0.5 + 0.5) ** 1.6) * (1 + 0.018 * Math.sin(a * 17));
        n.setXYZ(i, n.getX(i) * 0.33 * k, y * 0.52, n.getZ(i) * 0.2 * k);
      }
      nut.computeVertexNormals();
      const nutty = new THREE.MeshStandardMaterial({ map: skin, bumpMap: skin, bumpScale: 1, roughness: 0.75 });
      [[2.2, -3.6, 0.4], [2.9, -2.9, 1.8], [1.7, -4.4, 2.6], [3.1, -4.1, 1.1], [2.35, -4.75, 0.1], [2.65, -3.45, 2.3, 0.3], [3.5, -1.9, 0.7]].forEach(([x, z, r, up = 0]) => {
        const m = new THREE.Mesh(nut, nutty);
        m.position.set(x, 0.22 + up, z);
        m.rotation.set(Math.PI / 2 + (up ? 0.3 : 0), 0, r);
        scene.add(m);
      });

      // Turmeric in a wooden spoon
      const spoon = await prop('wooden_spoon', 30);
      spoon.position.set(-2.35, 0.55, 3.1);
      spoon.rotation.y = -0.75;
      scene.add(spoon);
      const heap = new THREE.SphereGeometry(1, 160, 100, 0, Math.PI * 2, 0, Math.PI / 2);
      const hp = heap.attributes.position;
      for (let i = 0; i < hp.count; i++) {
        const [x, y, z] = [hp.getX(i), hp.getY(i), hp.getZ(i)];
        const k = 1 + 0.05 * Math.sin(x * 9 + z * 5) * Math.cos(z * 8 - y * 4) + (rnd() - 0.5) * 0.022;
        hp.setXYZ(i, x * k, y * k, z * k);
      }
      heap.computeVertexNormals();
      const spice = new THREE.Mesh(heap, new THREE.MeshStandardMaterial({ color: '#dd8f0c', roughness: 1 }));
      spice.scale.set(0.82, 0.42, 1.12);
      spice.position.set(0, 0.0, 0.0);
      spice.userData.heap = true;
      const bowl = new THREE.Box3().setFromObject(spoon); // the wide end of the spoon points away from the handle
      spice.position.set(bowl.min.x + 1.25, 0.62, bowl.min.z + 1.25);
      spice.rotation.y = -0.75;
      scene.add(spice);

      // Blueberries with a dusty bloom and a little crown
      const berry = new THREE.MeshPhysicalMaterial({ color: '#2c3a63', roughness: 0.5, sheen: 1, sheenColor: new THREE.Color('#8fa3cf'), sheenRoughness: 0.5 });
      const crown = new THREE.MeshStandardMaterial({ color: '#1b2238', roughness: 0.8 });
      [[2.9, 2.2, 0.46], [3.45, 2.9, 0.42], [2.55, 3.0, 0.44], [3.1, 3.7, 0.4], [3.7, 1.7, 0.38], [1.7, 3.9, 0.42]].forEach(([x, z, r]) => {
        const g = new THREE.Group();
        g.add(new THREE.Mesh(new THREE.SphereGeometry(r, 48, 36), berry));
        for (let i = 0; i < 5; i++) {
          const tip = new THREE.Mesh(new THREE.ConeGeometry(r * 0.17, r * 0.22, 5), crown);
          const a = (i / 5) * Math.PI * 2;
          tip.position.set(Math.cos(a) * r * 0.26, r * 0.98, Math.sin(a) * r * 0.26);
          tip.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5);
          g.add(tip);
        }
        g.position.set(x, r, z);
        g.rotation.set(rnd() * 1.4 - 0.4, rnd() * 6, rnd() * 1.4 - 0.7);
        scene.add(g);
      });
      const lime = await prop('food_lime_01', 24);
      lime.position.set(-3.7, 0.95, 0.2);
      lime.rotation.set(1.4, 0.4, 0.5);
      scene.add(lime);
      sunlight(scene, [-9, 11, -6], 3.2, 0.9);
      view(camera, 22, [0, 24, 1.6], [0, 0, -0.1]);
    }),
  },
};

export async function shootStill(o) {
  cache = o.cache;
  const { size: full, make } = SCENES[o.id];
  const [w, h] = full.map((v) => Math.round(v * o.scale)); // a smaller scale makes a quick draft
  studio ??= await createStudio({ hdr: `${o.cache}/studio_small_09.hdr`, width: w, height: h });
  if (size !== `${w}x${h}`) studio.size(w, h);
  size = `${w}x${h}`;
  const el = await make(o, w, h);
  return el.toDataURL('image/webp', 0.9);
}
