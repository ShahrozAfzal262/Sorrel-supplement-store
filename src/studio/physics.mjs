// Drops real rigid-body capsules into the bottle, opens it, tips it over and lets it pour.
// Returns, for every frame, the bottle, the cap and each capsule as [x, y, z, qx, qy, qz, qw].
import RAPIER from '@dimforge/rapier3d-compat';
import { Euler, Quaternion, Vector3 } from 'three';

export const COUNT = 200;
export const FLOOR = -1.9; // the bottle stands at the origin with its base here
const R = 0.125;
const HALF = 0.17;
const HZ = 240;

const ease = (x) => { const c = Math.min(1, Math.max(0, x)); return c * c * (3 - 2 * c); };

// Inner wall of the bottle, bottom to top: [radius, y]
const WALL = [[0.97, -1.72], [0.97, 0.3], [0.92, 0.56], [0.78, 0.78], [0.66, 1], [0.65, 1.62]];

function bottleColliders(world, body) {
  const SIDES = 28;
  const T = 0.12;
  for (let k = 0; k < WALL.length - 1; k++) {
    const [r0, y0] = WALL[k];
    const [r1, y1] = WALL[k + 1];
    for (let i = 0; i < SIDES; i++) {
      const pts = [];
      for (const a of [(i / SIDES) * 2 * Math.PI, ((i + 1.05) / SIDES) * 2 * Math.PI]) {
        for (const [r, y] of [[r0, y0], [r1, y1], [r0 + T, y0], [r1 + T, y1]]) pts.push(Math.cos(a) * r, y, Math.sin(a) * r);
      }
      world.createCollider(RAPIER.ColliderDesc.convexHull(new Float32Array(pts)).setFriction(0.25).setRestitution(0.1), body);
    }
  }
  world.createCollider(RAPIER.ColliderDesc.cylinder(0.06, 1.04).setTranslation(0, -1.72, 0).setFriction(0.5), body);
}

// The lid: a ring of small boxes with a disc on top, so it can land on its rim
function capBody(world) {
  const body = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setAngularDamping(0.5).setCcdEnabled(true));
  const add = (desc) => world.createCollider(desc.setFriction(0.45).setRestitution(0.62).setDensity(0.5), body);
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * 2 * Math.PI;
    add(RAPIER.ColliderDesc.cuboid(0.04, 0.21, 0.135).setTranslation(Math.cos(a) * 0.78, 0.21, Math.sin(a) * 0.78).setRotation(new Quaternion().setFromAxisAngle(UP, -a)));
  }
  add(RAPIER.ColliderDesc.cylinder(0.028, 0.79).setTranslation(0, 0.447, 0));
  return body;
}

const UP = new Vector3(0, 1, 0);
const read = (b) => { const p = b.translation(); const r = b.rotation(); return [p.x, p.y, p.z, r.x, r.y, r.z, r.w]; };
const ground = (world) => world.createCollider(RAPIER.ColliderDesc.cuboid(60, 1, 60).setTranslation(0, FLOOR - 1, 0).setFriction(0.6).setRestitution(0.25));

// Try many flicks of the lid and keep the one that tumbles left and comes to rest with its open side up.
function tossCap(fps) {
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let best = null;
  for (let n = 0; n < 2600; n++) {
    const world = new RAPIER.World({ x: 0, y: -16, z: 0 });
    world.timestep = 1 / 120;
    ground(world);
    bottleColliders(world, world.createRigidBody(RAPIER.RigidBodyDesc.fixed()));
    const cap = capBody(world);
    const tilt = 0.25 + rnd() * 0.4;
    cap.setTranslation({ x: -0.15, y: 1.17 + 0.5, z: 0 }, true);
    cap.setRotation(new Quaternion().setFromEuler(new Euler(0, 4, tilt, 'ZXY')), true);
    cap.setLinvel({ x: -1.2 - rnd() * 1.8, y: 1.5 + rnd() * 2.5, z: (rnd() - 0.6) * 0.9 }, true);
    cap.setAngvel({ x: (rnd() - 0.5) * 16, y: 1, z: 3 + rnd() * 9 }, true);
    const path = [];
    for (let s = 0; s < 120 * 2.6; s++) {
      if (s % (120 / fps) === 0) path.push(read(cap));
      world.step();
    }
    const end = path.at(-1);
    const up = UP.clone().applyQuaternion(new Quaternion(...end.slice(3)));
    const still = Math.hypot(cap.linvel().x, cap.linvel().y, cap.linvel().z) < 0.02;
    world.free();
    if (!still || up.y > -0.995 || end[0] < -5 || end[0] > -3.6 || end[2] < -1.3 || end[2] > 0.3) continue;
    // Seeing the hollow underside on the way is what makes it read as a lid
    const open = Math.max(...path.map((p) => -UP.clone().applyQuaternion(new Quaternion(...p.slice(3))).dot(new Vector3(0, 0.1, 1).normalize()) * 1));
    const rest = path.findIndex((p) => Math.hypot(p[0] - end[0], p[1] - end[1]) < 0.02);
    // It should land beside the bottle and take one clear bounce to the left
    const hit = path.findIndex((p, i) => i > 4 && p[1] < -1 && path[i + 1]?.[1] > p[1]);
    const bounce = Math.max(...path.slice(hit).map((p) => p[1])) - path[hit][1];
    if (path[hit][0] < -3.5) continue;
    const score = open + Math.min(bounce, 0.9) - rest / fps / 3;
    if (!best || score > best.score) best = { score, open, hit: path[hit][0], bounce, path: path.slice(0, rest + 1), n };
  }
  if (!best) throw new Error('no lid toss landed open side up');
  return best;
}

export async function simulate({ tipTime = 0.5, seconds = 3, fps = 30, path } = {}) {
  await RAPIER.init();
  const toss = path ? { path } : tossCap(fps);
  const world = new RAPIER.World({ x: 0, y: -26, z: 0 });
  world.timestep = 1 / HZ;
  world.numSolverIterations = 8;
  let seed = 41;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  ground(world);
  const bottle = world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased());
  bottleColliders(world, bottle);

  const pills = [];
  const q = new Quaternion();
  const e = new Euler();
  for (let i = 0; i < COUNT; i++) {
    // Poured in through the neck, a few at a time
    q.setFromEuler(e.set(rnd() * 6, rnd() * 6, rnd() * 6));
    const body = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic()
      .setTranslation((rnd() - 0.5) * 0.7, 2.1 + (i % 6) * 0.1, (rnd() - 0.5) * 0.7).setRotation(q).setCcdEnabled(true).setAngularDamping(0.8));
    world.createCollider(RAPIER.ColliderDesc.capsule(HALF, R).setFriction(0.18).setRestitution(0.2).setDensity(1), body);
    pills.push(body);
    if (i % 2) for (let s = 0; s < 18; s++) world.step();
  }
  for (let s = 0; s < HZ * 3; s++) world.step();
  // Any capsule that bounced off the rim is left out of the picture
  const inside = pills.filter((p) => Math.hypot(p.translation().x, p.translation().z) < 1.02 && p.translation().y < 1.05);
  for (const p of pills) if (!inside.includes(p)) world.removeRigidBody(p);

  // The lid is already lying on the floor when the capsules reach it
  const lid = capBody(world);
  const [x, y, z, ...r] = toss.path.at(-1);
  lid.setTranslation({ x, y, z }, true);
  lid.setRotation(new Quaternion(...r), true);
  lid.setLinearDamping(3);

  const snap = () => ({ bottle: read(bottle), cap: read(lid), pills: inside.map(read) });
  const pour = [snap()];
  const pivot = new Vector3(-0.98, FLOOR, 0);
  const gone = new Set();
  const front = new Map();
  const Z = new Vector3(0, 0, 1);
  for (let s = 1; s <= Math.round(seconds * HZ); s++) {
    const time = s / HZ;
    // Tips around the corner of its base, dips at the mouth, then rocks back level
    const k = Math.min(1, time / tipTime);
    const dip = 0.2 * ease((time - tipTime * 0.75) / 0.3) * (1 - ease((time - 1.5) / 0.7));
    const angle = (Math.PI / 2) * k ** 2 + dip;
    const at = new Vector3().sub(pivot).applyAxisAngle(Z, angle).add(pivot);
    at.y = angle < Math.PI / 2 ? at.y + 0.07 * Math.sin(angle) : FLOOR + 1.05 + Math.sin(angle - Math.PI / 2) * 0.35;
    // It slides right as it lands, which throws the capsules out of the mouth
    at.x += 2.1 * ease(time / (tipTime * 1.15)) + 1.6 * (1 - (1 - Math.min(1, Math.max(0, (time - tipTime * 0.8) / 0.9))) ** 3);
    bottle.setNextKinematicTranslation(at);
    bottle.setNextKinematicRotation(q.setFromAxisAngle(Z, angle));
    world.step();
    inside.forEach((p, i) => {
      const t = p.translation();
      if (gone.has(i) || time < tipTime || t.x > at.x - 1.68) return;
      gone.add(i);
      p.setAngularDamping(2.5); // capsules do not roll like marbles
      p.setLinearDamping(0.5);
      // A few are knocked out to the front, where they come to rest before the bottle
      if (gone.size % 7 === 3) front.set(i, 0.5 + rnd() * 2.6);
    });
    for (const [i, reach] of front) {
      const p = inside[i].translation();
      const v = inside[i].linvel();
      const goal = at.x - 1.9 + reach;
      const clear = p.z > 1.2; // past the side of the bottle: now it may roll along it
      if (clear && Math.abs(p.x - goal) < 0.15) { front.delete(i); inside[i].setLinearDamping(6); inside[i].setAngularDamping(8); continue; }
      inside[i].setLinvel({ x: clear ? Math.min(4, (goal - p.x) * 6) : v.x * 0.9, y: v.y, z: clear ? 0 : 4.5 }, true);
    }
    if (time > 2.2) for (const p of inside) { p.setLinearDamping(3); p.setAngularDamping(6); }
    if (s % (HZ / fps) === 0) pour.push(snap());
  }
  return { fps, toss: toss.path, pour, spilled: gone.size, count: inside.length, info: [toss.n, toss.open, toss.hit, toss.bounce] };
}
