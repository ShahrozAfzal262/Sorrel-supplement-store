import { useEffect, useRef, useState } from 'react';
import { FEATURES, FORMULA, STORE } from '../data/product.js';
import Story from './Story.jsx';
import { mix, ramp, seg } from '../story/timeline.js';

// Plays one part of the video and lays our own words over the ones filmed in it.
const VIDEO = '/images/supplement1.mp4';
const START = 1.45;
const STOP = 12;

// [until this second, playing speed]: slower wherever there is something to read,
// and quick where the filmed words slide past the capsule
const PACE = [
  [1.55, 0.6], [1.84, 0.16], [2.1, 0.7], [2.2, 3], [3, 0.45], [3.18, 1.2], [3.5, 0.2], [3.62, 1.5], [4.4, 0.75], [5.3, 0.6], [5.95, 0.6],
  [6.5, 0.2], [7.9, 0.75], [8.4, 0.6], [9.35, 0.38], [10.6, 0.8], [STOP, 0.35],
];
const speed = (t) => PACE.find(([until]) => t < until)?.[1] ?? 1;

// How far the filmed page has scrolled, in frame heights, from 6.5 s on
const SCROLL = [[6.507, 0], [6.54, 12], [6.573, 41], [6.607, 67], [6.673, 110], [6.74, 137], [6.84, 167], [6.94, 211], [7.007, 262],
  [7.073, 334], [7.14, 416], [7.207, 505], [7.307, 651], [7.407, 810], [7.473, 921], [7.54, 1036]];
function scrolled(t) {
  const i = SCROLL.findIndex(([at]) => t < at);
  if (i === 0) return 0;
  if (i < 0) return SCROLL.at(-1)[1] / 956;
  const [a, from] = SCROLL[i - 1];
  const [b, to] = SCROLL[i];
  return mix(from, to, ramp(t, a, b)) / 956;
}

// The video is not in the git repository. Where it is missing, our own scroll film takes its place.
export default function Film() {
  const [missing, setMissing] = useState(false);
  return missing ? <Story /> : <Reel onMissing={() => setMissing(true)} />;
}

function Reel({ onMissing }) {
  const card = useRef(null);
  const video = useRef(null);
  const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const held = useRef(paused);
  held.current = paused;

  useEffect(() => {
    const v = video.current;
    const el = Object.fromEntries([...card.current.querySelectorAll('[data-k]')].map((n) => [n.dataset.k, n]));
    const show = (node, opacity, y = 0) => {
      node.style.opacity = opacity;
      node.style.visibility = opacity > 0.004 ? 'visible' : 'hidden';
      node.style.transform = y ? `translateY(${y * card.current.clientHeight}px)` : '';
    };
    const say = (patch, opacity) => { patch.firstElementChild.style.opacity = opacity; }; // the words only, the patch stays solid
    const during = (t, a, b, c, d) => ramp(t, a, b) * (1 - ramp(t, c, d));

    let raf = 0;
    let seen = false;
    const paint = () => {
      const t = v.currentTime;
      const y = -scrolled(t);
      show(el.shelf, t < 1.96 ? 1 : 0);
      say(el.shelf, 1 - ramp(t, 1.86, 1.94));
      show(el.one, t > 2.17 && t < 3.15 ? 1 : 0);
      say(el.one, during(t, 2.18, 2.28, 2.98, 3.1));
      show(el.open, t >= 3.15 && t < 3.6 ? 1 : 0);
      say(el.open, during(t, 3.18, 3.26, 3.5, 3.58));
      show(el.pane, during(t, 4.06, 4.15, 5.34, 5.42));
      show(el.cards, during(t, 5.8, 5.87, 6.97, 6.98), y);
      show(el.step, during(t, 6.6, 6.62, 7.8, 7.94), y + 1036 / 956);
      show(el.grown, during(t, 8.15, 8.24, 9.46, 9.52));
      show(el.formula, t >= 10.365 ? 1 : 0);
      say(el.formula, seg(t, 10.38, 10.55));
      show(el.cover, Math.max(1 - ramp(t, START, START + 0.06), ramp(t, STOP - 0.1, STOP - 0.02)));
    };
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (v.readyState < 1) return;
      if (!v.seeking && (v.currentTime < START - 0.02 || v.currentTime >= STOP || v.ended)) v.currentTime = START;
      const rate = speed(v.currentTime);
      if (v.playbackRate !== rate) v.playbackRate = rate;
      if (v.paused !== held.current) {
        if (held.current) v.pause();
        else v.play().catch(() => setPaused(true)); // the browser refused: the play button starts it
      }
      paint();
    };
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting === seen) return;
      seen = entry.isIntersecting;
      cancelAnimationFrame(raf);
      if (seen) loop();
      else v.pause();
    }, { rootMargin: '10% 0px' });
    io.observe(card.current);

    // "Inside" in the menu goes to the part about the formula
    const jump = () => { if (location.hash === '#formula') v.currentTime = 10.6; };
    addEventListener('hashchange', jump);
    return () => {
      removeEventListener('hashchange', jump);
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  return (
    <section className="film" id="story">
      <span className="jump" id="formula" />
      <div className="reel" ref={card}>
        <video ref={video} src={VIDEO} onError={onMissing} muted playsInline preload="auto" aria-label="Nine bottles become one capsule, the bottle opens and the capsules pour out" />
        <div className="patch shelf" data-k="shelf"><h2>Nine lids to open, <br /><em>every</em> single morning.</h2></div>
        <div className="patch line" data-k="one"><h2>{STORE.name[0].toUpperCase() + STORE.name.slice(1)} needs just <em>one.</em></h2></div>
        <div className="patch line" data-k="open"><h2>Now take a look <em>inside.</em></h2></div>
        <div className="glass" data-k="pane"><h2>Open. Tip. <em>Take one.</em></h2><p>Thirty capsules, thirty mornings.</p></div>
        <ul className="notes" data-k="cards">
          {FEATURES.map(([title, text], i) => <li key={title}><small>[0{i + 1}]</small><h3>{title}</h3><p>{text}</p></li>)}
        </ul>
        <p className="patch closer" data-k="step">Now look a little closer</p>
        <div className="glass dusk" data-k="grown"><p>Eat well first</p><h2>For the days your <br />plate <em>falls short.</em></h2></div>
        <div className="patch inside" data-k="formula">
          <div>
            <p>What is inside</p>
            <h2>{FORMULA.length} nutrients, <br /><em>all</em> on the label.</h2>
            <p>No blends and no “proprietary mix”. You can read exactly how much of each one you take.</p>
          </div>
        </div>
        <div className="cover" data-k="cover" />
        <button onClick={() => setPaused(!paused)} aria-label={paused ? 'Play video' : 'Pause video'}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d={paused ? 'M8 5v14l11-7z' : 'M7 5h3.6v14H7zM13.4 5H17v14h-3.6z'} /></svg>
        </button>
      </div>
    </section>
  );
}
