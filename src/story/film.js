// Plays the rendered "Open. Tip. Take one." frames on a canvas. Frames sit in public/images/pour
// and are made by `npm run images -- pour`.
import POUR from '../data/pour.json';
import { mix, ramp } from './timeline.js';

const WIDE = 1480 / 760; // width of a frame, in screen heights

// Seconds of the story to a position in the frame list
export function frameAt(t) {
  const { tip, fall, count } = POUR;
  if (t < 4.54) return 4 * ramp(t, 4.44, 4.54);
  if (t < 5.27) return mix(4, tip - 1, ramp(t, 4.54, 5.22));
  if (t < 5.44) return mix(tip, tip + fall, ramp(t, 5.27, 5.44));
  return mix(tip + fall, count - 1, ramp(t, 5.44, 6.18));
}

export function createFilm(canvas) {
  const c = canvas.getContext('2d');
  const frames = [];
  const large = innerWidth > 700 && innerHeight * devicePixelRatio > 520 && !navigator.connection?.saveData;
  let drawn = '';
  let gone = false;

  async function load(i) {
    if (frames[i] || gone) return;
    const img = new Image();
    img.src = `/images/pour/${large ? '' : 'small/'}${String(i).padStart(2, '0')}.webp`;
    try {
      await img.decode();
      frames[i] = img;
      drawn = '';
    } catch { /* a missing frame is skipped: the nearest one is shown */ }
  }
  // Rough pass first, then the gaps, a few at a time
  async function loadAll() {
    const order = [0, POUR.count - 1];
    for (const step of [8, 4, 2, 1]) for (let i = 0; i < POUR.count; i += step) if (!order.includes(i)) order.push(i);
    const worker = async () => { while (order.length && !gone) await load(order.shift()); };
    await Promise.all(Array.from({ length: 4 }, worker));
  }

  const nearest = (i) => {
    for (let d = 0; d < POUR.count; d++) if (frames[i - d] ?? frames[i + d]) return frames[i - d] ?? frames[i + d];
    return null;
  };

  return {
    loadAll,
    // place: {x, scale} shifts and shrinks the picture on phones. The floor line stays put.
    draw(position, still, { x = 0, scale = 1 } = {}) {
      const p = still ? Math.round(position) : position;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight / 1.1; // the canvas hangs 10% below the screen
      const dpr = Math.min(devicePixelRatio, 2);
      const key = [p.toFixed(2), w, h, dpr, x.toFixed(1)].join();
      if (key === drawn || !w) return;
      drawn = key;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * 1.1 * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * 1.1 * dpr);
      }
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, w, h * 1.1);
      const tall = h * scale;
      const floor = 0.93;
      const box = [w / 2 - (WIDE * tall) / 2 + x, h * floor - tall * (floor - 0.2), WIDE * tall, tall * 0.9];
      const i = Math.floor(p);
      const a = nearest(i);
      if (!a) return;
      c.globalAlpha = 1;
      c.drawImage(a, ...box);
      const blend = p - i;
      if (blend > 0.02 && frames[i + 1] && frames[i + 1] !== a) { // a ghost of the next frame reads as motion blur
        c.globalAlpha = blend;
        c.drawImage(frames[i + 1], ...box);
      }
    },
    dispose() { gone = true; },
  };
}
