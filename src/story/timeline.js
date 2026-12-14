// The story's clock runs in seconds of the original edit. Each stretch is given its own amount of
// scrolling, so quick moments (the lid, the pour) last long enough to be seen.
// [from, to, screens of scrolling]
const STRETCHES = [
  [1.45, 2.2, 1.1], // nine names, then one capsule
  [2.2, 3.5, 0.9],
  [3.5, 4.05, 0.6], // into the bottle
  [4.05, 4.44, 0.5], // Open. Tip. Take one.
  [4.44, 5.26, 1.5], // the lid
  [5.26, 6.2, 2.2], // tip and pour
  [6.2, 6.5, 0.35],
  [6.5, 7.6, 1], // ordinary scrolling, one screen for one screen
  [7.6, 8.4, 1],
  [8.4, 9.36, 0.6],
  [9.36, 10.1, 1],
  [10.1, 10.4, 0.5], // green
  [10.4, 11.15, 0.8],
  [11.15, 12, 0.7],
];
export const SCREENS = STRETCHES.reduce((sum, s) => sum + s[2], 0);
export const END = 12;

// Scroll progress 0..1 to seconds, and back
export function toTime(progress) {
  let left = Math.min(1, Math.max(0, progress)) * SCREENS;
  for (const [from, to, screens] of STRETCHES) {
    if (left <= screens) return from + ((to - from) * left) / screens;
    left -= screens;
  }
  return END;
}
export function toProgress(time) {
  let done = 0;
  for (const [from, to, screens] of STRETCHES) {
    if (time <= to) return (done + (screens * (time - from)) / (to - from)) / SCREENS;
    done += screens;
  }
  return 1;
}

export const clamp = (v) => Math.min(1, Math.max(0, v));
export const ramp = (t, a, b) => clamp((t - a) / (b - a));
export const seg = (t, a, b) => { const x = ramp(t, a, b); return x * x * (3 - 2 * x); };
export const mix = (a, b, k) => a + (b - a) * k;
