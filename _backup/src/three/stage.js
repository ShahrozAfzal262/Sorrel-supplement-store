// The 3D half of the scroll story. Story.jsx owns the clock: it calls render(t, time)
// with t running from 0 to 9. The scene times below match the ones in Story.jsx.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { BOTTOM, CAP_Y, Capsules, RADIUS, makeBottle, makeCap, makeHeroCapsule, seeded } from './bottle.js';
import { loadFonts } from './label.js';

const { clamp, lerp, smoothstep } = THREE.MathUtils;
const FLOOR = -3;
const SPILL = 64;
const FLOATERS = 5;
const CREAM = new THREE.Color('#f3e9d8');
const SAND = new THREE.Color('#e9dfc9');
const GREEN = new THREE.Color('#1f3a2e');

// Soft peach light behind the bottle, as a flat gradient.
function glowTexture() {
  const el = document.createElement('canvas');
  el.width = el.height = 256;
  const c = el.getContext('2d');
  const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(255,214,170,.75)');
  g.addColorStop(0.5, 'rgba(255,222,186,.35)');
  g.addColorStop(1, 'rgba(255,228,200,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(el);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export async function createStage(canvas) {
  await loadFonts();
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.transmissionResolutionScale = 0.6;

  const scene = new THREE.Scene();
  scene.background = CREAM.clone();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04);
  pmrem.dispose();
  scene.environment = env.texture;
  scene.environmentIntensity = 0.8;

  const sun = new THREE.DirectionalLight('#fff0da', 2);
  sun.position.set(-5, 9, 7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 7;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 8, bottom: -8, near: 1, far: 30 });
  scene.add(sun);

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 60);
  camera.position.set(0, 1.1, 14);
  camera.lookAt(0, 0, 0);

  const world = new THREE.Group(); // leans with the pointer
  scene.add(world);
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 14).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ color: '#5a3412', opacity: 0.2 }),
  );
  floor.position.y = FLOOR;
  floor.receiveShadow = true;
  const glow = new THREE.Mesh(
    new THREE.PlaneGeometry(13, 11),
    new THREE.MeshBasicMaterial({ map: glowTexture(), transparent: true, depthWrite: false, toneMapped: false }),
  );
  glow.position.set(0, -0.6, -4);

  const bottle = makeBottle(renderer.capabilities.getMaxAnisotropy(), 0.23);
  const cap = makeCap();
  const hero = makeHeroCapsule();
  const spill = new Capsules(SPILL);
  const floaters = Array.from({ length: FLOATERS }, () => makeHeroCapsule());
  world.add(floor, glow, bottle.root, cap, hero, spill.group, ...floaters);

  // Where each loose capsule comes to rest: a pile at the mouth that thins out to the left
  const rnd = seeded(21);
  const rest = Array.from({ length: SPILL }, (_, i) => {
    const far = (i / SPILL) ** 1.25;
    const pile = Math.max(0, 1 - far * 3.2);
    return {
      far, pile: pile * rnd(), z: (rnd() - 0.42) * lerp(1.2, 2, far), yaw: rnd() * 6.3, lean: pile * (rnd() - 0.5) * 1.4,
      delay: (1 - i / SPILL) * 0.45 + rnd() * 0.1, hop: 0.25 + rnd() * 0.5,
    };
  });

  let viewW = 10;
  let narrow = false;
  let settled = -1;
  let blank = false;
  const pointer = { x: 0, y: 0 };
  const pos = new THREE.Vector3();
  const from = new THREE.Vector3();
  const scl = new THREE.Vector3();
  const q = new THREE.Quaternion();
  const q2 = new THREE.Quaternion();
  const e = new THREE.Euler();

  function render(t, time) {
    const seg = (a, b) => smoothstep(t, a, b);
    // Nothing 3D is on screen here: draw the empty background once, then rest
    const empty = (t > 1.15 && t < 2.04) || (t > 6.2 && t < 7.55);
    if (empty && blank) return;
    blank = empty;
    const inHero = t < 1.1;
    const inOrbit = t > 7.6;

    scene.background.copy(inHero ? CREAM : inOrbit ? GREEN : SAND);
    glow.material.opacity = inHero ? 1 : inOrbit ? 0 : 0.8 * seg(3, 3.5) * (1 - seg(4.4, 4.8));
    floor.visible = !inOrbit;

    // Bottle
    const root = bottle.root;
    const size = narrow ? 0.8 : 1.22;
    const tip = seg(4.5, 4.95);
    const up = seg(5.65, 6.1) * 9; // the whole scene scrolls away
    let s = size;
    let x = 0;
    let y = FLOOR - BOTTOM * size;
    let lean = 0;
    let turn = Math.sin(time * 0.5) * 0.12;
    if (inHero) {
      y += narrow ? 1.25 : 0.05;
      turn += (1 - smoothstep(time, 0, 1.6)) * -3;
    } else if (!inOrbit) {
      s = narrow ? 0.72 : 1.05;
      const rise = seg(2.95, 3.4);
      const lyingX = narrow ? viewW * 0.16 : viewW * 0.17;
      x = lerp(0, lyingX, tip);
      y = lerp(FLOOR - BOTTOM * s, FLOOR + RADIUS * s, tip) - (1 - rise) * 8 + up;
      lean = (tip * Math.PI) / 2;
      turn = turn * (1 - seg(3.4, 3.6)) + (1 - rise) * 2.4 - tip * 0.25;
    } else {
      const grow = seg(7.75, 8.3);
      s = (narrow ? 0.44 : 0.78) * lerp(0.6, 1, grow);
      x = narrow ? 0 : viewW * 0.18;
      y = (narrow ? -1.05 : 0.1) - (1 - grow) * 6;
      lean = -0.1;
      turn += Math.sin(time * 0.4) * 0.35 + (1 - grow) * 3;
    }
    root.visible = t < 1.05 || (t > 2.95 && t < 6.15) || t > 7.75;
    root.position.set(x, y, 0);
    root.scale.setScalar(s);
    floor.position.y = (inHero ? y + BOTTOM * s : FLOOR) + up;
    floor.material.opacity = 0.2 * (1 - seg(5.65, 5.85));
    root.rotation.set(0, 0, 0);
    q.setFromEuler(e.set(0, 0, lean));
    root.quaternion.copy(q).multiply(q2.setFromEuler(e.set(0, turn, 0)));
    const wanted = inHero || inOrbit ? 0 : tip;
    if (wanted !== settled) {
      bottle.settle(wanted);
      settled = wanted;
    }

    // Cap: sits on the neck, then twists off and rolls to rest on the left
    const twist = inHero || inOrbit ? 0 : seg(3.5, 3.75);
    const fly = inHero || inOrbit ? 0 : smoothstep(t, 3.65, 4.25);
    cap.visible = root.visible;
    cap.scale.setScalar(s);
    from.set(0, CAP_Y + twist * 0.35, 0).applyQuaternion(q).multiplyScalar(s).add(root.position);
    if (fly === 0) {
      cap.position.copy(from);
      cap.quaternion.copy(root.quaternion).multiply(q2.setFromEuler(e.set(0, twist * 5, 0)));
    } else {
      const top = FLOOR + (-BOTTOM + CAP_Y + 0.35) * s;
      const landX = narrow ? -viewW * 0.33 : -viewW * 0.3;
      cap.position.set(lerp(0, landX, fly), lerp(top, FLOOR + 0.62 * s, fly * fly) + Math.sin(fly * Math.PI) * 0.9 + up, -1.1 * fly);
      cap.quaternion.setFromEuler(e.set(fly * 1.25, 5 + fly * 2.2, fly * 0.5 + Math.sin(fly * Math.PI) * 1.2));
    }

    // Close-up capsule: grows where the nine names met, then drops into the bottle
    const grow = seg(2.05, 2.45);
    const drop = seg(2.95, 3.4);
    hero.visible = t > 2.05 && t < 3.42;
    if (hero.visible) {
      const big = narrow ? 2.5 : 3.3;
      hero.scale.setScalar(Math.max(0.001, lerp(big * grow, 0.9, drop)));
      hero.position.set(0, lerp(0.3, narrow ? -0.6 : -0.7, seg(2.35, 2.6)) + lerp(0, -0.6, drop), 0.2);
      hero.rotation.set(0.15 + Math.sin(time) * 0.06, 0, Math.PI / 2 - 0.12 + (1 - grow) * 5 - drop * 1.9);
    }

    // Spill
    const pour = seg(4.6, 5.4);
    spill.group.visible = pour > 0 && t < 6.15;
    if (spill.group.visible) {
      const mouth = x - 1.62 * s;
      const reach = viewW / 2 + 0.6 + mouth;
      const c = narrow ? 0.72 : 1.05;
      rest.forEach((r, i) => {
        const p = clamp((pour * 1.6 - r.delay) / 0.95, 0, 1);
        const ease = 1 - (1 - p) ** 2;
        from.set(mouth + 0.9 * s, FLOOR + 0.8 * s, r.z * 0.2);
        const tx = mouth + 0.1 - r.far * reach;
        const ty = FLOOR + 0.125 * c + r.pile * 0.55 * c;
        pos.set(lerp(from.x, tx, ease), lerp(from.y, ty, p * p) + Math.sin(p * Math.PI) * r.hop * 0.5 + up, lerp(from.z, r.z, ease));
        // Lying flat: the capsule's long axis turned into the floor plane
        e.set(Math.PI / 2 + r.lean + (1 - p) * 5, 0, r.yaw + (1 - ease) * 4, 'YXZ');
        spill.set(i, pos, q.setFromEuler(e), scl.setScalar(p > 0 ? c : 0.001));
      });
      e.order = 'XYZ';
      spill.update();
    }

    // Hero capsules hanging beside the bottle
    floaters.forEach((f, i) => {
      f.visible = inHero;
      if (!inHero) return;
      const spot = [[-1.75, -0.4, 0.6, 1.5], [1.7, 0.35, 0.8, -0.5], [1.6, -1.6, 1, 0.1], [-2.5, 1.5, -2, 0.9], [2.9, 2.1, -2.4, 2.2]][i];
      const k = narrow ? 0.72 : 1;
      f.position.set(spot[0] * k, spot[1] * k + (narrow ? 0.4 : 0) + Math.sin(time * 0.9 + i * 2) * 0.1, spot[2]);
      f.rotation.set(0.2, time * 0.3 + i, spot[3] + Math.sin(time * 0.6 + i) * 0.15);
      f.scale.setScalar((narrow ? 0.85 : 1.15) * smoothstep(time, 0.5 + i * 0.12, 1.3 + i * 0.12));
    });

    world.rotation.y = lerp(world.rotation.y, pointer.x * 0.06, 0.06);
    world.rotation.x = lerp(world.rotation.x, pointer.y * 0.02, 0.06);
    renderer.render(scene, camera);
  }

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    narrow = w / h < 0.95; // matches the phone layout in index.css
    renderer.setPixelRatio(Math.min(devicePixelRatio, narrow ? 1.6 : 1.75));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    viewW = 2 * 14 * Math.tan((14 * Math.PI) / 180) * camera.aspect;
    blank = false;
  }
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  return {
    render,
    point(x, y) {
      pointer.x = x;
      pointer.y = y;
    },
    dispose() {
      ro.disconnect();
      env.dispose();
      renderer.dispose();
    },
  };
}
