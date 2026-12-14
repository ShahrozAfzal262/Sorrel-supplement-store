// Picks the moments of the simulation that make up the scroll sequence.
import { Euler, Quaternion } from 'three';
import { CAP_Y } from './measure.mjs';

export function storyFrames({ toss, pour }) {
  const still = pour[0];
  const frames = [];
  const launch = new Quaternion(...toss[0].slice(3));
  const seated = new Quaternion().setFromEuler(new Euler(0, 4, 0));
  for (const k of [0, 0.25, 0.5, 0.78]) { // unscrewing
    const q = seated.clone().slerp(launch, k * k);
    frames.push({ ...still, cap: [toss[0][0] * k, CAP_Y + (toss[0][1] - CAP_Y) * k, 0, q.x, q.y, q.z, q.w] });
  }
  for (let i = 0; i < toss.length - 1; i += 3) frames.push({ ...still, cap: toss[i] });
  frames.push({ ...still, cap: toss.at(-1) });
  const tip = frames.length; // first frame of the fall
  const steps = (i) => (i < 15 ? 2 : i < 40 ? 3 : 10);
  for (let i = 1; i < pour.length; i += steps(i)) frames.push(pour[i]);
  return { tip, fall: 7, frames }; // fall: frames until it lies down
}
