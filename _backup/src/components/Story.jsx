import { useEffect, useRef } from 'react';
import { FEATURES, FORMULA, ORBIT, SHELF, STORE } from '../data/product.js';
import Sun from './Sun.jsx';

// One pinned screen, scrubbed by scroll. t runs from 0 to END:
// 0 hero, 1 nine names, 2 one capsule, 3 into the bottle, 3.5 twist, 4.5 pour,
// 5.8 the field opens, 7.2 it closes to a dot, 7.5 green, 8 nutrient orbit.
const END = 9;
const clamp = (v) => Math.min(1, Math.max(0, v));
const seg = (t, a, b) => {
  const x = clamp((t - a) / (b - a));
  return x * x * (3 - 2 * x);
};
const at = (t) => ({ top: `calc((100% - 100vh) * ${t / END})` });

export default function Story() {
  const section = useRef(null);
  const canvas = useRef(null);

  useEffect(() => {
    const root = section.current;
    const el = Object.fromEntries([...root.querySelectorAll('[data-k]')].map((n) => [n.dataset.k, n]));
    const chips = [...root.querySelectorAll('.names li')];
    const nutrients = [...root.querySelectorAll('.ring li')];
    const cards = [...root.querySelectorAll('.features li')];
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

    const show = (node, opacity, transform = '') => {
      node.style.opacity = opacity;
      node.style.visibility = opacity > 0.01 ? 'visible' : 'hidden';
      node.style.transform = transform;
    };

    function paint(t, time) {
      const w = innerWidth;
      const h = root.firstElementChild.clientHeight;
      const phone = w / h < 0.95;

      // Hero, then the sand-coloured hill rising over it
      const leave = seg(t, 0.35, 0.95);
      show(el.hero, t < 1.05 ? 1 : 0);
      el.left.style.transform = `translateY(${-leave * 60}px)`;
      el.right.style.transform = `translateY(${-leave * 110}px)`;
      const hill = seg(t, 0.25, 1);
      show(el.hill, t > 0.2 && t < 1.15 ? 1 : 0, `translateY(${(1 - hill) * 112}%)`);

      // Nine names pop up, circle, and fall into the middle
      const gather = seg(t, 1.75, 2.2);
      show(el.shelf, seg(t, 0.7, 1) * (1 - seg(t, 1.7, 1.95)), `translateY(${(1 - hill) * h * 0.55}px)`);
      chips.forEach((chip, i) => {
        const pop = seg(t, 1.0 + i * 0.035, 1.15 + i * 0.035);
        const a = ((i * 40 - 90) * Math.PI) / 180 + (calm ? 0 : Math.sin(time * 0.4 + i) * 0.03);
        const sin = Math.sin(a);
        const x = Math.cos(a) * w * (phone ? (i === 4 || i === 5 ? 0.62 : 0.32) : 0.36) * (1 - gather);
        const y = (phone ? Math.sign(sin) * Math.max(0.42, Math.abs(sin)) : sin) * h * 0.34 * (1 - gather);
        show(chip, pop * (1 - seg(t, 2.08, 2.2)),
          `translate(-50%, -50%) translate(${x}px, ${y}px) rotate(${gather * (i % 2 ? 90 : -90)}deg) scale(${(0.5 + pop * 0.5) * (1 - gather * 0.6)})`);
      });

      show(el.one, seg(t, 2.35, 2.55) * (1 - seg(t, 2.85, 3)), `translateY(${(1 - seg(t, 2.35, 2.55)) * 30}px)`);
      show(el.twist, seg(t, 3.7, 3.95) * (1 - seg(t, 4.35, 4.55)), `scale(${0.94 + seg(t, 3.7, 3.95) * 0.06})`);

      // Feature cards, carried off with the bottle
      const up = seg(t, 5.65, 6.1);
      show(el.features, t > 4.8 && t < 6.15 ? 1 : 0, `translateY(${-up * h * 1.25}px)`);
      cards.forEach((card, i) => {
        const k = seg(t, 4.85 + i * 0.07, 5.1 + i * 0.07);
        card.style.opacity = k;
        card.style.transform = `translateY(${(1 - k) * 40}px)`;
      });

      // A capsule-shaped window grows into the field, then shrinks to a dot
      const open = seg(t, 5.9, 6.6);
      const close = seg(t, 7.05, 7.45);
      const unit = Math.min(w, 1000) * 0.12;
      const full = Math.hypot(w, h) * 1.3;
      show(el.window, t > 5.75 && t < 7.46 ? 1 : 0);
      let winW = unit * 2.1 + (full - unit * 2.1) * open;
      let winH = unit + (full * 0.85 - unit) * open ** 1.7;
      let round = (Math.min(winW, winH) / 2) * (1 - seg(t, 6.35, 6.6));
      if (close > 0) {
        const left = 1 - close;
        winW = Math.max(14, left * (Math.min(w, h) + Math.max(0, 1 - close * 3) * (w - Math.min(w, h))) * 1.05);
        winH = Math.max(14, left * h * 1.05);
        round = Math.min(winW, winH) * (0.18 + close * 0.32);
      }
      const rise = (1 - seg(t, 5.75, 6.05)) * h * 0.7;
      el.mask.style.width = `${winW}px`;
      el.mask.style.height = `${winH}px`;
      el.mask.style.borderRadius = `${round}px`;
      el.mask.style.transform = `translate(-50%, -50%) translateY(${rise}px) rotate(${(1 - open) * 28}deg)`;
      el.photo.style.transform = `translate(-50%, -50%) rotate(${(1 - open) * -28}deg) translateY(${-rise}px) scale(${1.12 - open * 0.12})`;
      show(el.grown, seg(t, 6.55, 6.75) * (1 - seg(t, 7.0, 7.1)), `translateY(${(1 - seg(t, 6.55, 6.75)) * 30}px)`);

      // The dot turns green and floods the screen
      const flood = seg(t, 7.5, 7.85);
      show(el.flood, t > 7.4 && t < 7.86 ? 1 : 0, `translate(-50%, -50%) scale(${0.012 + flood * 1.1})`);
      // The canvas turns green behind the flood at 7.6, so keep it covered until then
      const orbit = seg(t, 7.9, 8.3);
      show(el.formula, orbit, `translateY(${(1 - orbit) * 40}px)`);
      const rx = phone ? w * 0.29 : Math.min(w * 0.19, h * 0.35);
      const ry = phone ? h * 0.24 : rx;
      show(el.ring, orbit);
      el.circle.style.width = `${rx * 2 * orbit}px`;
      el.circle.style.height = `${ry * 2 * orbit}px`;
      nutrients.forEach((n, i) => {
        const a = (i / nutrients.length) * Math.PI * 2 + (calm ? 0 : time * 0.07) + (1 - orbit) * 1.6;
        n.style.transform = `translate(-50%, -50%) translate(${Math.cos(a) * rx * orbit}px, ${Math.sin(a) * ry * orbit}px)`;
      });
    }

    let stage = null;
    let gone = false;
    let raf = 0;
    let seen = true;
    let t = -1;
    let last = 0;
    let started = 0;
    const target = () => {
      const box = root.getBoundingClientRect();
      return clamp(-box.top / Math.max(1, box.height - innerHeight)) * END;
    };
    const loop = (ms) => {
      raf = seen ? requestAnimationFrame(loop) : 0;
      const dt = Math.min(0.05, (ms - last) / 1000);
      last = ms;
      const goal = target();
      t = t < 0 || calm ? goal : t + (goal - t) * (1 - Math.exp(-dt * 8));
      if (stage && !started) started = ms;
      const time = calm ? 10 : (ms - (started || ms)) / 1000;
      paint(t, time);
      stage?.render(t, time);
    };
    const io = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      if (seen && !raf) raf = requestAnimationFrame(loop);
    });
    io.observe(root);
    const move = (ev) => stage?.point((ev.clientX / innerWidth) * 2 - 1, (ev.clientY / innerHeight) * 2 - 1);
    if (!calm) addEventListener('pointermove', move, { passive: true });

    // Three.js loads after the text, so the page is readable straight away.
    import('../three/stage.js')
      .then(({ createStage }) => (gone ? null : createStage(canvas.current)))
      .then((made) => {
        if (gone) made?.dispose();
        else stage = made;
      })
      .catch((error) => console.warn('3D scene unavailable:', error));

    return () => {
      gone = true;
      seen = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      removeEventListener('pointermove', move);
      stage?.dispose();
    };
  }, []);

  return (
    <section className="story" id="top" ref={section}>
      <div className="pin">
        <canvas ref={canvas} aria-hidden="true" />

        <div className="scene hero" data-k="hero">
          <h1>
            <span data-k="left">One<br />capsule.</span>
            <span data-k="right"><em>Every</em><br />vitamin.</span>
          </h1>
          <p className="badge"><Sun /> {STORE.product}</p>
          <div className="start">
            <p>{FORMULA.length} essential vitamins and minerals in one vegan capsule, taken with breakfast.</p>
            <a className="button big" href="#buy">Start your ritual</a>
          </div>
          <p className="hint"><i /> Scroll to open</p>
        </div>
        <div className="hill" data-k="hill" />

        <div className="scene center" data-k="shelf">
          <h2>The average shelf holds <em>nine</em> bottles and nine reminders.</h2>
        </div>
        <ul className="names" aria-label="Nine common single supplements">
          {SHELF.map((name) => <li key={name}><i />{name}</li>)}
        </ul>
        <div className="scene one" data-k="one"><h2>We make <em>one</em> capsule.</h2></div>

        <div className="scene twist" data-k="twist">
          <div><h2>Twist. Pop. <em>Pour.</em></h2><p>{FORMULA.length} nutrients, out in one move.</p></div>
        </div>
        <ul className="features" data-k="features">
          {FEATURES.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}
        </ul>

        <div className="scene window" data-k="window">
          <div data-k="mask"><img data-k="photo" src="/images/field.webp" alt="" /></div>
        </div>
        <div className="scene center light" data-k="grown">
          <h2>Grown in sunlight.<br /><em>Sealed</em> in one capsule.</h2>
        </div>
        <div className="flood" data-k="flood" />

        <div className="scene formula" data-k="formula">
          <h2>{FORMULA.length} nutrients.<br /><em>Zero</em> guesswork.</h2>
          <p>Every amount is printed on the label. Eight of them are circling here, and the full list is in the FAQ.</p>
        </div>
        <div className="ring" data-k="ring">
          <i data-k="circle" />
          <ul>{ORBIT.map(([name, amount]) => <li key={name}>{name} <span>{amount}</span></li>)}</ul>
        </div>
      </div>
      <span className="jump" id="story" style={at(1.5)} />
      <span className="jump" id="formula" style={at(8.6)} />
    </section>
  );
}
